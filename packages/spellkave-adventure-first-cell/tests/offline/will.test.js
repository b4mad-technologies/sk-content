import { validate_manifest_toml } from "@spellkave/validate-wasm";
import { stringify } from "smol-toml";
import { expect, it } from "vitest";
import { chapter } from "./chapters.js";
import { pond } from "./pond.js";

const chapterSeven = chapter("will");
const { delta, world, source, checkAdditions } = chapterSeven;
const [first, second, mat] = ["cell", "second_cell", "algae_mat"].map((name) => "first_cell/" + name);
const [pool, shallow, vent] = ["pool", "shaded_shallow", "warm_vent"].map((name) => "first_cell/pool_graph/" + name);
const energy = "first_cell/energy";
const start = (seed) => pond(chapterSeven, seed);
const food = (water, at) => [...water.things.values()].filter((row) => row.at === at && row.kinds.includes("first_cell/particle"));

// Everything a manifest can use to hand a body more than play.
function authority(input) {
  return [
    ...["actor_identities", "role_definitions", "role_bindings", "tag_capability_grants"].filter((table) => input[table]?.length),
    ...(input.actor_capabilities ?? []).map((row) => row.capability_id).filter((name) => !name.startsWith("first_cell/")),
    ...(input.condition_definitions ?? []).flatMap((row) => row.grants_capability_while_active ?? []),
  ];
}

// A fixed plan stands in for the pi agent. It sees only what its cell can see.
function decide(water, key) {
  const cell = water.things.get(key);
  if (cell.state[energy] === 0 && water.act(key, "feed", key) === "ok") return "feed";
  if (cell.state[energy] === 3) return "wait";
  if (cell.at !== shallow) return water.swim(key, cell.at === pool ? shallow : pool) === "ok" ? "swim" : "wait";
  if (water.act(key, "graze", mat) === "ok") return "graze";
  const [fleck] = food(water, shallow);
  return fleck && water.act(key, "absorb", fleck.key) === "ok" ? "absorb" : "wait";
}

it("adds one body and nothing else, and validates on top of chapter six", () => {
  checkAdditions();
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  expect(Object.keys(delta).filter((table) => table !== "schema_version").sort()).toEqual([
    "actor_capabilities", "actor_spatial_locations", "actors", "entities", "entity_resource_bound", "entity_tag", "object_state",
  ]);
  for (const table of ["actors", "actor_spatial_locations", "entities", "entity_resource_bound", "entity_tag"]) {
    expect(delta[table].map((row) => row.entity_key), table).toEqual([second]);
  }
  expect(delta.entity_tag[0].tag).toBe("srd.player_character");
  expect(delta.actor_spatial_locations[0].place_node_id).toBe(delta.entities[0].place_node_id);
});

it("gives both cells the same body and the same abilities", () => {
  const body = (key) => ({
    abilities: world.actor_capabilities.filter((row) => row.actor_entity_key === key).map((row) => row.capability_id).sort(),
    state: world.object_state.filter((row) => row.entity_key === key).map((row) => [row.state_id, row.value_int]).sort(),
    limits: world.entity_resource_bound.filter((row) => row.entity_key === key).map((row) => [row.resource_definition_id, row.min_value, row.max_value]),
  });
  expect(body(second)).toEqual(body(first));
  expect(body(second).abilities).toHaveLength(7);
});

it("gives the seat no login, role or authority", () => {
  expect(authority(world)).toEqual([]);
  expect(source).not.toContain("frontier.");
  // The check notices each way to break the rule.
  const broken = (table, row) => {
    const input = structuredClone(world);
    (input[table] ??= []).push(row);
    return authority(input);
  };
  expect(broken("actor_capabilities", { actor_entity_key: second, capability_id: "frontier.pace_time" })).toEqual(["frontier.pace_time"]);
  expect(broken("actor_identities", { actor_entity_key: second })).toEqual(["actor_identities"]);
  expect(broken("role_bindings", { actor_entity_key: second })).toEqual(["role_bindings"]);
});

it("offers no verb that changes another cell", () => {
  const worked = new Set();
  for (const [stun, at] of [[false, pool], [false, shallow], [true, vent]]) {
    for (const hunger of [0, 2]) {
      for (const { action_id } of world.action_definitions) {
        const water = start();
        for (const key of [first, second]) {
          const cell = water.things.get(key);
          cell.at = at;
          cell.state[energy] = hunger;
          if (stun) cell.conditions.add("first_cell/stunned");
        }
        const { claim, ...before } = structuredClone(water.things.get(first));
        if (water.act(second, action_id.slice("first_cell/".length), first) === "ok") worked.add(action_id);
        expect(water.things.get(first), action_id).toMatchObject(before);
      }
    }
  }
  // Bask aims at a place. Aimed at a neighbour in the heat, it still hurts only the cell that basks.
  expect([...worked]).toEqual(["first_cell/bask"]);
});

it("feeds and moves on its own while the first Cell does nothing", () => {
  const water = start();
  const alone = start();
  const seen = new Set();
  const reserve = [];
  for (let tick = 0; tick < 120; tick++) {
    seen.add(decide(water, second));
    reserve.push(water.things.get(second).state[energy]);
    water.step();
    alone.step();
    // The first Cell lives the same life as in a world where nobody acts.
    expect(water.things.get(first)).toEqual(alone.things.get(first));
  }
  expect([...seen].sort()).toEqual(["absorb", "feed", "graze", "swim", "wait"]);
  expect(water.things.get(second).at).toBe(shallow);
  expect(Math.min(...reserve)).toBeGreaterThan(0);
  expect(water.things.get(first).state[energy]).toBe(0);
});

it("goes hungry like any cell when its player does nothing", () => {
  const water = start();
  expect(water.act(second, "feed", second)).toBe("ok");
  expect(water.act(second, "feed", second)).toBe("predicate");
  water.step(4);
  expect(water.things.get(second)).toMatchObject({ at: pool, state: { [energy]: 0 } });
});

it("lets both cells graze on the same tick while mouthfuls remain", () => {
  const water = start();
  for (const key of [first, second]) {
    water.act(key, "feed", key);
    expect(water.swim(key, shallow)).toBe("ok");
  }
  water.step(4);
  const stock = () => water.things.get(mat).state["first_cell/algae_stock"];
  expect(stock()).toBe(3);
  expect(water.act(second, "graze", mat)).toBe("ok");
  expect(water.act(first, "graze", mat)).toBe("ok");
  expect(water.act(second, "graze", mat)).toBe("ok");
  expect(stock()).toBe(0);
  expect(water.act(first, "graze", mat)).toBe("predicate");
});

it("replays the same life for the same seed and differs for another", () => {
  function play(seed, input = chapterSeven) {
    const water = pond(input, seed);
    const history = [];
    for (let tick = 0; tick < 60; tick++) {
      decide(water, second);
      if (tick % 7 === 0) {
        if (water.things.get(first).at === pool) water.swim(first, vent);
        water.act(first, tick % 2 ? "rest" : "bask", tick % 2 ? first : vent);
      }
      water.step();
      history.push(water.snapshot());
    }
    return history;
  }
  const once = play(3);
  expect(play(3)).toEqual(once);
  const reversed = structuredClone(world);
  reversed.autonomy_jobs.reverse();
  reversed.actors.reverse();
  expect(play(3, { world: reversed, source: source.split("\n")[0] + "\n" + stringify(reversed) })).toEqual(once);
  expect([4, 5, 6].map((seed) => JSON.stringify(play(seed).map((row) => row.things.get(first)))))
    .not.toEqual(Array(3).fill(JSON.stringify(once.map((row) => row.things.get(first)))));
});
