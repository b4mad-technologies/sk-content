import { evaluate_dsl_expression_json, validate_manifest_toml } from "@spellkave/validate-wasm";
import { expect, it } from "vitest";
import { stringify } from "smol-toml";
import { chapter } from "./chapters.js";

const { delta, world, source, checkAdditions } = chapter("shelter");
const integrity = "first_cell/integrity";
const protection = "first_cell/protection";
const action = (verb) => world.action_definitions.find((row) => row.action_id === "first_cell/" + verb);
const condition = (name) => delta.condition_definitions.find((row) => row.condition_definition_id === "first_cell/" + name);
const writes = (template) => delta.consequence_frame_writes
  .filter((row) => row.template_id === template)
  .sort((a, b) => a.ordinal - b.ordinal)
  .map((row) => row.frame_write);

function evaluate(expression, kind, actor, dice = [], target = {}) {
  const result = JSON.parse(evaluate_dsl_expression_json(
    expression, kind, JSON.stringify({ actor, target }), JSON.stringify(dice), source,
  ));
  expect(result.ok, JSON.stringify(result)).toBe(true);
  return result.value.value;
}

it("adds new state only and places exposure at both hazards, leaving the Pool safe", () => {
  checkAdditions();
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  expect(delta.object_state.map((row) => [row.entity_key, row.state_id, row.value_int])).toEqual([
    ["first_cell/cell", integrity, 4], ["first_cell/cell", protection, 0],
  ]);
  const bask = delta.affordance_templates.find((row) => row.capability_id === action("bask").required_capability);
  expect(bask.range_m).toBe(0);
  expect(delta.spatial_niche_attachments.filter((row) => row.niche_id === bask.niche_id)
    .map((row) => row.place_node_id).sort()).toEqual([
    "first_cell/pool_graph/shaded_shallow", "first_cell/pool_graph/warm_vent",
  ]);
});

it("also validates without the sensing rows", () => {
  const prior = chapter("particles").world;
  for (const [table, rows] of Object.entries(delta)) {
    if (table !== "schema_version") (prior[table] ??= []).push(...rows);
  }
  const standalone = source.split("\n")[0] + "\n" + stringify(prior);
  expect(JSON.parse(validate_manifest_toml(standalone))).toEqual([]);
});

it("rolls damage through the exposure graph and subtracts the membrane bonus once", () => {
  const [graph] = delta.outcome_graphs;
  const [node] = delta.outcome_graph_nodes;
  const exposure = delta.outcome_templates.find((row) => row.manipulation_action_id === action("bask").action_id);
  expect(exposure.outcome_expression_source).toBe(`invoke_outcome_graph('${graph.outcome_graph_id}')`);
  expect(node).toMatchObject({ outcome_graph_id: graph.outcome_graph_id, node_id: graph.root_node_id, terminal: true });
  const pulse = delta.outcome_templates.find((row) => row.outcome_template_id === node.outcome_template_id);
  const [damage, stun] = writes(pulse.consequence_template_id);
  expect(stun.ApplyStatus).toMatchObject({ target_ref: "Actor", condition_definition_id: condition("stunned").condition_definition_id });
  expect(damage.ModifyResource).toMatchObject({ actor: "Actor", resource: integrity });
  const [modifier] = delta.modifier_templates;
  expect(modifier).toMatchObject({
    applies_to: protection, delta_kind: "Plus", modifier_template_id: condition("membrane").modifier_template_id,
  });
  const bonus = evaluate(modifier.modifier_expression_source, "int", {});
  for (const roll of [1, 2]) {
    const harm = (value) => evaluate(damage.ModifyResource.delta_source, "int", { effective: { [protection]: value } }, [roll]);
    expect(harm(0)).toBe(-roll);
    expect(harm(bonus)).toBe(1 - roll);
  }
});

it("rejects a second membrane and uses a single stack discipline", () => {
  const coat = action("coat");
  const membrane = condition("membrane");
  expect(writes(coat.on_success)[0].ApplyStatus.condition_definition_id).toBe(membrane.condition_definition_id);
  const discipline = world.stacking_discipline_definitions.find((row) => row.discipline_id === membrane.stacking_rule);
  expect(discipline.stack_count_outcome_source).toBe("1");
  const rule = delta.affordance_templates.find((row) => row.capability_id === coat.required_capability);
  for (const predicate of [rule.predicate_source, coat.resolution_predicate_source]) {
    for (const value of [0, 1]) {
      expect(evaluate(predicate, "predicate", {
        has_capability: { [coat.required_capability]: true }, effective: { [protection]: value },
      })).toBe(value === 0);
    }
  }
});

it("suppresses both meals until rest clears stun and repairs the missing integrity", () => {
  const stunned = condition("stunned");
  const suppressed = stunned.suppresses_capability_while_active;
  for (const verb of ["feed", "absorb"]) {
    const meal = action(verb);
    expect(suppressed).toContain(meal.required_capability);
    for (const stunnedNow of [false, true]) {
      const actor = {
        has_capability: { [meal.required_capability]: !(stunnedNow && suppressed.includes(meal.required_capability)) },
        stat: { "first_cell/energy": 0 },
        resource: { "first_cell/energy": { min: 0, max: 3 } },
      };
      const target = { has_niche: { "first_cell/particle": true } };
      expect(evaluate(meal.resolution_predicate_source, "predicate", actor, [], target)).toBe(!stunnedNow);
    }
  }
  expect(suppressed).not.toContain(action("rest").required_capability);
  const [repair, clear] = writes(action("rest").on_success);
  expect(clear.RemoveCondition).toMatchObject({ target_ref: "Actor", condition_definition_id: stunned.condition_definition_id });
  expect(repair.ModifyResource.resource).toBe(integrity);
  for (const value of [0, 2, 4]) {
    expect(evaluate(repair.ModifyResource.delta_source, "int", {
      stat: { [integrity]: value }, resource: { [integrity]: { min: 0, max: 4 } },
    })).toBe(4 - value);
  }
});
