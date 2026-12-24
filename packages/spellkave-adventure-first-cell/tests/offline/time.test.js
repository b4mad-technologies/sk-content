import { evaluate_dsl_expression_json, validate_manifest_toml } from "@spellkave/validate-wasm";
import { stringify } from "smol-toml";
import { expect, it } from "vitest";
import { chapter } from "./chapters.js";

const { delta, world, source, checkAdditions } = chapter("time");
const energy = "first_cell/energy";
const algae = "first_cell/algae_stock";
const daylight = "first_cell/daylight";
const absorb = "first_cell/absorb";
const stunned = "first_cell/stunned";
const [pool, shallow, vent] = ["pool", "shaded_shallow", "warm_vent"].map((id) => "first_cell/pool_graph/" + id);
const mat = "first_cell/algae_mat";
const jobs = delta.autonomy_jobs;
const graze = delta.action_definitions.find((row) => row.action_id === "first_cell/graze");
const tickMs = 6000;

const writes = (template) => world.consequence_frame_writes
  .filter((row) => row.template_id === template)
  .sort((a, b) => a.ordinal - b.ordinal)
  .map((row) => row.frame_write);
const clamp = (value, max) => Math.min(max, Math.max(0, value));

function evaluate(expression, kind, facts, dice = []) {
  const result = JSON.parse(evaluate_dsl_expression_json(
    expression, kind, JSON.stringify(facts), JSON.stringify(dice), source,
  ));
  expect(result.ok, JSON.stringify(result)).toBe(true);
  return result.value.value;
}

function start(cells = [{}]) {
  return {
    tick: 0,
    light: Object.fromEntries(delta.spatial_environment_state.map((row) => [row.place_node_id, row.value_bool])),
    algae: delta.object_state[0].value_int,
    cells: cells.map((cell) => ({ at: pool, energy: 0, integrity: 4, stunned: false, ...cell })),
  };
}

// Apply one job from its authored rows. An unknown write fails the test.
function fire(state, job) {
  const effect = delta.effect_definitions.find((row) => row.effect_def_id === job.dsl_function);
  if (effect) {
    expect(effect.primitives_csv).toBe("InscribeTraceCluster");
    for (const trace of JSON.parse(effect.parameters_schema_json).traces) {
      const { state_id, value } = JSON.parse(trace.payload_json);
      expect([trace.kind, trace.location_kind, state_id]).toEqual(["spatial_environment_state", "place_node", daylight]);
      state.light[trace.location_ref] = value;
    }
    return;
  }
  for (const write of writes(job.dsl_function)) {
    if (write.ModifyResource) {
      expect([job.subject_entity_key, write.ModifyResource.actor, write.ModifyResource.resource]).toEqual([mat, "Actor", algae]);
      const facts = { actor: {}, target: { state: { [daylight]: state.light[shallow] } } };
      state.algae = clamp(state.algae + evaluate(write.ModifyResource.delta_source, "int", facts), 3);
      continue;
    }
    const { center_ref, shape_id, shape_params_json, predicate_source, body } = write.ForEachActorInRadius;
    expect([center_ref, shape_id, JSON.parse(shape_params_json)]).toEqual(["TargetSpatialRef", "first_cell/here", { ball_radius: 0 }]);
    for (const cell of state.cells.filter((row) => row.at === job.anchor_place_node_id)) {
      const facts = { actor: { status: { [stunned]: cell.stunned } }, target: { state: { [daylight]: state.light[cell.at] } } };
      if (predicate_source && !evaluate(predicate_source, "predicate", facts)) continue;
      for (const { ModifyResource } of body) {
        expect([ModifyResource.actor, ModifyResource.resource]).toEqual(["Actor", energy]);
        cell.energy = clamp(cell.energy + evaluate(ModifyResource.delta_source, "int", facts), 3);
      }
    }
  }
}

