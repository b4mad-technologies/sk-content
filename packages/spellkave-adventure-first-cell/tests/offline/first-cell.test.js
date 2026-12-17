import { readFileSync } from "node:fs";
import { parse, stringify } from "smol-toml";
import {
  evaluate_dsl_expression_json,
  validate_manifest_toml,
} from "@spellkave/validate-wasm";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../../fixtures/manifest.toml", import.meta.url), "utf8");
const overlay = readFileSync(new URL("./other-actor.toml", import.meta.url), "utf8");
const manifest = parse(source);
const action = manifest.action_definitions[0];
const affordance = manifest.affordance_templates[0];
const write = manifest.consequence_frame_writes[0].frame_write.ModifyResource;
const directive = source.split("\n")[0];
const diagnostics = (text) => JSON.parse(validate_manifest_toml(text));
const facts = (energy, capability = true) => ({
  actor: {
    stat: { "first_cell/energy": energy },
    has_capability: { "first_cell/feed": capability },
  },
});
function evaluate(expression, kind, input) {
  const result = JSON.parse(evaluate_dsl_expression_json(expression, kind, JSON.stringify(input), "[]", source));
  expect(result.ok, JSON.stringify(result)).toBe(true);
  expect(result.draws).toEqual([]);
  return result.value;
}

