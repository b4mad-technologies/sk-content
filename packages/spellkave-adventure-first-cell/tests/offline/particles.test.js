import { evaluate_dsl_expression_json, validate_manifest_toml } from "@spellkave/validate-wasm";
import { expect, it } from "vitest";
import { chapter } from "./chapters.js";

const { delta, world, source, checkAdditions } = chapter("particles");
const [bound] = delta.entity_resource_bound;
const [particle] = delta.entity_definitions;
const [rule] = delta.affordance_templates;
const [action] = delta.action_definitions;

function evaluate(expression, kind, facts, dice = []) {
  const result = JSON.parse(evaluate_dsl_expression_json(
    expression, kind, JSON.stringify(facts), JSON.stringify(dice), source,
  ));
  expect(result.ok, JSON.stringify(result)).toBe(true);
  return result.value.value;
}

it("adds an individual bound without replacing the energy definition or stored value", () => {
  checkAdditions();
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  expect(bound).toMatchObject({
    entity_key: "first_cell/cell", resource_definition_id: "first_cell/energy", min_value: 0, max_value: 3,
  });
  expect(world.resource_definitions[0].max_value).toBe(1);
  expect(delta.actor_capabilities[0]).toMatchObject({
    actor_entity_key: bound.entity_key, capability_id: action.required_capability,
  });
});

it("keeps Feed Self limited to an empty reserve after storage grows", () => {
  const feed = world.affordance_templates.find((row) => row.capability_id === "first_cell/feed");
  for (const energy of [0, 1, 2, 3]) {
    const actor = {
      stat: { [bound.resource_definition_id]: energy },
      resource: { [bound.resource_definition_id]: { min: bound.min_value, max: bound.max_value } },
      has_capability: { [feed.capability_id]: true },
    };
    expect(evaluate(feed.predicate_source, "predicate", { actor })).toBe(energy === 0);
  }
});

it("replays the five recorded draws, leaving the Pool empty and food at both ends", () => {
  expect(delta.entities).toHaveLength(5);
  const landings = delta.entities.map((item, entropy) => {
    const x = evaluate("roll_table('first_cell/drift')", "int", {}, [entropy]);
    const node = world.place_nodes.find((place) => place.pos_x === x);
    expect(item).toMatchObject({
      kind: "item", quantity: 1, entity_def_id: particle.entity_def_id, place_node_id: node.node_id,
    });
    expect(item.owned_by_entity_key).toBeUndefined();
    return node.local_id;
  });
  expect(landings).toEqual(["shaded_shallow", "shaded_shallow", "warm_vent", "shaded_shallow", "shaded_shallow"]);
});

it("only admits a nearby particle while there is room for the whole meal", () => {
  expect(rule).toMatchObject({
    range_m: 0, niche_id: particle.entity_def_id, capability_id: action.required_capability,
    outcome_template_id: delta.outcome_templates[0].outcome_template_id,
  });
  expect(delta.outcome_templates[0].manipulation_action_id).toBe(action.action_id);
  expect(delta.niche_definitions[0]).toMatchObject({ provider: "entity", niche_id: rule.niche_id });
  for (const [energy, food, allowed] of [[1, true, true], [2, true, true], [1, false, false], [3, true, false]]) {
    const facts = {
      actor: {
        stat: { [bound.resource_definition_id]: energy },
        resource: { [bound.resource_definition_id]: { min: bound.min_value, max: bound.max_value } },
        has_capability: { [action.required_capability]: true },
      },
      target: { has_niche: { [particle.entity_def_id]: food } },
    };
    expect(evaluate(delta.niche_definitions[0].predicate_source, "predicate", facts)).toBe(food);
    for (const predicate of [rule.predicate_source, action.resolution_predicate_source]) {
      expect(evaluate(predicate, "predicate", facts)).toBe(allowed);
    }
  }
});

it("binds removal and energy gain to the same success with no failure writes", () => {
  const [success] = delta.consequence_templates;
  const [effect] = delta.effect_definitions;
  const [write] = delta.consequence_frame_writes;
  expect(action.on_failure).toBeUndefined();
  expect(action.on_success).toBe(success.template_id);
  expect(success.effect_refs_csv).toBe(effect.effect_def_id);
  expect(effect.primitives_csv).toBe("Despawn");
  expect(JSON.parse(effect.parameters_schema_json)).toEqual({ target_ref: { kind: "binding", id: "TargetEntity" } });
  expect(write.template_id).toBe(success.template_id);
  const gain = write.frame_write.ModifyResource;
  expect(gain).toMatchObject({ actor: "Actor", resource: bound.resource_definition_id });
  expect(evaluate(gain.delta_source, "int", {})).toBe(1);
  expect(delta.condition_definitions[0].claim_lock).toBe(true);
});
