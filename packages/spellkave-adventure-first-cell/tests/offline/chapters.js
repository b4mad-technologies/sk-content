import { readFileSync } from "node:fs";
import { parse, stringify } from "smol-toml";
import { expect } from "vitest";

const fixture = (name) => parse(readFileSync(new URL(`../../fixtures/${name}.toml`, import.meta.url), "utf8"));
export const base = fixture("manifest");
const shallow = fixture("shaded-shallow");
const visitor = fixture("visitor");
const chapters = ["currents", "particles", "sensing", "violet-fleck", "shelter", "time", "will", "scarcity"];

// Include only the chapters up to the one under test. The optional visitor
// bundle participates in identity checks but has no gameplay dependencies.
export function chapter(name) {
  const prior = [base, shallow, ...chapters.slice(0, chapters.indexOf(name)).map(fixture)];
  const delta = fixture(name);
  const world = structuredClone(base);
  for (const part of [...prior.slice(1), delta]) {
    for (const [table, rows] of Object.entries(part)) {
      if (table !== "schema_version") (world[table] ??= []).push(...rows);
    }
  }
  const source = "#:schema https://spellkave.dev/schema/world-manifest-1.0.0.json\n" + stringify(world);
  return { delta, world, source, checkAdditions: () => checkAdditions([...prior, visitor], delta) };
}
function checkAdditions(prior, delta) {
  const keys = {
    place_nodes: ["node_id"],
    place_edges: ["edge_key"],
    capability_definitions: ["capability_id"],
    niche_definitions: ["niche_id"],
    trace_kind_definitions: ["kind_id"],
    spatial_niche_attachments: ["niche_id"],
    outcome_templates: ["outcome_template_id"],
    affordance_templates: ["template_id"],
    movement_defaults: ["bundle_id"],
    actor_capabilities: ["actor_entity_key", "capability_id"],
    entity_resource_bound: ["entity_key", "resource_definition_id"],
    roll_tables: ["roll_table_id"],
    roll_table_entries: ["roll_table_entry_id"],
    entity_definitions: ["entity_def_id"],
    entities: ["entity_key"],
    actors: ["entity_key"],
    actor_spatial_locations: ["entity_key"],
    entity_tag: ["entity_key", "tag"],
    action_definitions: ["action_id"],
    effect_definitions: ["effect_def_id"],
    consequence_templates: ["template_id"],
    consequence_frame_writes: ["template_id", "ordinal"],
    stacking_discipline_definitions: ["discipline_id"],
    condition_remove_policy_definitions: ["policy_id"],
    condition_definitions: ["condition_definition_id"],
    resource_definitions: ["resource_definition_id"],
    object_state_definitions: ["state_id"],
    object_state: ["entity_key", "state_id", "source_template_id"],
    modifier_target_definitions: ["target_id"],
    modifier_templates: ["modifier_template_id"],
    outcome_graphs: ["outcome_graph_id"],
    outcome_graph_nodes: ["outcome_graph_node_id"],
    outcome_graph_edges: ["outcome_graph_edge_id"],
    spatial_state_definitions: ["state_id"],
    spatial_environment_state: ["place_node_id", "state_id"],
    area_shape_definitions: ["shape_id"],
    autonomy_jobs: ["job_id"],
  };
  expect(delta.schema_version).toBe(base.schema_version);
  for (const [table, additions] of Object.entries(delta)) {
    if (table === "schema_version") continue;
    const fields = keys[table];
    expect(fields, table).toBeDefined();
    const rows = [...prior.flatMap((part) => part[table] ?? []), ...additions];
    const ids = rows.map((row) => table === "spatial_niche_attachments"
      ? JSON.stringify([row.place_node_id, row.place_edge_id, row.niche_id])
      : JSON.stringify(fields.map((field) => row[field])));
    expect(new Set(ids).size, table).toBe(rows.length);
    for (const row of additions) {
      for (const field of fields) expect(row[field], field).toBeDefined();
      if ("bundle_id" in row) expect(row.bundle_id).toBe("first_cell");
    }
  }
}
