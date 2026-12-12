---
title: "ADR-0096: Runtime-Rendered DM Content from a Typed Component Library"
summary: "Repository information about ADR-0096: Runtime-Rendered DM Content from a Typed Component Library."
kind: "decision"
audience: [author, developer]
quality: "unverified"
tags: [documentation]
---

# ADR-0096: Runtime-Rendered DM Content from a Typed Component Library

**Status:** Active
**Date:** 2026-08-08
**Author:** Marcel Hild
**GitHub Issue:** none (operator waiver; tracked as backlog declarations in `packages/spellkave-srd-cc/src/test/offline/backlog.test.ts`)
**Amends:** ADR-0094
**Moved from:** sk-server ADR-0096 on 2026-11-29

> **Amended by [ADR-0154](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0154-ownership-provenance-authority-foundation.md)** (Proposed, 2026-10-03). The DM program
> renders instance rows only, into its adventure's own bundle, never into the
> shared `dm` bundle. Definitions are authored and generated at build time. One
> named interim exemption remains: the runtime prompt offer. The decisions below
> are unchanged otherwise.

## Context

ADR-0094 D-1 requires every DM-applied patch to be a pre-authored, committed,
CI-validated TOML artifact the DM seat selects by id — "it never composes
manifest content at runtime." That rule was written for the Level-Up DM Arc's
first, minimal shape: one scripted NPC (Aldwin) applying exactly one
grant-delta (`fighter-level-2.manifest.toml`).

The next arc inverts the scale. The operator's target (design round
2026-08-08, this branch) is a DM NPC whose **seeded footprint is minimal** —
its entity, its actor row, its standing authority — while everything else the
DM contributes to the world arrives **at runtime**: level-up offers, dialogue
menus, wizard steps, capability grants, for the full 12-classes × 20-levels =
240-advancement space and, as the entry case, interactive character creation
of a level-1 Fighter (SRD "Character Creation" steps 1–5,
`packages/spellkave-srd-cc/cache/markdown/character-creation.md`). Pre-
authoring 240+ committed patch files is exactly the combinatorial-row-growth
smell the package's design maxims and the scaling recon
(`ledger/designs/level-up-scaling-recon.md`) already flagged; the operator's
ruling is that these building blocks shall **not** exist as seed-time
fixtures at all, but as a typed TypeScript **component library** inside the
DM program, rendered to manifest rows on demand — deliberately exercising and
grinding the `@spellkave/npc` seat library and the companion-agent
author/player tools.

Two facts make this smaller than D-1's prose suggests. First, runtime manifest
application was never the forbidden part: ADR-0025's postscripts sanctioned
mid-session applies by a `frontier.*`-holding DM-Actor long before ADR-0085
or ADR-0094. Second, the server validates **every** manifest apply at apply
time with the same MF-* diagnostic machinery that gates seeding — a runtime-
rendered delta cannot put rows into the world that a seeded bundle could not.
What D-1 actually bought was *pre-hoc artifact review* (canon review of a
file in CI). This ADR replaces that review point with two others: the
library's own API (what the code *can* express) and the recorded playthrough
(what the code *did* express, deterministically re-provable).

## Decision

### D-1: The DM program may render and apply manifest content at runtime, from a typed component library

ADR-0094 D-1's "never composes manifest content at runtime" clause is
**replaced** for content rendered by the DM program's component library. The
DM seat may compose manifest deltas at dispatch time — dialogue/wizard
actions, niches and spatial attachments, capability grants, its own marker
resources — provided every delta is produced by the library's typed
builders (the same `@spellkave/companion-agent` authoring verbs every
fixture already renders through; never hand-concatenated TOML strings).
Runtime-rendered rows land in the DM's **own bundle namespace** (the minimal
seeded DM bundle: entity + actor + authority, nothing else), so every
runtime row is attributable to its origin by bundle id alone. ADR-0094
D-1's canon principle survives in amended form: canon status tracks
**authorship and validation** — authorship now lives in the library code
(reviewed like all code), validation at apply time (D-2).

