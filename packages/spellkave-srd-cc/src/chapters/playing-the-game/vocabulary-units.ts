// The world vocabulary the srd bundle declares for itself: the server seeds none
// of it, and there is no shared base bundle to take it from.
//
// INTERIM ids. These keep their `core/` prefix because sk-sdk hardcodes them;
// rename them together with sk-sdk:
//   core/area/cube                            world-map export.ts, svg/{inventory,model,render-svg}.ts
//   core/area/sphere                          the same files, and world-manifest compose.ts
//   core/area/node_ball                       world-manifest compose.ts
// The pose component id `elevation` is hardcoded by author-tools as well.
import type { VerbCall } from "@spellkave/author-tools/node";

export const VOCABULARY_ROWS: ReadonlyArray<readonly [string, ReadonlyArray<Record<string, unknown>>]> = [
	[
		"anchor_kind_definitions",
		[
			{ kind_id: "place_node", resolution_shape: "PlaceNode", bundle_id: "srd", description: "Resolve a spawn location by its place node ID." },
		],
	],
	[
		"extent_kind_definitions",
		[
			{ kind_id: "place_graph", resolution_shape: "PlaceGraph", bundle_id: "srd", description: "Grants scoped to a place graph." },
			{ kind_id: "party", resolution_shape: "Party", bundle_id: "srd", description: "Grants scoped to a party." },
			{ kind_id: "bundle", resolution_shape: "Bundle", bundle_id: "srd", description: "Grants scoped to a content bundle." },
		],
	],
	[
		"coordinate_kind_definitions",
		[
			{
				"coordinate_kind_id": "srd/coord/h3",
				"bundle_id": "srd",
				"encoding": "H3Cell",
				"description": "H3 cell positions for outdoor places."
			},
			{
				"coordinate_kind_id": "srd/coord/graph",
				"bundle_id": "srd",
				"encoding": "GraphLocal",
				"description": "Positions inside one place graph."
			}
		]
	],
	[
		"substrate_definitions",
		[
			{
				"substrate_id": "outdoor",
				"bundle_id": "srd",
				"coordinate_kind_id": "srd/coord/h3",
				"description": "Open outdoor space."
			},
			{
				"substrate_id": "indoor",
				"bundle_id": "srd",
				"coordinate_kind_id": "srd/coord/graph",
				"description": "Indoor place-graph space."
			}
		]
	],
	[
		"pose_component_definitions",
		[
			{
				"component_id": "elevation",
				"bundle_id": "srd",
				"unit": "level_index",
				"description": "Elevation expressed as a level index"
			}
		]
	],
	[
		"area_shape_definitions",
		[
			{
				"bundle_id": "srd",
				"description": "Sphere/ellipsoid centred on origin. radius_m is the required fallback; optional per-axis radii override it.",
				"parameter_schema_json": "{\"radius_m\": \"f32\", \"radius_x_m\": \"f32?\", \"radius_y_m\": \"f32?\", \"radius_z_m\": \"f32?\"}",
				"shape_id": "core/area/sphere",
				"geometry": "Sphere"
			},
			{
				"bundle_id": "srd",
				"description": "Cube/cuboid AoE. extent_m is the required fallback half-extent; optional per-axis half-extents override it.",
				"parameter_schema_json": "{\"extent_m\": \"f32\", \"extent_x_m\": \"f32?\", \"extent_y_m\": \"f32?\", \"extent_z_m\": \"f32?\"}",
				"shape_id": "core/area/cube",
				"geometry": "Cube"
			},
			{
				"bundle_id": "srd",
				"description": "Topological AoE: centre node plus all nodes within ball_radius graph-edges. Works on non-metric graphs.",
				"parameter_schema_json": "{\"ball_radius\": \"u32\"}",
				"shape_id": "core/area/node_ball",
				"geometry": "NodeBall"
			},
			{
				"bundle_id": "srd",
				"description": "Conical AoE. half_angle_deg is half the opening angle; range_m is the depth.",
				"parameter_schema_json": "{\"half_angle_deg\": \"f32\", \"range_m\": \"f32\"}",
				"shape_id": "srd/area/cone",
				"geometry": "Cone"
			},
			{
				"bundle_id": "srd",
				"description": "Line AoE (a rectangle aligned along the casting direction).",
				"parameter_schema_json": "{\"length_m\": \"f32\", \"width_m\": \"f32\"}",
				"shape_id": "srd/area/line",
				"geometry": "Line"
			}
		]
	],
	[
		"distance_metric_definitions",
		[
			{
				"bundle_id": "srd",
				"description": "King-move distance: max(|dx|, |dy|) cells. Every straight or diagonal step is one cell (SRD 5.2 grid rule).",
				"metric_id": "srd/metric/chebyshev",
				"metric_shape": "Chebyshev"
			}
		]
	],
	[
		"capability_definitions",
		[
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.read_hidden",
				"default_visibility": "Public",
				"description": "Defines authority to read hidden world rows inside a realized binding extent.",
				"display_name": "Read Hidden"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.read_internal",
				"default_visibility": "Public",
				"description": "Defines authority to read internal world rows inside a realized binding extent.",
				"display_name": "Read Internal"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.spawn_entity_definition",
				"default_visibility": "Public",
				"description": "Authoring capability that allows a bound actor to spawn a fresh instance of an entity_definition at runtime.",
				"display_name": "Spawn Entity Definition"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.despawn",
				"default_visibility": "Public",
				"description": "Defines authority to remove an entity through an authored act inside a realized binding extent.",
				"display_name": "Despawn Entity"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.set_state",
				"default_visibility": "Public",
				"description": "Defines authority to change world state through an authored act inside a realized binding extent.",
				"display_name": "Set State"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.transfer",
				"default_visibility": "Public",
				"description": "Defines authority to transfer an entity through an authored act inside a realized binding extent.",
				"display_name": "Transfer Entity"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.afflict",
				"default_visibility": "Public",
				"description": "Defines authority to apply a condition through an authored act inside a realized binding extent.",
				"display_name": "Afflict Entity"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.inscribe",
				"default_visibility": "Public",
				"description": "Defines authority to inscribe a trace directly or through an authored act inside a realized binding extent.",
				"display_name": "Inscribe Trace"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.open_session",
				"default_visibility": "Public",
				"description": "Defines authority to open a session through an authored act inside a realized binding extent.",
				"display_name": "Open Session"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.impersonate",
				"default_visibility": "Public",
				"description": "Defines authority to steer another actor inside a realized binding extent.",
				"display_name": "Impersonate Actor"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.apply_manifest",
				"default_visibility": "Public",
				"description": "Authoring capability that allows a bound actor to apply manifest fragments after genesis.",
				"display_name": "Apply World Manifest"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.prune",
				"default_visibility": "Public",
				"description": "Defines authority to prune authored content inside a realized binding extent.",
				"display_name": "Prune Authored Content"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.drive",
				"default_visibility": "Public",
				"description": "Defines authority to assign durable Service drivers to unoffered NPC bodies inside a realized binding extent.",
				"display_name": "Assign NPC Driver"
			},
			{
				"actor_kind": "entity",
				"bundle_id": "srd",
				"capability_id": "frontier.pace_time",
				"default_visibility": "Public",
				"description": "Allows a bound embodied caller to pace the world clock regardless of grant extent.",
				"display_name": "Pace World Time"
			}
		]
	],
	[
		"role_definitions",
		[
			{
				"bundle_id": "srd",
				"capability_ids": [
					"frontier.read_hidden",
					"frontier.read_internal",
					"frontier.spawn_entity_definition",
					"frontier.despawn",
					"frontier.set_state",
					"frontier.transfer",
					"frontier.afflict",
					"frontier.inscribe",
					"frontier.open_session",
					"frontier.impersonate"
				],
				"description": "Runs a prepared region through scoped authored acts and reads its hidden and internal rows.",
				"display_name": "Dungeon Master",
				"role_id": "dm"
			},
			{
				"bundle_id": "srd",
				"capability_ids": [
					"frontier.read_hidden",
					"frontier.read_internal",
					"frontier.apply_manifest",
					"frontier.prune"
				],
				"description": "Authors system content inside a realized binding extent.",
				"display_name": "System Author",
				"role_id": "system-author"
			},
			{
				"bundle_id": "srd",
				"capability_ids": [
					"frontier.drive"
				],
				"description": "Assigns and releases durable Service drivers to unoffered NPC bodies within the host's realized binding extent.",
				"display_name": "NPC Host",
				"role_id": "npc-host"
			}
		]
	],
	[
		"niche_definitions",
		[
			{
				"bundle_id": "srd",
				"description": "An authored place where an actor may leave a generic mark.",
				"display_name": "Mark Surface",
				"niche_id": "srd/niche/mark_surface",
				"provider": "place",
				"predicate_source": ""
			}
		]
	]
];

