---
title: "Making The Hollow of Feam with tool-only Pi agents"
summary: "Repository information about Making The Hollow of Feam with tool-only Pi agents."
kind: "record"
audience: [maintainer]
quality: "unverified"
tags: [documentation]
---

# Making The Hollow of Feam with tool-only Pi agents

The second Genesis experiment repeated the idea behind
[The Last Bell](../../spellkave-adventure-last-bell/README.md): give one agent
an empty world and let a separate player discover what it made. This time both
agents used `zai/glm-5.3` in Pi with Spellkave tools as their entire action
surface. Neither agent could run a shell or the `sk` CLI, read arbitrary files,
or contact the other. A driver relayed feedback and saved the authored source.

## Composition and authority

The adapter in [sk-sdk PR #148](https://github.com/b4mad-technologies/sk-sdk/pull/148)
reuses the host's canonical BoundTool roster, schemas, operation delivery and
per-invocation authority checks. It serializes calls on one held session and
narrows the menu to the selected author or player role. Its optional local
measurements contain sizes and failure flags, never arguments or results.

Empty-world definition authoring required a deliberately selected local
publisher mode, like the first experiment's publisher CLI. The ordinary caller
roster retains its scoped authority and does not become a publisher merely
because a persona is called an author. The player used that ordinary caller
path with a separate identity. This run therefore demonstrates **local
publisher authoring through tools**, not hosted scoped-author Genesis.

Built-in tools, unrelated extensions, MCP, skill discovery and project context
loading were disabled. The driver verified actual active rosters before agent
turns and rejected calls outside them. Initially the player had no seat and no
callable tools; driver provisioning refused before the authored body existed.
That is a provisioning observation, not a live session-admission proof.

The agents later became interactive at the owner's request. Owner turns took
precedence over the relay. The god was paused and subsequently resumed by owner
direction. The initial requested medium thinking normalized to high; the driver
later selected the god's supported low setting after extensive speculative
planning. The model remained unchanged; the player later used low thinking after a
connection handoff. This is a guided usability experiment,
not a controlled model or latency benchmark.

A driver connection handoff also occurred after a long reply wait. The world
effect was independently confirmed before reconnecting, and the player was told
not to replay it. A short host reply cap bounded the next call. The original
conversation log was retained; a mistaken conversation-file selection made the
player continuation an explicit handoff rather than full history resumption.
The author connection was separately refreshed after its local lease elapsed,
with scratch restored and the original conversation correctly resumed. These are
driver composition interventions, not evidence that a different world or player
identity was created.

## What the tools made easier

Structured arguments avoided shell quoting and global-option placement. The
player stayed on a persistent caller session with discoverable handles,
provenance and resource/condition observations. The driver saved workspace
versions without asking the god to manage files. Current movement guidance
already includes lessons from The Last Bell, so successful movement here cannot
be attributed solely to the transport change.

The first climax returned mostly a resource delta. The player's feedback led
to richer authored outcome descriptions, a repaired bell interaction and a
condition-dependent gallery action. The player then verified those changes
through ordinary discovery and actual receipts. The [run report](run-report.md)
distinguishes the historical sequence from the final source.

## Tool-polish priorities

These are proposals, not shipped improvements or measured savings against the
first run. Character-based estimates are explained in the
[token table](token-table.md).

1. **Progressive tool discovery.** The 53 author declarations initially cost an
   estimated 47,508 tokens. Four starter tools cost 3,711: about 43,797 fewer
   up-front tokens, with later groups paid for when loaded. Preserve canonical
   schemas and authorization.
2. **Compact, paged docs.** The unfiltered 120-document index returned 24,271
   estimated visible tokens. A 20-entry compact prototype is 603, about 23,668
   fewer on that initial response. Keep corpus metadata once; make search and
   outlines the default route to detail.
3. **Earlier validation and actionable refusals.** Errors should identify the
   relevant field and a bounded repair hint. The author needed several
   investigation/retry turns for failures that were not clear at staging time.
   Avoiding two observed amendment retransmissions would save at least 3,348
   input tokens, before reasoning and result costs. Private runtime follow-up
   is tracked separately below.
4. **Incremental staging and live definition read-back.** Preserve complete
   consequence sets and avoid replaying instance seeds. Expected saving:
   1,000–2,000 input/result tokens per amendment and fewer partial repairs.
5. **Branch-aware narration and compact action deltas.** Include admitted
   resource, condition and trace effects without extra polling. Expected saving:
   500–1,500 visible tokens per investigation loop.
6. **Bounded interactive-host waits and explicit recovery.** Configure short
   reply deadlines, adequate connection leases and ambiguous-after-dispatch
   handling. Expected saving: 500–1,500 recovery tokens and minutes of blocking;
   much of this is driver composition rather than a runtime defect.
7. **Static clue payloads and documented sensing vocabulary.** Standing clues
   appeared but carried empty payloads; a dynamic text trace worked. Dedicated
   sensing remains unverified. Expected saving: 1,000–3,000 bootstrap/probe tokens
   for a similar three-clue world.
8. **Capability-aware menus and clear inspection scope.** Omit unavailable
   rendering tools and distinguish unsupported queries from unknown kinds. Explain
   composed-map scope. Expected saving: 500–1,500 tokens and four to six calls.
9. **Explicit edge direction.** Graph authoring should label directed results
   with arrows and make reverse-edge intent clear. Six follow-up reverse-edge
   calls suggest 350–700 input/result tokens of avoidable work, plus planning.

These estimates overlap and must not be added together.

Private world-runtime findings are represented only by their tracking issue:
[sk-jay0.7.405.90](vega-bead:sk-jay0.7.405.90). No private implementation paths,
logs or diagnostics are published here. No new follow-up issues were filed by
this import; the owner retains triage.

## Versions and validation boundaries

The experiment used bindings 3.0.0, world/control API epochs 3/1 and standalone
2.16.3. The adapter draft's recorded head is `53e89fc`; the live agent sessions
loaded its earlier implementation, with a later offline-tested measurement fix
for Pi refusals before tool dispatch. Complete call counts were reconciled
against the private transcripts. The public import contains only curated
measurements and observations, not those transcripts.

The source was assembled from successful author scratch/delta commits and
validated with the run's matching SDK. It preserves initial actor seeds.
The repository's older validator intentionally covers its enumerated legacy
roots, not this newer-format example. A full fresh-world replay of the final
assembled manifest was not performed. Replaying over an existing game can reset
instance seeds. See [README](../README.md) for the licensing and scope of this
content-only directory.

## Comparison with The Last Bell

The first run used 212 recorded CLI commands and had seven accepted and seven
rejected moves, plus five accepted manipulation actions. It produced five
places. This run produced seven places and used typed tools instead of agent
shell commands. Final call/outcome totals are in the [run report](run-report.md)
and [token table](token-table.md).

The first run did not record comparable per-call token sizes. Different worlds,
uncontrolled model settings, updated guidance, owner interventions and the thinking-setting change
also prevent causal claims. The comparison is useful for finding friction:
structured arguments and stable handles helped, while missing entry affordances,
large discovery context and uncertain amendment workflows became more visible
without a shell fallback.
