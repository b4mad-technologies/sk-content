import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { isDeepStrictEqual } from "node:util";
import { parse } from "smol-toml";

const order = ["manifest", "visitor", "shaded-shallow", "currents", "particles", "sensing", "violet-fleck", "shelter", "time", "will", "scarcity"];
const inputs = order.map((name) => readFileSync(new URL(`../fixtures/${name}.toml`, import.meta.url), "utf8"));

function collect(files) {
  const tables = {};
  for (const file of files) {
    for (const [kind, rows] of Object.entries(parse(file))) {
      if (Array.isArray(rows)) (tables[kind] ??= []).push(...rows);
    }
  }
  return tables;
}

// Compare every authored field, allowing server defaults and arbitrary row order.
export function compare(kind, expected, actual, omit = []) {
  assert.equal(actual?.length, expected.length, `${kind} count`);
  const remaining = [...actual];
  for (const row of expected) {
    const index = remaining.findIndex((stored) => Object.entries(row).every(
      ([key, value]) => omit.includes(key) || isDeepStrictEqual(stored[key], value),
    ));
    assert(index >= 0, `Missing or changed ${kind} row: ${JSON.stringify(row)}`);
    remaining.splice(index, 1);
  }
}

export function rebuild(profile, run) {
  assert(profile && /^world-[a-z0-9-]+$/.test(profile), "Supply a generated local world profile");
  const config = run("config", "view");
  assert(config.profile === profile && /^http:\/\/127\.0\.0\.1:\d+$/.test(config.url)
    && config.db === profile.slice(6) + "-world", "Expected a local node profile");
  function live(...args) {
    const result = run("--live", ...args);
    assert(result.ok && result.reads_as_publisher, `Publisher operation failed: ${args[0]}`);
    return result.details;
  }
  const query = (kind, ...args) => live("query", "--source", "live", "--kind", kind, ...args);
  const entities = run("get", "entities");
  assert(entities.ok && entities.tick === "0" && entities.match_count === 0
    && query("bundles").items.length === 0, "Expected an empty world at tick zero");

  const expected = collect(inputs);
  for (const [i, toml] of inputs.entries()) {
    const receipt = live("apply_manifest_delta", "--toml", toml);
    const digest = createHash("sha256").update(toml).digest("hex");
    assert(receipt.ok && receipt.target === "live" && receipt.digest === digest, order[i]);
    console.log("Accepted", order[i], digest);
  }

  const stored = collect(expected.bundles.map(({ bundle_id }) => {
    const file = bundle_id + ".toml";
    const result = live("export", "--bundle", bundle_id, "--out", file);
    assert(result.ok && result.status === "complete" && result.bundle_id === bundle_id, file);
    return readFileSync(result.out_path, "utf8");
  }));
  // The graph anchor is blank in export. Query also supplies definitions missing there.
  for (const kind of ["place_graphs", "substrate_definitions", "resource_definitions",
    "object_state_definitions", "action_definitions", "condition_definitions"]) {
    const fields = [...new Set(expected[kind].flatMap(Object.keys))];
    stored[kind] = query(kind, "--fields", JSON.stringify(fields)).items;
  }
  // The list projection omits array fields.
  for (const row of expected.condition_definitions) {
    if (!row.suppresses_capability_while_active) continue;
    const id = row.condition_definition_id;
    const detail = query("condition_definitions", "--id", id, "--refs", "none");
    assert.deepEqual(detail.row.suppresses_capability_while_active, row.suppresses_capability_while_active);
  }
  const omitted = {
    outcome_templates: ["outcome_bool"],
    condition_definitions: ["claim_lock", "suppresses_capability_while_active", "hooks"],
    action_definitions: ["description"],
  };
  const checked = ["bundles", "place_graphs", "place_nodes", "place_edges", "entities", "actors",
    "actor_spatial_locations", "actor_capabilities", "entity_tag", "object_state", "affordance_templates",
    "outcome_templates", "substrate_definitions", "resource_definitions", "object_state_definitions",
    "action_definitions", "condition_definitions", "entity_definitions", "capability_definitions",
    "niche_definitions", "role_definitions"];
  for (const kind of checked) compare(kind, expected[kind], stored[kind], omitted[kind]);

  const seats = run("seat", "list").outcome.value.seats;
  assert(seats.every((seat) => seat.embodied && !seat.claimed));
  compare("seats", expected.actors.map(({ name }) => ({ name })), seats);
  const state = run("get", "object_state");
  assert(state.ok && state.tick === "0" && state.left_out === 0);
  compare("object_state", expected.object_state.map(({ entity_key, state_id, value_int }) =>
    ({ entity_key, state_id, value_int: String(value_int) })), state.rows);
  console.log("Read back at tick 0 with every seat unclaimed:", checked.join(", "));
  console.log("Receipt only:", Object.keys(expected).filter((kind) => !checked.includes(kind)).join(", "));
  console.log("Receipt only fields: outcome_bool, claim_lock, condition hooks, action descriptions");
}

if (import.meta.main) {
  const profile = process.argv[2];
  const cwd = mkdtempSync(tmpdir() + "/first-cell-");
  try {
    rebuild(profile, (...args) => {
      const stdout = execFileSync("sk", ["--format", "json", "--profile", profile, ...args],
        { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      return JSON.parse(stdout);
    });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