// Due jobs run by priority, due time and id, as in the server's dispatcher.
function step(state, order = jobs) {
  const now = ++state.tick * tickMs;
  order.filter((job) => now >= job.next_fire_at_ms && (now - job.next_fire_at_ms) % job.frequency_ms === 0)
    .sort((a, b) => a.priority - b.priority || (a.job_id < b.job_id ? -1 : 1))
    .forEach((job) => fire(state, job));
}

function canGraze(cell, stock) {
  const facts = {
    actor: {
      has_capability: { [absorb]: !cell.stunned }, stat: { [energy]: cell.energy },
      resource: { [energy]: { min: 0, max: 3 } },
    },
    target: { has_niche: { "first_cell/algae": true }, stat: { [algae]: stock } },
  };
  const rule = delta.affordance_templates[0];
  const allowed = evaluate(graze.resolution_predicate_source, "predicate", facts);
  expect(evaluate(rule.predicate_source, "predicate", facts)).toBe(allowed);
  return allowed;
}

it("adds rows only and validates on top of chapter five", () => {
  checkAdditions();
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  // The server resolves a job's subject only among entities of the same file.
  const own = delta.entities.map((row) => row.entity_key);
  for (const job of jobs.filter((row) => row.subject_entity_key)) expect(own).toContain(job.subject_entity_key);
  expect(new Set(jobs.map((job) => job.frequency_ms % tickMs))).toEqual(new Set([0]));
});

it("alternates six ticks of day and night and keeps the vent dark", () => {
  const state = start();
  for (let tick = 1; tick <= 36; tick++) {
    step(state);
    const day = Math.floor(tick / 6) % 2 === 0;
    expect(state.light, `tick ${tick}`).toEqual({ [pool]: day, [shallow]: day, [vent]: false });
  }
});

it("makes every cell hungry in every place, down to zero", () => {
  const hunger = jobs.filter((job) => job.dsl_function === "first_cell/hunger");
  expect(hunger.map((job) => job.anchor_place_node_id).sort()).toEqual(world.place_nodes.map((row) => row.node_id).sort());
  const state = start([pool, shallow, vent].map((at) => ({ at, energy: 2 })));
  const seen = [];
  for (let tick = 1; tick <= 12; tick++) {
    step(state);
    seen.push(state.cells.map((cell) => cell.energy).join());
  }
  expect(seen.filter((_, i) => i % 4 === 3)).toEqual(["1,1,1", "0,0,0", "0,0,0"]);
  expect(seen[2]).toBe("2,2,2");
});

it("regrows the grazed mat by day only and never above three", () => {
  const state = start();
  state.algae = 0;
  const stock = [];
  for (let tick = 1; tick <= 20; tick++) {
    step(state);
    stock.push(state.algae);
  }
  expect(stock).toEqual([0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3]);
});

it("lets a cell graze only with stock, room and no stun, and moves one unit", () => {
  expect(canGraze({ energy: 2 }, 1)).toBe(true);
  expect(canGraze({ energy: 2 }, 0)).toBe(false);
  expect(canGraze({ energy: 3 }, 1)).toBe(false);
  expect(canGraze({ energy: 0, stunned: true }, 1)).toBe(false);
  const condition = world.condition_definitions.find((row) => row.condition_definition_id === stunned);
  expect(condition.suppresses_capability_while_active).toContain(graze.required_capability);
  expect(delta.affordance_templates[0].range_m).toBe(0);
  expect(graze.on_failure).toBeUndefined();
  // Otherwise one mouthful claims the shared mat for ten ticks.
  expect(graze.non_steering).toBe(true);
  expect(writes(graze.on_success).map((row) => row.ModifyResource)).toEqual([
    { actor: "TargetActor", resource: algae, delta_source: "-1" },
    { actor: "Actor", resource: energy, delta_source: "1" },
  ]);
});