The library may bake TS-computed values into rendered rows as **late-bound
literals** (a level-1 Fighter's HP of `10 + Con modifier` computed in code,
a point-buy cost, a set-to-exact-value delta) — the runtime analogue of an
author baking a computed value at authoring time. This is the operator's
resolution (2026-08-08) of what would otherwise require `macro(...)` inside
consequence deltas (finding #81): the arithmetic lives in the library, the
world receives plain literals.

### D-2: The validation floor is server-side apply validation plus the recorded playthrough

Two gates replace the committed-artifact CI gate:

1. **Apply-time validation.** Every runtime-rendered delta passes the same
   server-side manifest validation (MF-* diagnostics) as a seeded bundle —
   this is existing behavior of `r_apply_manifest_delta`, now load-bearing
   and named as such. A delta the validator rejects is a seat error surfaced
   in the DM's own telemetry, never silently dropped.
2. **The playthrough is the true test.** Acceptance evidence for DM-rendered
   content is the recorded story chapter: seed=1, double-record,
   byte-identical (library rendering is deterministic TS — no wall clock, no
   unseeded RNG — so this gate remains satisfiable). Unit tests on the
   library are deliberately minimal (operator ruling); no static-analysis
   obligation is placed on the library. What must hold instead: every
   building block the library can emit is exercised by at least one recorded
   playthrough or live test before it is considered shipped.

### D-3: Hard SRD boundary — the library instantiates, it never authors rules

The library composes and wires only content **defined in the seeded SRD
bundle**: it grants existing capabilities, attaches existing niches,
authors dialogue/wizard actions whose consequences read and write existing
SRD resources through existing SRD macros. It **never** authors SRD-tier
definitions — no feats, weapons, backgrounds, species, spells, class
features, resources, or rule macros originate at runtime. A rule the SRD
bundle does not define is a gap in the SRD bundle (fix the generator), never
something the DM program papers over. Corollary placement rule (operator,
2026-08-08): advancement/choice **data** that fits the manifest cleanly —
"at Fighter level 2 you gain Action Surge", "at level N choose one of three
feats" — belongs in the SRD bundle (as attachment/table-shaped data the DM
reads, akin to `srd/xp_threshold`); logic that would need convoluted DSL to
express as world rows lives in the library instead. Simple ⇒ manifest,
complex ⇒ code. One boundary inside that rule is not negotiable:
eligibility and gating — whether an offer, menu option, or advancement is
currently legal — stays an authored DSL predicate evaluated server-side
(canon condition 5, `level-up-dm-arc-plan.md` §3.5); the library never
computes "is this allowed," only "what does this contain."

### D-4: One generic engine over advancement data; dialogue trees as readable external files

