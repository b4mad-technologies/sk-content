---
title: "Tool-call measurements"
summary: "Repository information about Tool-call measurements."
kind: "record"
audience: [maintainer]
quality: "unverified"
tags: [documentation]
---

# Tool-call measurements

The run records **379 tool attempts** (154 author, 225 player),
with **378 completed tool results** and **1 interrupted delivery**. That
interrupted communication had a confirmed world effect but no returned tool result;
its missing result is excluded from result averages and totals.
There are **23 errors/refusals including that delivery interruption**. Accepted stochastic actions that resolved to
an authored loss are separate: **6 observed losses**. Such a loss is part of
the game, not a transport/tool failure.

Every estimate is `ceil(Unicode characters / 4)` over compact JSON. The result
columns measure the tool **content Pi sends to the model**, not the complete SDK
envelope with its duplicate machine-readable details. Estimated visible results
total **134,639 tokens**. These are size estimates, not provider tokenizer
counts, unique prompt tokens, billed tokens or a measured saving versus run 1.
The private measurement sink stores counts only; no arguments, results, errors,
call IDs or credentials are published here.

Pi rejected 1 calls before the original adapter's execute boundary. The complete counts were reconciled from the private Pi transcript;
the adapter now has an offline-tested observer for these pre-dispatch refusals.

Role | Tool | Calls | Avg input estimate | Avg result estimate | Max result estimate | Errors/refusals | Interrupted
--- | --- | ---: | ---: | ---: | ---: | ---: | ---:
god | spellkave_apply_manifest_delta | 15 | 698 | 82 | 205 | 4 | 0
god | spellkave_author_place | 4 | 260 | 245 | 537 | 2 | 0
god | spellkave_bind_edge_affordance | 1 | 80 | 27 | 27 | 0 | 0
god | spellkave_can_i | 2 | 30 | 13 | 13 | 2 | 0
god | spellkave_define_action_verb | 12 | 153 | 30 | 39 | 0 | 0
god | spellkave_define_bundle | 1 | 57 | 19 | 19 | 0 | 0
god | spellkave_define_capability | 4 | 33 | 22 | 31 | 0 | 0
god | spellkave_define_condition | 5 | 96 | 31 | 39 | 0 | 0
god | spellkave_define_consequence | 1 | 57 | 19 | 19 | 0 | 0
god | spellkave_define_entity_type | 1 | 70 | 31 | 31 | 0 | 0
god | spellkave_define_resource | 3 | 47 | 19 | 19 | 0 | 0
god | spellkave_define_session | 1 | 43 | 19 | 19 | 0 | 0
god | spellkave_define_trace_kind | 5 | 55 | 31 | 31 | 0 | 0
god | spellkave_describe | 2 | 10 | 830 | 830 | 0 | 0
god | spellkave_docs | 26 | 16 | 2675 | 24271 | 0 | 0
god | spellkave_eval | 1 | 42 | 78 | 78 | 1 | 0
god | spellkave_get | 1 | 12 | 143 | 143 | 0 | 0
god | spellkave_link_places | 6 | 34 | 24 | 27 | 0 | 0
god | spellkave_map_graph | 1 | 6 | 24 | 24 | 1 | 0
god | spellkave_note_doc_gap | 6 | 156 | 170 | 195 | 0 | 0
god | spellkave_place_actor | 1 | 103 | 19 | 19 | 0 | 0
god | spellkave_place_entity | 1 | 68 | 31 | 31 | 0 | 0
god | spellkave_query | 35 | 15 | 273 | 1091 | 6 | 0
god | spellkave_set_movement_default | 1 | 51 | 19 | 19 | 0 | 0
god | spellkave_write_rows | 18 | 108 | 26 | 39 | 0 | 0
player | spellkave_communicate | 2 | 50 | 169 | 169 | 1 | 1
player | spellkave_intervention_windows | 1 | 1 | 59 | 59 | 0 | 0
player | spellkave_manipulate | 38 | 20 | 178 | 227 | 4 | 0
player | spellkave_manipulation_context | 10 | 1 | 468 | 666 | 0 | 0
player | spellkave_map | 6 | 10 | 285 | 822 | 0 | 0
player | spellkave_move | 87 | 10 | 213 | 246 | 2 | 0
player | spellkave_orient | 2 | 1 | 1216 | 1509 | 0 | 0
player | spellkave_reaction_options | 1 | 1 | 67 | 67 | 0 | 0
player | spellkave_scene | 14 | 1 | 214 | 275 | 0 | 0
player | spellkave_scene_detail | 1 | 7 | 48 | 48 | 0 | 0
player | spellkave_self_states | 37 | 5 | 229 | 1270 | 0 | 0
player | spellkave_self_summary | 3 | 1 | 310 | 380 | 0 | 0
player | spellkave_sense_context | 5 | 1 | 21 | 21 | 0 | 0
player | spellkave_session_status | 1 | 4 | 55 | 55 | 0 | 0
player | spellkave_trace_detail | 8 | 8 | 96 | 116 | 0 | 0
player | spellkave_traces | 9 | 1 | 111 | 163 | 0 | 0


The initial 53 author tool declarations cost about47,508 estimated tokens before
any action. The biggest individual visible result was the unfiltered docs index:
24,271 estimated tokens. See the [retrospective](retro.md) for bounded prototypes
and proposed savings. Caching, model reasoning and repeated context are outside
this table; adding those together would not represent unique content.
