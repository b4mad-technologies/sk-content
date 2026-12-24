import { evaluate_dsl_expression_json, validate_manifest_toml } from "@spellkave/validate-wasm";
import { stringify } from "smol-toml";
import { expect, it } from "vitest";
import { chapter } from "./chapters.js";
import { pond } from "./pond.js";

const chapterEight = chapter("scarcity");
const { delta, world, source, checkAdditions } = chapterEight;
const id = (name) => "first_cell/" + name;
const [first, second, mat, gold, green] = ["cell", "second_cell", "algae_mat", "fleck_0", "fleck_1"].map(id);
const [pool, shallow, vent] = ["pool", "shaded_shallow", "warm_vent"].map((name) => id("pool_graph/" + name));
const [energy, famine, remains] = ["energy", "famine", "remains"].map(id);
const [starving, dead, jostled, stunned] = ["starving", "dead", "jostled", "stunned"].map(id);
const condition = (name) => world.condition_definitions.find((row) => row.condition_definition_id === name);
const verbs = world.action_definitions.map((row) => row.action_id.slice("first_cell/".length));

// Two cells, one after the other in the shallow unless a test says otherwise.
function start({ seed, at = shallow, reserve = 1 } = {}) {
  const water = pond(chapterEight, seed);
  const cells = [first, second].map((key) => water.things.get(key));
  for (const cell of cells) Object.assign(cell, { at, state: { ...cell.state, [energy]: reserve } });
  return { water, cells };
}
const life = (cell) => [cell.state[energy], cell.state[famine], ...[starving, dead].filter((name) => cell.conditions.has(name))];

it("adds rows only and validates on top of chapter seven", () => {
  checkAdditions();
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  // The server resolves a job's subject only among entities of the same file.
  const own = delta.entities.map((row) => row.entity_key);
  for (const job of delta.autonomy_jobs) expect(own).toContain(job.subject_entity_key);
  expect(delta.autonomy_jobs.map((row) => row.anchor_place_node_id).sort()).toEqual(world.place_nodes.map((row) => row.node_id).sort());
  // A world has one claim lock. Chapter three owns it.
  expect(world.condition_definitions.filter((row) => row.claim_lock).map((row) => row.condition_definition_id)).toEqual([id("claimed")]);
});

it("gives one particle to one cell only", () => {
  for (const [winner, loser] of [[first, second], [second, first]]) {
    const { water } = start();
    expect(water.act(winner, "absorb", gold)).toBe("ok");
    const before = water.snapshot();
    expect(water.act(loser, "absorb", gold)).toBe("gone");
    expect(water.snapshot()).toEqual(before);
    expect([winner, loser].map((key) => water.things.get(key).state[energy])).toEqual([2, 1]);
    expect(water.act(loser, "absorb", green)).toBe("ok");
  }
});

it("claims a target only where one cell should hold it", () => {
  // The server claims the target of these verbs for ten ticks. A new verb needs
  // a decision here: does it take or control its target, or share it?
  const shared = ["graze", "scavenge"];
  const held = ["absorb", "bask", "jostle"];
  const aimed = world.action_definitions.filter((row) => !row.self_only);
  expect(aimed.map((row) => row.action_id).sort()).toEqual([...shared, ...held].map(id).sort());
  for (const row of aimed) expect(Boolean(row.non_steering), row.action_id).toBe(shared.map(id).includes(row.action_id));
});

it("rolls for both cells when one jostles and lets a tie go to the one that was pushed", () => {
  const { resolution_mode, resolution_predicate_source: roll } = delta.action_definitions.find((row) => row.action_id === id("jostle"));
  expect(resolution_mode).toBe("Stochastic");
  const wins = (mine, theirs) => {
    let count = 0;
    for (let a = 1; a <= 6; a++) {
      for (let b = 1; b <= 6; b++) {
        const facts = { actor: { stat: { [energy]: mine } }, target: { stat: { [energy]: theirs } } };
        const result = JSON.parse(evaluate_dsl_expression_json(roll, "predicate", JSON.stringify(facts), JSON.stringify([a, b]), source));
        expect(result.value.value).toBe(a + mine > b + theirs);
        count += result.value.value;
      }
    }
    return count;
  };
  expect([wins(1, 1), wins(3, 1), wins(1, 3)]).toEqual([15, 26, 6]);
});