describe("first_cell standalone content", () => {
  it("validates without another bundle or bootstrap manifest", () => {
    expect(manifest.bundles).toHaveLength(1);
    expect(manifest.bundles[0].depends_on).toEqual([]);
    expect(diagnostics(source)).toEqual([]);
  });

  it("rejects a bare true outcome while accepting the authored comparison", () => {
    expect(manifest.outcome_templates[0].outcome_expression_source).toBe("1 == 1");
    expect(diagnostics(source)).toEqual([]);
    const broken = `${directive}\n${stringify({
      ...manifest,
      outcome_templates: manifest.outcome_templates.map((row) => ({
        ...row, outcome_expression_source: "true",
      })),
    })}`;
    expect(diagnostics(broken)).toEqual([expect.objectContaining({
      code: "MF-VAL-204",
      path: "outcome_templates.outcome_expression_source",
      severity: "fatal",
      details: { row_kind: "outcome_template", row_id: "first_cell/feed/outcome" },
    })]);
  });

  it("declares local spatial and feeding vocabulary", () => {
    const node = manifest.place_nodes[0];
    const graph = manifest.place_graphs[0];
    const substrate = manifest.substrate_definitions[0];
    expect(node.place_graph_id).toBe(graph.place_graph_id);
    expect(graph.anchor_node_id).toBe(node.node_id);
    expect([node.substrate_id, graph.substrate_id]).toEqual([substrate.substrate_id, substrate.substrate_id]);
    expect(substrate.coordinate_kind_id).toBe(manifest.coordinate_kind_definitions[0].coordinate_kind_id);
    expect(manifest.bundles[0].default_extent_shape_id).toBe(manifest.area_shape_definitions[0].shape_id);
    expect(affordance.niche_id).toBe(manifest.niche_definitions[0].niche_id);
    expect(affordance.capability_id).toBe(manifest.capability_definitions[0].capability_id);
    expect(action.required_capability).toBe(affordance.capability_id);
    expect(write.resource).toBe(manifest.resource_definitions[0].resource_definition_id);
    expect(manifest.object_state_definitions[0].state_id).toBe(write.resource);
  });

  it.each(["capability_definitions", "resource_definitions", "substrate_definitions"])(
    "rejects removal of %s through the project validator", (collection) => {
      const broken = `${directive}\n${stringify({ ...manifest, [collection]: [] })}`;
      expect(diagnostics(broken).some(({ severity }) => severity === "fatal")).toBe(true);
    },
  );

  it("seeds one player cell in one pool with integer energy zero", () => {
    expect(manifest.entities).toHaveLength(1);
    expect(manifest.actors).toHaveLength(1);
    expect(manifest.place_nodes).toHaveLength(1);
    expect(manifest.place_edges ?? []).toEqual([]);
    expect(manifest.entities[0]).toMatchObject({ kind: "player", entity_key: manifest.actors[0].entity_key, place_node_id: manifest.place_nodes[0].node_id });
    expect(manifest.object_state).toEqual([expect.objectContaining({ entity_key: manifest.entities[0].entity_key, state_id: write.resource, value_int: 0 })]);
    expect(manifest.resource_definitions[0]).toMatchObject({ value_kind: "int", min_value: 0, max_value: 1, initial_value: 0 });
    expect(manifest.actor_capabilities).toEqual([expect.objectContaining({ actor_entity_key: manifest.entities[0].entity_key, capability_id: action.required_capability })]);
    expect(action.cost_time_ms).toBe(0);
    expect(manifest.session_definitions ?? []).toEqual([]);
  });

  it("updates only the energy definition and describes it independently of capacity", () => {
    const text = readFileSync(new URL("../../fixtures/energy-description.toml", import.meta.url), "utf8");
    const energy = manifest.resource_definitions.find((row) => row.resource_definition_id === "first_cell/energy");
    expect(energy.description).toBe("The Cell stores energy in whole units. At zero, its reserve is empty.");
    expect(parse(text)).toEqual({
      schema_version: manifest.schema_version,
      resource_definitions: [energy],
    });
  });

  it("adds only a new place to the pool graph without opening a route", () => {
    const text = readFileSync(new URL("../../fixtures/shaded-shallow.toml", import.meta.url), "utf8");
    const delta = parse(text);
    expect(Object.keys(delta).sort()).toEqual(["place_nodes", "schema_version"]);
    expect(delta.schema_version).toBe(manifest.schema_version);
    expect(delta.place_nodes).toHaveLength(1);
    const [shallow] = delta.place_nodes;
    const [pool] = manifest.place_nodes;
    expect(shallow).toMatchObject({
      bundle_id: pool.bundle_id,
      place_graph_id: pool.place_graph_id,
      substrate_id: pool.substrate_id,
      local_id: "shaded_shallow",
      node_id: pool.place_graph_id + "/shaded_shallow",
    });
    expect(shallow.node_id).not.toBe(pool.node_id);
    expect(shallow.local_id).not.toBe(pool.local_id);
    const combined = { ...manifest, place_nodes: [...manifest.place_nodes, shallow] };
    expect(diagnostics(`${directive}\n${stringify(combined)}`)).toEqual([]);
  });

  it("wires actor-provided discovery to a self-only action and its consequence", () => {
    expect(manifest.niche_definitions[0].provider).toBe("actor");
    expect(action).toMatchObject({ self_eligible: true, self_only: true, resolution_mode: "Deterministic" });
    expect(manifest.outcome_templates[0]).toMatchObject({ outcome_template_id: affordance.outcome_template_id, manipulation_action_id: action.action_id });
    expect(action.on_success).toBe(manifest.consequence_templates[0].template_id);
    expect(manifest.consequence_frame_writes).toHaveLength(1);
    expect(manifest.consequence_frame_writes[0].template_id).toBe(action.on_success);
    expect(write.actor).toBe("Actor");
  });

  it("authors the cell's initial spatial position as well as its entity placement", () => {
    // Runtime scene readers need actor_spatial_locations; entities.place_node_id
    // alone creates an entity placement and leaves the bound player's scene empty.
    expect(manifest.actor_spatial_locations).toEqual([{
      bundle_id: "first_cell",
      entity_key: manifest.actors[0].entity_key,
      place_node_id: manifest.entities[0].place_node_id,
      selection_path: "manifest:first_cell/cell",
    }]);
  });

  it("offers the cell through the runtime seat tag without prebinding a player", () => {
    // The seat catalog and new runtime claims require this exact tag on the
    // actor's body (or its definition); kind = "player" is insufficient.
    expect(manifest.entity_tag).toEqual([{
      bundle_id: "first_cell",
      entity_key: manifest.actors[0].entity_key,
      tag: "srd.player_character",
      source: "manifest",
    }]);
    expect(manifest.actor_identities ?? []).toEqual([]);
    expect(manifest.role_bindings ?? []).toEqual([]);
    expect(manifest.tag_capability_grant ?? []).toEqual([]);
    expect(manifest.bundles[0].tag_prefixes).toEqual([{ prefix: "srd.player_character" }]);
  });

  it("executes authored hunger predicates and the +1 delta with real Wasm DSL evaluation", () => {
    for (const expression of [affordance.predicate_source, action.resolution_predicate_source]) {
      expect(evaluate(expression, "predicate", facts(0))).toEqual({ type: "Bool", value: true });
      // A fresh input at full energy must fail, even though a resource clamp could hide a second write.
      expect(evaluate(expression, "predicate", facts(1))).toEqual({ type: "Bool", value: false });
      expect(evaluate(expression, "predicate", facts(0, false))).toEqual({ type: "Bool", value: false });
    }
    expect(evaluate(write.delta_source, "int", facts(0))).toEqual({ type: "Int", value: 1 });
    // Outcome eligibility is compiled as a predicate by world dispatch.
    expect(evaluate(manifest.outcome_templates[0].outcome_expression_source, "predicate", facts(0))).toEqual({ type: "Bool", value: true });
  });

  it("validates a separate negative setup with two hungry capable actors", () => {
    expect(diagnostics(`${source}\n${overlay}`)).toEqual([]);
    const negative = parse(`${source}\n${overlay}`);
    expect(negative.entities).toHaveLength(2);
    expect(negative.actors).toHaveLength(2);
    expect(negative.actor_spatial_locations).toHaveLength(2);
    for (const { entity_key } of negative.actors) {
      const entity = negative.entities.find((row) => row.entity_key === entity_key);
      expect(negative.actor_spatial_locations).toContainEqual({
        bundle_id: "first_cell", entity_key, place_node_id: entity.place_node_id,
        selection_path: `manifest:${entity_key}`,
      });
      expect(negative.entity_tag).toContainEqual(expect.objectContaining({ entity_key, tag: "srd.player_character" }));
      expect(negative.object_state).toContainEqual(expect.objectContaining({ entity_key, state_id: write.resource, value_int: 0 }));
      expect(negative.actor_capabilities).toContainEqual(expect.objectContaining({ actor_entity_key: entity_key, capability_id: action.required_capability }));
    }
  });

  // The installed offline API evaluates expressions, not world operations.
  // These require a real dispatcher and datastore; no local substitute is used.
  it.todo("discovers the self target from a player seat through world views");
  it.todo("commits the first meal from 0 to 1 and refuses a fresh repeat with stored energy unchanged");
  it.todo("denies another capable actor targeting the hungry cell and leaves both stored reserves at zero");
});

it("keeps the optional public reader separate from the playable applyset", () => {
  const text = readFileSync(new URL("../../fixtures/visitor.toml", import.meta.url), "utf8");
  const visitor = parse(text);
  expect(diagnostics(text)).toEqual([expect.objectContaining({
    code: "MF-VAL-379", path: "role_definitions", severity: "warning",
  })]);
  expect(visitor.applyset).not.toBe(manifest.applyset);
  expect(Object.keys(visitor).sort()).toEqual([
    "applyset", "area_shape_definitions", "bundles", "role_definitions", "schema_version",
  ]);
  expect(visitor.bundles).toHaveLength(1);
  expect(visitor.bundles[0].bundle_id).toBe("first_cell_observation");
  expect(visitor.role_definitions).toEqual([expect.objectContaining({
    role_id: "first_cell_observation/visitor",
    bundle_id: visitor.bundles[0].bundle_id,
    capability_ids: [],
  })]);
});