/** The fields that identify a row of each vocabulary kind. */
/** The frontier.* capability ids the kernel checks by name. */
export const FRONTIER_CAPABILITY_IDS: readonly string[] = ["frontier.read_hidden","frontier.read_internal","frontier.spawn_entity_definition","frontier.despawn","frontier.set_state","frontier.transfer","frontier.afflict","frontier.inscribe","frontier.open_session","frontier.impersonate","frontier.apply_manifest","frontier.prune","frontier.drive","frontier.pace_time"];

export const VOCABULARY_KEYS: Readonly<Record<string, readonly string[]>> = {
	"extent_kind_definitions": ["kind_id"],
	"coordinate_kind_definitions": [
		"coordinate_kind_id"
	],
	"substrate_definitions": [
		"substrate_id"
	],
	"pose_component_definitions": [
		"component_id"
	],
	"area_shape_definitions": [
		"shape_id"
	],
	"distance_metric_definitions": [
		"metric_id"
	],
	"capability_definitions": [
		"capability_id"
	],
	"capability_definition_tag": [
		"capability_id",
		"tag"
	],
	"role_definitions": [
		"role_id"
	],
	"niche_definitions": [
		"niche_id"
	],
	"niche_definition_tag": [
		"niche_id",
		"tag"
	]
};

export function vocabularyCalls(): VerbCall[] {
	return VOCABULARY_ROWS.map(([kind, rows]) => ({
		toolName: "spellkave_write_rows",
		label: `vocabulary-${kind}`,
		params: { bundle: "srd", kind, rows: rows.map((row) => ({ ...row })) },
	}));
}
