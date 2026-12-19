// Run with node --test tests/live/open-seat.live.mjs from this package.
// Requires the released sk CLI, local node plugin and matching module assets.
// Keep this separate from the offline suite, which has no node or release assets.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "smol-toml";

test("the staged Kavemouth roots open one claimable seat", () => {
  const descriptor = parse(readFileSync(new URL("../../adventures/kavemouth.toml", import.meta.url), "utf8"));
  const roots = descriptor.seeds.map(path => fileURLToPath(new URL("../../../../" + path, import.meta.url)));
  const home = mkdtempSync(join(tmpdir(), "kavemouth-seat-"));
  const name = "seat-" + randomUUID();
  const env = { ...process.env, SPELLKAVE_HOME: home };
  for (const key of ["URL", "DB", "ACTOR", "TOKEN", "PROFILE", "AUTHOR_TARGET", "AUTHOR_LOCAL_TARGET"])
    delete env["SPELLKAVE_" + key];

  function sk(...args) {
    const result = spawnSync("sk", ["--format", "json", ...args], { cwd: home, env, encoding: "utf8" });
    assert.ifError(result.error);
    assert.equal(result.status, 0, `sk ${args[0]} exited ${result.status}`);
    return JSON.parse(result.stdout.trim().split("\n").at(-1));
  }
  const world = (...args) => sk("--profile", "world-" + name, ...args);
  const seats = () => world("seat", "list").outcome.value.seats;
  let body;
  try {
    sk("node", "start", name, "--backend", "local");
    sk("node", "publish", name);
    const config = world("config", "view");
    assert.match(config.url, /^http:\/\/127\.0\.0\.1:\d+$/);
    assert.equal(config.db, name + "-world");
    assert.equal(world("seed", ...roots).ok, true);
    assert.equal(seats().length, 0);

    const grant = world("--live", "grant_role", "--role", "dm", "--subject", "$sender",
      "--extent-kind", "place_graph", "--extent", "kavemouth/creation_limbo");
    assert.equal(grant.details.binding_ids.length, 1);
    const binding = world("explain", "binding", grant.details.binding_ids[0], "--source", "live", "--full");
    assert.equal(binding.state, "realised");
    body = binding.definition.presence_entity_id;
    assert.match(body, /^[1-9][0-9]*$/);
    const action = world("--actor", body, "manipulate", "--target-ref",
      "place_node:" + descriptor.player.hero_seat_node, "--action-id", descriptor.player.hero_seat_open_action);
    assert.equal(action.details.receipt.manipulate.status, "success");
    const offered = seats();
    assert.equal(offered.length, 1);
    assert.equal(offered[0].embodied, true);
    assert.equal(offered[0].claimed, false);
  } finally {
    try {
      if (body) world("--actor", body, "session", "stop");
    } finally {
      sk("node", "stop", name);
      rmSync(home, { recursive: true, force: true });
    }
  }
});