The 240-advancement space and the character-creation flow are **data
consumed by one generic library**, never per-class or per-level code
branches. Dialogue and decision trees are externalized into their own
easily-readable files with a dedicated tree DSL — the existing precedent is
`packages/spellkave-npc/src/social-policy.ts` (#1303): a Mistreevous
behavior tree, deterministic, spine-conformant (only ever selects
affordances the substrate offered). Mistreevous's MDSL is the default
candidate for the file format; inventing a new format requires showing MDSL
cannot express the need. Inline TS state machines (the current
`aldwin/brain.ts` five-latch shape) remain acceptable only for trivial,
few-beat NPCs.

### D-5: Apply-before-latch ordering for every grant-plus-mark sequence

Whenever the DM's flow pairs a manifest apply with a world-visible latch
(the `apply-training` shape: grant + exactly-once marker), the
**idempotent step runs first**: apply the delta (re-application is harmless
— MF-APPLY-012 digest dedup, ADR-0085 upsert semantics), then fire the
latch-carrying world action. A seat crash between the two steps thus leaves
the latch unset and the flow re-offerable; recovery is retry, not surgery.
The shipped Aldwin seat (`npcs/aldwin/seat.ts`) has this order inverted —
declared as a backlog item and reworked under this arc, not left as
precedent.

### D-6: The library API is the narrow waist for the LLM falsifier

BL-26's falsifier sharpens: a runtime-composing DM is a strictly more
powerful instrument than a patch-selecting one. Before any DM brain in this
package becomes LLM-driven, the canon round BL-26 already requires must
review the **library API surface** (what world-changes the code can be
talked into rendering), not merely the tool subset. Until then the brain
remains a deterministic program and the D5/T30 override stands unchanged.

### D-7: Parse-to-propose is allowed; parse-to-commit is not (operator, 2026-08-09)

The DM program MAY heuristically parse a player's free-text utterance
(deterministic parsing — regex/keyword extraction over the `speech_heard`
text the ADR-0093 postscript channel already delivers) **as input to a
proposal, never as a state-changing answer**: the parse's only outputs are
(a) the DM speaking its understanding back aloud (including computed costs)
and (b) rendering a **single adoption option** carrying the parsed values as
late-bound literals. State changes exclusively through the player firing
that server-gated menu affordance; a mis-parse is visible in the spoken
read-back and simply goes unconfirmed. This keeps free text as
*presentation context, never the state-changing outcome* (ADR-0021's
`ARBITRATE` boundary) and leaves ADR-0094 D-4's "never free-text parsing
[as the answer channel]" intact — the deliberate menu dispatch remains the
one and only commit path, and eligibility stays server-evaluated DSL (D-3).
The same proposal shape covers authored suggestions with no parsing at all
(e.g. "optimized for your class" rendering the SRD's standard-array-by-
class recommendation as a one-click adoption option). A parser that writes
world state directly, or a menu whose options are synthesized from parsed
text without the spoken read-back + explicit adoption dispatch, is
parse-to-COMMIT and stays forbidden short of a hard ADR-0094 D-4 amendment
with parser-rejection evidence.

## Rationale

D-1/D-2 relocate, rather than remove, the canon checkpoint. ADR-0094's own
rationale for its D-1 was that canon review "happens once, at authoring/CI
time, on the file" — but the file was always a *rendering artifact* of TS
code (`src/author/elven-mini/patches/fighter-level-2.ts`); the code was the
real authorship all along. Reviewing the library (code review, this repo's
normal gate) reviews the *generator of all possible deltas* instead of one
delta per file — strictly more leverage at 240-advancement scale, at the
cost of losing per-artifact byte review. The operator accepts that trade
explicitly; the playthrough gate (D-2.2) is the compensating evidence, in
line with this package's standing "live-proven or it didn't happen" culture.

D-3 is what keeps the trade honest: the frightening version of a runtime-
composing DM is one that invents rules. Confining the library to
instantiation of seeded SRD definitions means the *rule* surface stays
exactly as reviewable as before (the SRD bundle, cited from `cache/`,
CI-gated) — only the *wiring* surface moved into code.

D-4 exists because 240 advancements as code branches would be unreviewable
and unmaintainable — the same judgment the package's design maxims make
against fixture row grids, applied to the code side. The tree-file rule
reuses proven machinery (#1303) instead of growing a second, ad-hoc
dialogue engine inside brains.

D-5 adopts the devils-advocate blocker from this design round's adversarial
review verbatim: the non-atomic confirm-then-patch sequence is already
shipped and already wrong; ordering plus idempotence closes it without any
new substrate.

## Consequences

### Positive

- The DM's seeded footprint shrinks to entity + actor + authority; no
  per-choice fixture files, no seed-time wizard rows.
- One library serves all 12 classes × 20 levels; new advancement content is
  data, not new bundles.
- The npc/companion-agent tool surfaces get ground against a real,
  demanding consumer (operator's stated secondary goal).

### Negative

- Per-artifact byte review is gone: what the DM *would* apply in a given
  state is only visible by running the library (or reading its code). The
  playthrough gate covers exercised paths only — unexercised library paths
  ship unproven (accepted: minimal-unit-test ruling).
- S6/BL-29 (manifest-apply provenance, ADR-0094 D-5) becomes **more**
  load-bearing: with runtime-rendered applies, the apply log is the only
  record of what the DM actually did. The gap is unchanged but its cost
  grows with this ADR.

### Known Gaps

- **G-1 (resolved by D-1's late-bound-literal rule, operator 2026-08-08):**
  Finding #81 (`macro(...)` fails closed inside `ModifyResource`
  delta_sources) is **not** a prerequisite of this arc: derived stats and
  point-buy budget arithmetic are computed by the library and rendered as
  literals. Finding #81 itself stays open as a substrate finding for
  world-authored (seed-time) content that genuinely needs macro-valued
  deltas.
- **G-2:** With budget/derived-stat arithmetic in the library, the world
  itself no longer *enforces* those invariants (a stat sum exceeding rule
  bounds would not be rejected server-side). Deliberately accepted for now;
  a doctor-style or runtime invariant analysis ("certain stats must not
  exceed X in sum") is a declared, soft backlog item — not built in this
  arc.
- **G-3:** ADR-0094 D-4's wizard *shape* (draft → confirm → discard,
  entity-directed menu, never free-text parsing) is unchanged by this ADR —
  only the authorship *time* of the menu rows moves. A future need to relax
  D-4 itself is a separate amendment.

## Postscript (2026-08-18) — confirm-time author writes, not a kernel tag/name op

The Context sentence that names "interactive character creation of a
level-1 Fighter (SRD steps 1–5, class + point-buy)" is still the *menu*
scope this ADR authorized. It is no longer the whole finished-hero write.
Operator ruling 2026-08-18 (sk-0m4.39 / .40 / .41): there is **no** new
kernel `FrameWriteOp` for tags or names. Aldwin already holds
`frontier.apply_manifest` and already applies runtime deltas (level-up
grants). Creation completeness is that same path: when the engine observes
`dm/creation/confirm`, it applies an author delta that stamps the
candidate with the rows a pregen hero carries — `srd.class.<slug>`,
`srd.species.<slug>`, `srd.background.<slug>`, `faction:party`,
`member_of:elven_mini/party/heroes`, party-extent sight, and
candidate-scoped starting kit. The name uses D-7 parse-to-propose
(`name=<text>` → one adopt-name option → in-place `entities.name` /
`actors.name` upsert). Confirm is gated on class, species, background,
and name. Species and background are closed menus (9 + 4 options),
same shape as the 12-class menu — not free text.

## Postscript (2026-08-18) — picks are the acted menu item, not the utterance

D-7 still allows parse-to-propose on the two contracts (`key=value` scores,
`name=<text>`). It does not require the player to echo a menu action id as
the utterance. The PLAYER tool accepts any utterance on a communicate
handle; a natural player says "Elf." and "I choose Ranger as my class."
Menu observation keys on the acted action (the handle's own action id,
inscribed beside the draft-resource write). Utterance-echo remains a
compatible recorded-chapter shape, not the protocol.

## Postscript (2026-08-19) — generic choice slots, not one affordance per option

D-4's tree file is the readable conversation; D-7 is unchanged. Closed
lists no longer mint one communicate affordance per option. Every dialog
rebinds a fixed palette `dm/dialog/choice/1..N` plus `dm/dialog/say`
(N = 16). The slot index and the current step are world facts. A wizard
(creation, later level-up) uses slots to update drafts and Confirm to
commit. Simple talk (Mira first) treats a fired slot as that beat's
answer. Free-text pattern match of a label is not the commit path.
JS Mistreevous stays the tree format. See `packages/spellkave-srd-cc/docs/npc-dialog-choice-slots.md` (sk-0m4.52).

## Alternatives Considered

### Alternative A: Build-time rendering with committed artifacts (ADR-0094 D-1 as written)

The status quo: library code renders at build time to committed,
CI-validated TOML the seat applies by path. Canon-cleanest, and proven
(fighter-level-2). Rejected by the operator for this arc: at 240-advancement
scale the committed-artifact layer is pure ceremony (every artifact is a
deterministic function of reviewed code), and the arc's explicit purpose is
to exercise runtime authoring through the library.

### Alternative B: Static verification of the library instead of playthrough proof

Type-level or analysis-based guarantees that the library can only emit
valid, SRD-bounded deltas. Rejected (operator ruling): the recorded
playthrough is the package's true test; the apply-time validator already
provides the mechanical floor. Revisit only if playthrough coverage proves
insufficient in practice.

### Alternative C: The single-tool `apply_patch(patch_id)` DM surface

Already adjudicated as ADR-0094 Alternative C (operator override, falsifier
recorded); runtime rendering makes the single-tool shape strictly
impossible, which is why D-6 above re-anchors the falsifier on the library
API instead.

## References

- ADR-0094 — DM Seat as Authoring Principal; D-1 (replaced in part by this
  ADR's D-1/D-2), D-3 (payload boundary, unchanged), D-4 (wizard shape,
  unchanged — G-3), D-5 (provenance gap, cost grows here).
- ADR-0085 — Manifest-Delta Live Authoring (upsert semantics, digest dedup).
- ADR-0025 — Manifest as Authoring Surface; postscripts sanctioning
  mid-session applies by a `frontier.*`-holding DM-Actor.
- `packages/spellkave-srd-cc/cache/markdown/character-creation.md` — the SRD
  chapter grounding the creation flow (steps 1–5, point-cost table, level-1
  HP by class, Level Advancement).
- `packages/spellkave-srd-cc/ledger/designs/level-up-dm-arc-plan.md` — the
  prior arc's decisions (D9–D11) and canon conditions this ADR amends around.
- `packages/spellkave-srd-cc/ledger/designs/level-up-scaling-recon.md` — the
  240-advancement taxonomy and combinatorial-row-growth analysis.
- `packages/spellkave-npc/src/social-policy.ts` — the Mistreevous
  behavior-tree precedent (#1303) for D-4's tree files.
- `packages/spellkave-srd-cc/ledger/archive/findings-details.md` finding #81
  — the macro-in-delta gap (G-1).
- Design-round adversarial reviews, 2026-08-08 (canon-warden,
  devils-advocate) — recorded in the session; their surviving findings are
  D-5, G-1, G-2 and the sharpened D-6 falsifier.

## Postscript — 2026-10-03 — Instances only, into the adventure's bundle (ADR-0154)

[ADR-0154](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0154-ownership-provenance-authority-foundation.md) (Proposed) amends D-1. The DM program's library renders
instance rows into its adventure's own bundle, never into the shared `dm`
bundle. Instance rows are grants, late-bound literal state, and, as the one
named interim exemption, runtime prompt offers. Definitions (niches, verbs,
markers and niche attachments) are authored and generated at build time.
BL-46's goal stands: the DM *entity's* seeded footprint stays minimal.

D-2's validation floor, D-3's SRD boundary and D-4 to D-7 stand unchanged. The
end state, privileged acts instead of deltas, is bead `sk-jay0.3.24.92`.

## Postscript — 2026-10-04 — The library renders act plans; the 2026-08-18 ruling is reopened (ADR-0154, ADR-0155)

[ADR-0154](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0154-ownership-provenance-authority-foundation.md) D-1 and D-5
(Proposed) retire runtime manifest rendering of per-play instance state, and
[ADR-0155](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0155-scripted-dm-acts-vocabulary.md) (Proposed, bead
`sk-jay0.3.24.92`) gives the scripted Dungeon Master acts for it. When that
change lands, the library returns act plans that the host performs through the
Dungeon Master's presences; D-1's runtime manifest rendering ends for the
scripted DM, and build-time generation keeps the authoring engine.

ADR-0155 D-4 and D-5 add frame-write leaves for identity tags and text. That
reverses the operator ruling recorded in the postscript of 2026-08-18 ("no new
kernel `FrameWriteOp` for tags or names"), whose premise was the
`frontier.apply_manifest` path ADR-0154 retires. The reversal waits for the
operator's confirmation. D-2 to D-7 are unchanged: the Dungeon Master still
proposes a parsed value, the hero fires the adoption handle, and only then the
Dungeon Master writes the read-back value (D-7).

## Postscript — 2026-10-06 — Act plans and the approved tag/text reversal

The operator approved ADR-0155 D-4/D-5 on `sk-jay0.3.24.92`, resolving the
2026-10-04 confirmation boundary. Its implementation for review in PR #3998
replaced scripted-DM runtime manifest rendering with receipt-ordered act plans,
including declared identity membership and bounded writes to existing names
and Text homes. Build-time authoring retains its generator boundary. D-7's
read-back and player adoption precede the DM's name/text act; it does not grant
parse-to-commit authority. This additive correction retires the confirm-time
author-write workaround from 2026-08-18 without rewriting that historical
ruling or changing this ADR's status.

## Deterministic reaction artifact evidence (2026-10-10)

The recorded story projects absolute reaction clocks and visibly prefixed recording references at the host sink, retaining original parameters, responses and full revision inputs in the raw-oracle run upload. Production tools and dispatch retain their original revisions and deadlines. Exact byte comparison applies to the labeled artifact; semantic counterexamples and raw evidence preserve the runtime evidence contract. Missing witnesses or sink failures invalidate artifact acceptance after gameplay completes.
