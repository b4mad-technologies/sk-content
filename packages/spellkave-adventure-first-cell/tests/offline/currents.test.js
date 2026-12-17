import { readFileSync } from "node:fs";
import { parse, stringify } from "smol-toml";
import { evaluate_dsl_expression_json, validate_manifest_toml } from "@spellkave/validate-wasm";
import { expect, it } from "vitest";

const fixture = (name) => parse(readFileSync(new URL(`../../fixtures/${name}.toml`, import.meta.url), "utf8"));
const base = fixture("manifest");
const shallow = fixture("shaded-shallow");
const visitor = fixture("visitor");
const delta = fixture("currents");
const graph = "first_cell/pool_graph";
const pool = graph + "/pool";
const vent = graph + "/warm_vent";
const shade = graph + "/shaded_shallow";

it("adds only new rows, including a second capability on the same actor", () => {
  const keys = {
    place_nodes: ["node_id"],
    place_edges: ["edge_key"],
    capability_definitions: ["capability_id"],
    niche_definitions: ["niche_id"],
    spatial_niche_attachments: ["place_edge_id", "niche_id"],
    outcome_templates: ["outcome_template_id"],
    affordance_templates: ["template_id"],
    movement_defaults: ["bundle_id"],
    actor_capabilities: ["actor_entity_key", "capability_id"],
  };
  expect(Object.keys(delta).sort()).toEqual(["schema_version", ...Object.keys(keys)].sort());
  expect(delta.schema_version).toBe(base.schema_version);
  for (const [table, fields] of Object.entries(keys)) {
    const rows = [base, shallow, visitor, delta].flatMap((part) => part[table] ?? []);
    const ids = rows.map((row) => fields.map((field) => row[field]).join("|"));
    expect(new Set(ids).size, table).toBe(rows.length);
    expect(delta[table]).toHaveLength(table === "place_edges" ? 4 : 1);
    for (const row of delta[table]) expect(row.bundle_id).toBe("first_cell");
  }
});

const world = structuredClone(base);
for (const part of [shallow, delta]) {
  for (const [table, rows] of Object.entries(part)) {
    if (table !== "schema_version") (world[table] ??= []).push(...rows);
  }
}
const source = "#:schema https://spellkave.dev/schema/world-manifest-1.0.0.json\n" + stringify(world);

it("validates the accumulated adventure and maps both round trips with no shortcut", () => {
  expect(JSON.parse(validate_manifest_toml(source))).toEqual([]);
  expect(world.place_nodes.map(({ node_id, pos_x, pos_y }) => [node_id, pos_x, pos_y]))
    .toEqual([[pool, 0, 0], [shade, 1, 0], [vent, -1, 0]]);
  expect(world.place_edges.map(({ from_node_id, to_node_id }) => [from_node_id, to_node_id]))
    .toEqual(expect.arrayContaining([[pool, vent], [vent, pool], [pool, shade], [shade, pool]]));
  expect(world.place_edges.some((edge) => edge.from_node_id === vent && edge.to_node_id === shade)).toBe(false);
});

it("requires Swim and a current on the bundle's default move", () => {
  const [rule] = delta.affordance_templates;
  expect(delta.movement_defaults[0].affordance_template_id).toBe(rule.template_id);
  expect(delta.outcome_templates[0]).toMatchObject({
    outcome_template_id: rule.outcome_template_id, movement_descriptor: "move", outcome_bool: true,
  });
  expect(delta.actor_capabilities[0]).toMatchObject({
    actor_entity_key: base.actors[0].entity_key, capability_id: "first_cell/swim",
  });
  expect(rule.capability_id).toBe("first_cell/swim");
  expect(delta.niche_definitions[0]).toMatchObject({ niche_id: rule.niche_id, provider: "place" });
  expect(delta.spatial_niche_attachments[0]).toMatchObject({ place_edge_id: 0, niche_id: rule.niche_id });
  for (const [swim, current, allowed] of [[true, true, true], [false, true, false], [true, false, false]]) {
    const facts = {
      actor: { has_capability: { [rule.capability_id]: swim } },
      target: { has_niche: { [rule.niche_id]: current } },
    };
    const result = JSON.parse(evaluate_dsl_expression_json(rule.predicate_source, "predicate", JSON.stringify(facts), "[]", source));
    expect(result).toMatchObject({ ok: true, value: { type: "Bool", value: allowed } });
  }
});
