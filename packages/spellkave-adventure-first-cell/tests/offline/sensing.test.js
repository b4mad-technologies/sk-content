import { evaluate_dsl_expression_json, validate_manifest_toml } from "@spellkave/validate-wasm";
import { expect, it } from "vitest";
import { chapter } from "./chapters.js";

const { delta, world, source, checkAdditions } = chapter("sensing");
const [rule] = delta.affordance_templates;
const [query] = delta.outcome_templates;
const [trail] = delta.trace_kind_definitions;

it("adds a Local sense query and a departure trace without changing earlier rows", () => {
  checkAdditions();
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  expect(delta.actor_capabilities[0]).toMatchObject({
    actor_entity_key: "first_cell/cell", capability_id: rule.capability_id,
  });
  expect(query).toMatchObject({
    outcome_template_id: rule.outcome_template_id, sense_query_kind: "smell",
    sense_visibility: "local", discovery_validated: true, outcome_bool: true,
  });
  expect(delta.spatial_niche_attachments.map((row) => row.place_node_id).sort())
    .toEqual(world.place_nodes.map((node) => node.node_id).sort());
  for (const row of delta.spatial_niche_attachments) {
    expect(row).toMatchObject({ niche_id: rule.niche_id, visibility: "Local" });
  }
});

// Model the documented Local reach and observer_knowledge update. The Wasm
// evaluator runs the predicate but has no server-side knowledge store.
it("keeps the neighboring food unknown until an admitted smell", () => {
  const known = new Set();
  const pool = "first_cell/pool_graph/pool";
  const vent = "first_cell/pool_graph/warm_vent";
  const shade = "first_cell/pool_graph/shaded_shallow";
  function sense(from, to, visibility, capable) {
    const facts = { actor: { has_capability: { [rule.capability_id]: capable } } };
    const result = JSON.parse(evaluate_dsl_expression_json(
      rule.predicate_source, "predicate", JSON.stringify(facts), "[]", source,
    ));
    expect(result.ok).toBe(true);
    const adjacent = world.place_edges.some(({ from_node_id, to_node_id }) =>
      from_node_id === from && to_node_id === to);
    if (!result.value.value || visibility !== query.sense_visibility || (from !== to && !adjacent)) return;
    for (const entity of world.entities) {
      if (entity.place_node_id === to) known.add(entity.entity_key);
    }
  }
  sense(shade, vent, "local", true);
  sense(pool, vent, "hidden", true);
  sense(pool, vent, "local", false);
  expect(known.size).toBe(0);
  sense(pool, vent, "local", true);
  expect([...known]).toEqual(["first_cell/fleck_2"]);
});

it("ends discovery after two ticks without erasing an earlier swimmer's memory", () => {
  expect(trail).toMatchObject({
    kind_id: "first_cell/trail", kernel_role: "Departure", location_kinds: "place_node",
  });
  // Model admission on arrival separately from storage and recall.
  const learned = new Set();
  const emitted = 2;
  function arrive(observer, tick) {
    if (tick >= emitted && tick - emitted < trail.perceptible_for_ticks) learned.add(observer);
  }
  arrive("immediate", 2);
  arrive("early", 3);
  arrive("late", 4);
  expect([...learned]).toEqual(["immediate", "early"]);
});

it("lets a returning swimmer discover one new fleck and absorb it only with room", () => {
  const next = chapter("violet-fleck");
  next.checkAdditions();
  expect(JSON.parse(validate_manifest_toml(next.source))).toEqual([]);
  expect(Object.keys(next.delta).sort()).toEqual(["entities", "schema_version"]);
  const shallow = "first_cell/pool_graph/shaded_shallow";
  const [fleck] = next.delta.entities;
  expect(next.delta.entities).toHaveLength(1);
  expect(fleck).toMatchObject({
    name: "Violet fleck", place_node_id: shallow, quantity: 1, kind: "item",
    entity_def_id: "first_cell/particle",
  });
  const known = new Set(world.entities.filter((row) => row.place_node_id === shallow)
    .map((row) => row.entity_key));
  expect(known.size).toBe(4);
  function smell() {
    const found = next.world.entities.filter((row) => row.place_node_id === shallow && !known.has(row.entity_key));
    for (const row of found) known.add(row.entity_key);
    return found;
  }
  expect(smell()).toEqual([fleck]);
  expect(smell()).toEqual([]);

  const absorb = world.action_definitions.find((row) => row.action_id === "first_cell/absorb");
  for (const energy of [2, 3]) {
    const facts = {
      actor: {
        stat: { "first_cell/energy": energy },
        resource: { "first_cell/energy": { min: 0, max: 3 } },
        has_capability: { [absorb.required_capability]: true },
      },
      target: { has_niche: { [fleck.entity_def_id]: true } },
    };
    const result = JSON.parse(evaluate_dsl_expression_json(
      absorb.resolution_predicate_source, "predicate", JSON.stringify(facts), "[]", next.source,
    ));
    expect(result).toMatchObject({ ok: true, value: { type: "Bool", value: energy === 2 } });
  }
});