it("keeps the loser of a jostle from food until it steadies itself", () => {
  const losers = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const { water, cells } = start({ seed });
    expect(water.act(first, "jostle", second)).toBe("ok");
    const [loser, winner] = cells[0].conditions.has(jostled) ? cells : [...cells].reverse();
    losers.add(loser.key);
    expect([loser, winner].map((cell) => cell.conditions.has(jostled))).toEqual([true, false]);
    for (const [verb, target] of [["absorb", gold], ["graze", mat], ["jostle", winner.key]]) {
      expect(water.act(loser.key, verb, target), verb).toBe("capability");
    }
    expect(water.act(winner.key, "jostle", loser.key)).toBe("predicate");
    expect(water.act(winner.key, "absorb", gold)).toBe("ok");
    expect(water.act(loser.key, "steady", loser.key)).toBe("ok");
    expect(water.act(loser.key, "steady", loser.key)).toBe("predicate");
    expect(water.act(loser.key, "absorb", gold)).toBe("gone");
    expect(water.act(loser.key, "absorb", green)).toBe("ok");
  }
  expect(losers).toEqual(new Set([first, second]));
});

it("jostles only another living cell within reach", () => {
  const { water, cells } = start();
  expect(water.act(first, "jostle", first)).toBe("not on itself");
  for (const thing of [gold, mat]) expect(water.act(first, "jostle", thing)).toBe("predicate");
  expect(water.swim(second, pool)).toBe("ok");
  expect(water.act(first, "jostle", second)).toBe("out of reach");
  cells[1].at = shallow;
  cells[1].conditions.add(dead);
  expect(water.act(first, "jostle", second)).toBe("predicate");
});

it("starves an empty cell after one hunger interval and kills it six intervals later", () => {
  const { water, cells: [cell] } = start({ at: pool, reserve: 0 });
  const seen = [];
  for (let tick = 1; tick <= 32; tick++) {
    water.step();
    if (tick % 4 === 0) seen.push(life(cell));
    else expect(life(cell), `tick ${tick}`).toEqual(seen.at(-1) ?? [0, 0]);
  }
  expect(seen).toEqual([
    [0, 0, starving], [0, 1, starving], [0, 2, starving], [0, 3, starving], [0, 4, starving], [0, 5, starving],
    [0, 6, dead], [0, 6, dead],
  ]);
});

it("leaves a cell that just ran empty one interval to feed itself", () => {
  const { water, cells: [cell] } = start({ at: pool });
  water.step(7);
  expect(life(cell)).toEqual([0, 0]);
  expect(water.act(first, "feed", first)).toBe("ok");
  water.step(4);
  expect(life(cell)).toEqual([0, 0]);
  water.step(1);
  expect(life(cell)).toEqual([0, 0, starving]);
  expect(water.act(first, "feed", first)).toBe("capability");
});

it("ends starvation with any energy, whoever provides it", () => {
  const rescue = {
    fleck: (water) => water.act(first, "absorb", gold),
    algae: (water) => water.act(first, "graze", mat),
    // The light of day feeds a basking cell at tick 14 of a day that began at 12.
    warmth: (water) => (water.act(first, "bask", shallow), water.step(2), "ok"),
  };
  for (const [name, eat] of Object.entries(rescue)) {
    const { water, cells: [cell, other] } = start({ reserve: 0 });
    water.step(12);
    expect(life(cell), name).toEqual([0, 2, starving]);
    expect(eat(water), name).toBe("ok");
    expect(life(cell), name).toEqual([1, 0]);
    // Only the cell that ate is relieved.
    expect(life(other), name).toEqual([0, 2, starving]);
  }
});

it("takes every ability from a dead cell", () => {
  const granted = new Set(world.actor_capabilities.map((row) => row.capability_id));
  const needed = world.action_definitions.map((row) => row.required_capability);
  expect(new Set(condition(dead).suppresses_capability_while_active)).toEqual(new Set([...granted, ...needed]));

  for (const at of [pool, shallow, vent]) {
    const { water, cells: [cell, other] } = start({ at, reserve: 0 });
    water.step(28);
    expect(life(cell)).toEqual([0, 6, dead]);
    other.conditions.delete(dead);
    const before = water.snapshot();
    for (const verb of verbs) {
      for (const target of [first, second, at, ...water.things.keys()]) {
        if (target === id("passing_time") || target === id("scarcity")) continue;
        expect(water.act(first, verb, target), `${verb} ${target}`).not.toBe("ok");
      }
    }
    for (const to of [pool, shallow, vent]) expect(water.swim(first, to)).toBe("capability");
    expect(water.can(first, id("smell"))).toBe(false);
    expect(water.snapshot()).toEqual(before);
  }
});