it("pays a basking cell at the vent always and in the shallow by day, up to its limit", () => {
  const gain = (cell, ticks) => {
    const state = start([cell]);
    const seen = [];
    for (let tick = 1; tick <= ticks; tick++) {
      step(state);
      seen.push(state.cells[0].energy);
    }
    return seen;
  };
  expect(gain({ at: vent, stunned: true }, 12)).toEqual([0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3]);
  expect(gain({ at: shallow, stunned: true }, 12)).toEqual([0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1]);
  expect(gain({ at: pool, stunned: true }, 12)).toEqual(Array(12).fill(0));
  expect(gain({ at: vent }, 12)).toEqual(Array(12).fill(0));
});

it("never decides for a cell", () => {
  const state = start([{ at: shallow, energy: 1 }, { at: vent, energy: 1 }, { at: vent, energy: 1, stunned: true }]);
  const choices = () => state.cells.map(({ at, integrity, stunned: stun }) => ({ at, integrity, stun }));
  const before = choices();
  for (let tick = 1; tick <= 48; tick++) step(state);
  expect(choices()).toEqual(before);
  // Food is in reach and the mat is full. The idle cell starves all the same.
  expect([state.cells[0].energy, state.algae]).toEqual([0, 3]);
  expect(canGraze(state.cells[0], state.algae)).toBe(true);

  const verbs = new Set(world.action_definitions.flatMap((row) => [row.action_id, row.on_success]));
  for (const job of jobs) expect(verbs.has(job.dsl_function), job.job_id).toBe(false);
  const actors = world.actors.map((row) => row.entity_key);
  for (const job of jobs) expect(actors).not.toContain(job.subject_entity_key);
});

it("is refused by the validator when a job acts, or reaches cells without an end", () => {
  const codes = (change) => {
    const broken = structuredClone(world);
    change(broken);
    return JSON.parse(validate_manifest_toml(source.split("\n")[0] + "\n" + stringify(broken)))
      .filter((row) => row.severity === "fatal").map((row) => row.code);
  };
  const job = (input, id) => input.autonomy_jobs.find((row) => row.job_id === id);
  expect(codes((input) => { job(input, "first_cell/algae/grow").dsl_function = "first_cell/dissolve"; })).toContain("MF-VAL-248");
  expect(codes((input) => { job(input, "first_cell/algae/grow").dsl_function = "first_cell/rest/success"; })).toContain("MF-VAL-248");
  expect(codes((input) => { delete job(input, "first_cell/hunger/pool").repeats_remaining; })).toContain("MF-VAL-249");
});

it("keeps its jobs alive for months even at the fastest pace", () => {
  for (const job of jobs) {
    if (!job.subject_entity_key) {
      expect(job.repeats_remaining, job.job_id).toBeUndefined();
      continue;
    }
    const days = job.repeats_remaining * (job.frequency_ms / tickMs) * 5 / 86400;
    expect(days, job.job_id).toBeGreaterThan(100);
  }
});

it("replays the same history for the same seed and ticks, in any row order", () => {
  function play(seed, order) {
    let value = seed;
    const draw = (n) => (value = (value * 1103515245 + 12345) % 2147483648) % 65536 % n;
    const state = start([{ at: shallow }, { at: vent }]);
    const history = [];
    for (let tick = 0; tick < 60; tick++) {
      for (const cell of state.cells) {
        const choice = draw(4);
        if (choice === 0 && cell.at === shallow && canGraze(cell, state.algae)) {
          state.algae -= 1;
          cell.energy += 1;
        } else if (choice === 1) {
          cell.integrity = clamp(cell.integrity - 1 - draw(2), 4);
          cell.stunned = true;
        } else if (choice === 2) {
          Object.assign(cell, { integrity: 4, stunned: false });
        }
      }
      step(state, order);
      history.push(structuredClone(state));
    }
    return history;
  }
  const first = play(7, jobs);
  expect(play(7, jobs)).toEqual(first);
  expect(play(7, [...jobs].reverse())).toEqual(first);
  expect(play(8, jobs)).not.toEqual(first);
  // No clock rule rolls dice, so the seed belongs to the players alone.
  for (const job of jobs) expect(JSON.stringify(writes(job.dsl_function))).not.toMatch(/\bd\d|roll_table/);
});