it("turns a dead cell into two mouthfuls for the living", () => {
  const { water, cells: [cell, other] } = start({ at: pool, reserve: 0 });
  expect(water.act(second, "scavenge", first)).toBe("predicate");
  for (let tick = 0; tick < 28; tick++) {
    if (other.state[energy] === 0) water.act(second, "feed", second);
    water.step();
  }
  expect([life(cell), cell.state[remains]]).toEqual([[0, 6, dead], 2]);
  water.act(second, "feed", second);
  for (const left of [1, 0]) {
    expect(water.act(second, "scavenge", first)).toBe("ok");
    expect(cell.state[remains]).toBe(left);
    // A mouthful must not claim the remains, or no other cell could eat.
    expect(cell.claim).toBeNull();
  }
  expect(other.state[energy]).toBe(3);
  water.step(4);
  expect(water.act(second, "scavenge", first)).toBe("predicate");
  water.step(48);
  // The body stays and the clock neither revives nor refills it.
  expect([life(cell), cell.state[remains]]).toEqual([[0, 6, dead], 0]);
});

it("uses its own condition, so no light warms the starving or the dead", () => {
  for (const job of delta.autonomy_jobs) {
    const writes = world.consequence_frame_writes.filter((row) => row.template_id === job.dsl_function);
    expect(JSON.stringify(writes)).not.toContain(stunned);
  }
  // Bask at the vent, leave stunned, and reach the lit shallow just before death.
  const { water, cells: [cell] } = start({ at: vent, reserve: 0 });
  expect(water.act(first, "bask", vent)).toBe("ok");
  expect(water.swim(first, pool)).toBe("ok");
  water.step(27);
  expect(water.swim(first, shallow)).toBe("ok");
  expect(cell.conditions).toEqual(new Set([stunned, starving]));
  water.step();
  expect(cell.conditions).toEqual(new Set([dead]));
  expect(water.light.get(shallow)).toBe(true);
  water.step(12);
  expect(life(cell)).toEqual([0, 6, dead]);
});

it("lets the clock count and mark, but never act or clear a condition", () => {
  const actions = new Set(world.action_definitions.flatMap((row) => [row.action_id, row.on_success, row.on_failure]));
  for (const job of delta.autonomy_jobs) expect(actions.has(job.dsl_function)).toBe(false);
  const { water, cells } = start({ reserve: 0 });
  water.step(40);
  expect(cells.map((cell) => cell.at)).toEqual([shallow, shallow]);
  expect(water.things.has(gold)).toBe(true);

  const codes = (template) => {
    const broken = structuredClone(world);
    broken.autonomy_jobs.find((row) => row.job_id === id("starvation/pool")).dsl_function = id(template);
    return JSON.parse(validate_manifest_toml(source.split("\n")[0] + "\n" + stringify(broken)))
      .filter((row) => row.severity === "fatal").map((row) => row.code);
  };
  expect(codes("starving/relief")).toContain("MF-VAL-248");
  expect(codes("dissolve")).toContain("MF-VAL-248");
});

it("replays the same history for the same seed, and no history feeds two cells with one fleck", () => {
  const targets = [first, second, mat, shallow, vent, ...world.entities.filter((row) => row.entity_def_id === id("particle")).map((row) => row.entity_key)];
  function play(seed, input = chapterEight) {
    let value = seed;
    const draw = (n) => (value = (value * 1103515245 + 12345) % 2147483648) % 65536 % n;
    const water = pond(input, seed);
    const history = [];
    const eaten = [];
    for (let tick = 0; tick < 70; tick++) {
      for (const key of [first, second]) {
        const wasDead = water.things.get(key).conditions.has(dead);
        const choice = draw(verbs.length + 2);
        if (choice >= verbs.length) {
          expect(water.swim(key, [pool, shallow, vent][draw(3)]) === "ok" && wasDead).toBe(false);
          continue;
        }
        const target = ["feed", "coat", "rest", "steady"].includes(verbs[choice]) ? key : targets[draw(targets.length)];
        const result = water.act(key, verbs[choice], target);
        if (result === "ok" && wasDead) throw new Error(`${key} acted after death`);
        if (result === "ok" && verbs[choice] === "absorb") eaten.push(target);
      }
      water.step();
      history.push(water.snapshot());
    }
    expect(new Set(eaten).size).toBe(eaten.length);
    return { history, eaten };
  }
  const plays = [1, 2, 3, 4, 5, 6].map((seed) => play(seed));
  expect(plays.flatMap((row) => row.eaten).length).toBeGreaterThan(0);
  expect(plays.some(({ history }) => history.at(-1).things.get(first).conditions.has(dead))).toBe(true);
  expect(play(1)).toEqual(plays[0]);
  expect(plays[1]).not.toEqual(plays[0]);
  const reversed = structuredClone(world);
  reversed.autonomy_jobs.reverse();
  expect(play(1, { world: reversed, source })).toEqual(plays[0]);
});
