---
title: "ADR-0115: Adventure package cut — srd-cc is the ruleset compiler; each adventure is spellkave-adventure-<slug>"
summary: "Repository information about ADR-0115: Adventure package cut — srd-cc is the ruleset compiler; each adventure is spellkave-adventure-<slug>."
kind: "decision"
audience: [author, developer]
quality: "unverified"
tags: [documentation]
---

# ADR-0115: Adventure package cut — srd-cc is the ruleset compiler; each adventure is `spellkave-adventure-<slug>`

**Status:** Active
**Date:** 2026-08-31
**Author:** design lane `sk-jay0.7.16` (record); operator decision 2026-08-31 (cut + settled follow-ups)
**Work Item:** Beads `sk-jay0.7.16`
**Moved from:** sk-server ADR-0115 on 2026-11-29

> This file records *why* the cut is chosen; it does not describe the shipped
> tree and it does not move any file. After acceptance, migration proceeds by
> phased beads and PRs (D-5). Present-tense package docs (`packages/*/CLAUDE.md`
> and the world-content-package architecture) update in those phases, not here.

---

## Context

`packages/spellkave-srd-cc` was assembled as the CC-BY content package
(ADR-0088). Four products then grew inside one `src/`, so a reader, an
agent, and a deploy unit cannot tell where one product ends:

1. **SRD ruleset compiler (build time).** `src/sync-cache.ts` + `cache/`,
   `src/open5e/`, `src/markdown/`, `src/chapters/`, `src/pipeline.ts` →
   `fixtures/base` (and the compiler's own evidence: `fixtures/proofs`,
   `fixtures/spatial`, `fixtures/ui`, `fixtures/coverage.md`).
2. **Adventure authoring (build time).** `src/author/dm`,
   `src/author/elven-mini` → `fixtures/dm`, `fixtures/elven-mini`.
3. **Adventure runtime (against a live node).**
   `src/npcs/{elven-mini,role-driven}`,
   `src/dm/{creation,dialog,level-up,data,lib}`,
   `scripts/npc-host-elven-mini.ts`, plus the generic stage/orient/cast
   scripts under `scripts/`.
4. **Projections / edges.** `src/export/` (build-time nested JSON for
   spellkave.com; see `docs/compendium-export.md`), `src/ui/` (PLAYER-surface
   curation rendered into `fixtures/ui/`). The sibling Markdown projection
   (`src/reference/`) is retired (sk-jay0.3.5.13).

One adventure — elven-mini — is smeared across five places:

| Piece | Path |
|---|---|
| Build-time manifests | `packages/spellkave-srd-cc/src/author/elven-mini/` |
| Run-time brains, seats, cast | `packages/spellkave-srd-cc/src/npcs/elven-mini/` |
| Generated fixtures + story | `packages/spellkave-srd-cc/fixtures/elven-mini/` |
| Human docs | `packages/spellkave-srd-cc/docs/elven-mini-*.md` |
| Host entry | `packages/spellkave-srd-cc/scripts/npc-host-elven-mini.ts` |

The placement table in `packages/spellkave-srd-cc/CLAUDE.md` does not name
four of nine `src/` directories (`author/`, `npcs/`, `ui/`, `reference/`;
`dm/` only in passing inside the docs-gate sentence). That omission is
bead `sk-jay0.7.15.6` and is a *doc fix of this layout*, not this cut.

The operator decision (2026-08-31, `sk-jay0.7.16`) is to restructure by a
**package cut**, not an in-place `src/` reshuffle. The cut is the scaffold
every future adventure repository will copy.

Constraints that bind the cut:

- ADR-0025 D-1 and ADR-0072 D-1 are unchanged: the manifest remains the
  public authoring contract; `@spellkave/world-author` remains the single
  authoring engine. This ADR decides *where packages live*, not how rows
  are authored.
- ADR-0088 D-1's package-owned `fixtures/` rule still holds. The
  `world-fixtures/` mirror that ADR-0088 also required has since been
  retired (sk-mts); new packages will not revive it.
- ADR-0088 D-2 (extract-before-absorb) applies directly: extract
  adventure-generic runtime from srd-cc *before* (or as) slug packages
  form. What this pre-empts is srd-cc absorbing generic runtime (`dm/`,
  `role-driven/`) it should never have owned.
- Physical moves wait for honest-green `main` and for `sk-jay0.7.15.8`
  (table-aware SDK/session/NPC fan-out). That rebuild touches
  `packages/spellkave-sdk`, `packages/spellkave-session`,
  `packages/spellkave-npc`, the elven-mini host
  (`scripts/npc-host-elven-mini.ts:537`), and the live proof
  `src/test/live-preseeded/mechanics/npc-seat-event-wake.test.ts`. Moving
  those files first is merge pain, not progress.
- No file is moved by this ADR. After acceptance, migration is phased
  beads and PRs (D-5), each phase green.

## Decision

### D-1: `@spellkave/srd-cc` keeps only the SRD ruleset compiler

After the cut, `packages/spellkave-srd-cc` owns cache sync, open5e/markdown
readers, chapter generators, the pipeline, compiler evidence
(`fixtures/base`, `fixtures/proofs`, `fixtures/spatial`, `fixtures/ui`,
`fixtures/coverage.md`, `fixtures/manifest.toml`), the compendium export
(`src/export/` → uncommitted `dist/compendium/`, browsed at spellkave.com/srd),
UI-surface curation (`src/ui/`), spatial-map
proof authoring (`src/author/author-spatial-map-proofs.ts`), and the SRD
test corpus (offline clean-regen, srd-coverage, live mechanics that prove
the *ruleset*).

The sibling Markdown projection (`src/reference/`) is retired (sk-jay0.3.5.13);
human lookup is the export and [spellkave.com/srd](https://spellkave.com/srd).
`src/ui/` stays: it is editorial PLAYER-surface curation rendered into
`fixtures/ui/` by the pipeline — a compiler product, not an adventure.

It does not own an adventure's authoring, NPCs, host, story fixtures, or
adventure docs.

### D-2: Each adventure is `packages/spellkave-adventure-<slug>`

npm name `@spellkave/adventure-<slug>`. The first slug is `elven-mini`.
The directory *is* the future-repo scaffold. Every adventure package
carries:

```text
packages/spellkave-adventure-<slug>/
  package.json          # @spellkave/adventure-<slug>
  author/               # build time: generators → fixtures/
  npcs/                 # run time: one directory per NPC (brain.ts / seat.ts / index.ts)
                        # plus cast.toml + catalog.ts
  fixtures/             # generated, committed, inviolable (ADR-0088 D-1, no world-fixtures mirror)
  docs/                 # the browsable adventure
  tests/                # offline + live proofs that belong to this slug
  <host entry>          # thin bin; see D-4
```

The placement rule for an adventure package is one axis sentence: **build
time lives in `author/`; run time lives in `npcs/`; generated bytes live
in `fixtures/`.** Lane boundary equals that directory.

### D-3: Adventure-generic runtime is `@spellkave/adventure-runtime`

`packages/spellkave-adventure-runtime` (`@spellkave/adventure-runtime`)
owns code that would otherwise be duplicated by the second slug. It is
not folded into `@spellkave/npc` — stuffing adventure-generic code into a
package other consumers already depend on would dirty the DAG — and is
not named `@spellkave/adventure` (that prefix is reserved for slug
packages).

It owns:

- `dm/` machinery — creation, dialog, level-up, data, lib
- `role-driven/` — the generic role-playing brain (the *player* of
  `srd.creature.role.*`; the *generator* of those tags stays in srd-cc
  `src/chapters/monsters/creature-roles.ts`)
- generic host/stage/orient/cast helpers today under
  `packages/spellkave-srd-cc/scripts/`
  (`adventure-descriptor.ts`, `stage-adventure.ts`,
  `orient-adventure.ts`, `check-adventure-cast.ts`,
  `hosted-player-stage-output.ts`, `apply-test-gatekeeper.ts`)
- the DM *seed* (`src/author/dm` → `fixtures/dm`, plus
  `scripts/adventures/dm-creation-prequel.toml`) as an optional exported
  fixture dependency. This is shared seed substrate for the
  SRD-CC → DM → elven-mini chain (`just srd-cc-dm-arc-seed`), not a
  second story adventure. There is no `@spellkave/adventure-dm`. A
  future slug that needs Aldwin depends on it; one that does not, does
  not. Revisit only if a second playable DM-only product appears.

Adventures depend on this library. They do not vendor it. `@spellkave/npc`
remains a separate package; this library sits beside it, not inside it.

### D-4: The deploy unit is congruent with the directory

An adventure deploys as the contents of its package: fixture bundle +
manifest + NPC host + cast. A future adventure repository is this package
published as a repo — same layout, same scripts, workspace protocol
replaced by declared dependencies. This ADR does not extract any package
from the monorepo; it forbids a layout that cannot be extracted later.

The host is `startAdventureHost` in `@spellkave/adventure-runtime`. Each
slug package's `package.json` bin is a thin wrapper that passes this
package's `cast.toml` and catalog. `scripts/npc-host-elven-mini.ts` is
retired as a pattern in phase 3b. `just npc-host` grows an adventure
argument (default `elven-mini`) rather than remaining a hidden alias of
one script.

### D-5: Migration is phased beads and PRs; each phase is green; docs-of-current land first

After this ADR is accepted, migration proceeds directly via beads and PRs.
There is no intervening design-artifact phase.

| Phase | What | Gate |
|---|---|---|
| 0 | This ADR, Proposed. Zero file moves. | operator review |
| 1 | `sk-jay0.7.15.6` — placement table for the *current* layout | srd-cc CLAUDE.md only |
| 2 | Honest-green `main` **and** `sk-jay0.7.15.8` landed | live converse proof in 15.8's acceptance |
| 3a | Extract `@spellkave/adventure-runtime` (including the DM seed); update imports | `pnpm --filter` typecheck+test on the new package **and** srd-cc |
| 3b | Create `@spellkave/adventure-elven-mini` by mechanical move of the five-place smear + slug tests + `scripts/adventures/elven-mini.toml`; replace `npc-host-elven-mini.ts` with the D-4 thin bin | same, plus play-stage / npc-host recipes |
| 3c | Rewire every path-keyed gate listed under Consequences (Negative). One PR may combine 3b+3c if the gate set is green at the end; it may not leave a gate pointing at a path that no longer exists. | `just ci-pr-gates` + the live-node tier |
| 3d | Shrink srd-cc's placement table to D-1. Rewrite every doc that taught the five-place smear (sk-fr4). | srd-cc docs gate |

`sk-jay0.7.15.6` is deliberately *not* this cut. Teaching the current
layout cheaply unblocks readers while 15.8 and honest-green run.

### D-6: Identity expectations stay single-source in srd-cc, with no public export in v1

`packages/spellkave-srd-cc/src/test/shared/identity-expectations.ts`
remains the only source of SRD identity row counts and sets (srd-cc
CLAUDE.md: "Row counts and identity sets have ONE source"). Adventure
packages do not pin local literals and do not import a published
subpath. Tests that prove the *ruleset*'s identity stay in srd-cc; tests
that prove an adventure's cast, quests, maps, or story move with the
slug. If phase 3b discovers a slug test that cannot drop its identity
assertion, that phase may add `@spellkave/srd-cc/identity-expectations`
rather than copying the file — it does not copy the file.

### D-7: No new world tables

This cut is a package boundary. It does not add a SpacetimeDB table and
does not create an ADR-0002 observability triplet. CI observability stays
the existing gate scripts, rewired in 3c.

### D-8: New packages are STRICT from day one

`@spellkave/adventure-runtime` and `@spellkave/adventure-elven-mini` get
`pnpm --filter` test+typecheck in `scripts/ci/run-ci-js.sh` and STRICT
comment rows in `.github/workflows/js-packages.yml` in the same phase
they appear. They are not added to
`scripts/ci/check-js-workspace-coverage.sh`'s `excluded_workspaces`.
Live slug tests move in the same phase as the files, or
`check-live-tier-coverage.sh` goes red. Parametrize that script on a
package root (or a list) rather than cloning it.

### D-9: Demo-gate is not widened in this cut

`scripts/ci/check-demo-gate.sh` (and AGENTS.md) keep triggering only on
`server/src/**` and `client/src/**`. Adventure acceptance stays the story
job (`just srd-cc-adventure-record` / the `story` job), which moves with
the slug in 3b. A later ADR may add
`packages/spellkave-adventure-*/src/**` (excluding tests) if TS adventure
code becomes a product surface reviewers cannot read without a demo.

## Rationale

Three operator lenses, one cut.

**Human observer.** An adventure is one browsable unit. Opening
`packages/spellkave-adventure-elven-mini/` shows authoring, NPCs, fixtures,
docs, tests, and the host. Today's five-place smear makes "where is
elven-mini?" a search, not a directory.

**Agentic implementer.** Lane boundary equals directory. The srd-cc
placement table shrinks to the compiler (D-1). The adventure placement
table is the one-axis sentence in D-2. An agent assigned elven-mini cannot
"helpfully" edit `src/chapters/monsters/creature-roles.ts` because that
file is in a different package; the worked example that 15.6 will document
for the *current* tree (generator vs player of a creature role) becomes a
package boundary after the cut.

**Ship / deploy.**
`.github/workflows/manifests.yml` already treats
`fixtures/**` + `src/npcs/**` + `scripts/npc-host-*.ts` + `assets/**` as
one publish unit — and hardcodes those paths under srd-cc, next to the
compiler. After the cut the publish unit is the adventure package. A
future adventure repo is that package as a repo (D-4). In-place
`src/adventures/<slug>/` inside srd-cc cannot be that repo without a
second extraction.

**Why extract the generic runtime (D-3) instead of leaving it in srd-cc.**
Leaving `dm/` and `role-driven/` in the compiler would make every
adventure import the ruleset package for runtime machinery that is not a
rule. The second slug would either copy those trees or grow a hidden
dependency on srd-cc's `src/`. ADR-0088 D-2 exists to prevent exactly that
absorb-the-generic-sibling failure.

**Why wait for 15.8 (D-5).** The fan-out rebuild changes the wake contract
the elven-mini host comments on and the live test that will prove the
converse (zero `tool_call`s across N ticks). Moving the host and that test
into a new package in parallel with 15.8 doubles the merge surface for no
semantic gain.

**Why no intervening design-artifact phase (D-5).** The operator settled
the package cut, the runtime library, the DM seed, the host shape, and
the CI/docs-gate posture in this ADR. Further design writing before the
first green mechanical PR would re-litigate decisions already made.

## Consequences

### Positive

- One directory per adventure; one package per product in srd-cc.
- Future adventure repos copy a real scaffold rather than mining srd-cc.
- Agent lanes become package paths. Placement documentation collapses.
- Deploy (manifest bundle image, npc-host, seed chain) can key on the
  adventure package instead of a glob that also rebuilds the SRD compiler.

### Negative — concrete files and gates that 3c must rewire

`pnpm-workspace.yaml` already glob-includes `packages/*`, so a new
directory becomes a workspace member the moment it has a `package.json`.
That is the *start* of the cost, not the end:
`scripts/ci/check-js-workspace-coverage.sh` derives the universe from
`pnpm list` and **fails CI** until every new workspace with a `test`
script is a `pnpm --filter` in `scripts/ci/run-ci-js.sh` (D-8 forbids
parking them in `excluded_workspaces`). The comment table in
`.github/workflows/js-packages.yml` (srd-cc is STRICT) gains matching
STRICT rows in the same phase.

Path-keyed scripts and workflows that name
`packages/spellkave-srd-cc` today and will lie after 3b:

| Gate / recipe | What it keys on |
|---|---|
| `scripts/ci/srd-paths-changed.sh` | `packages/spellkave-srd-cc/` as a live-tier trigger prefix |
| `.github/workflows/srd-integration.yml` | `packages/spellkave-srd-cc/**` on push; seed recipes `just seed packages/spellkave-srd-cc/fixtures` and `…/elven-mini/adventure.manifest.toml`; story job `fixtures/elven-mini/story` |
| `scripts/ci/check-live-tier-coverage.sh` | `pkg_root=…/packages/spellkave-srd-cc`; live roots `src/test/live-preseeded` and `src/test/live-self-seeding`; story exemption `src/test/live-preseeded/player/adventure` |
| `.github/workflows/manifests.yml` | `packages/spellkave-srd-cc/fixtures/**`, `src/npcs/**`, `scripts/npc-host-*.ts`, `assets/**` |
| `scripts/ci/check-docs-srd-cc-gate.sh` | trigger `src/chapters/**` and `src/dm/**`; evidence `docs/**`; explicitly *not* `src/author/**`, `src/npcs/**`, `fixtures/**` |
| `scripts/ci/check-staged-generated-files.sh` | rows for `fixtures/{base,ui,proofs,elven-mini,dm,spatial,manifest.toml,README.md,coverage.md}` and `ledger/` |
| `scripts/ci/check-authored-fixture-drift.sh` | `pkg_dir=…/packages/spellkave-srd-cc`; `just srd-cc-author-*` recipe names |
| `packages/spellkave-gates/src/gates/player-tests-tool-only.ts` (`just check-player-tests-tool-only`) | hardcoded `packages/spellkave-srd-cc/src/test/live-{preseeded,self-seeding}/player` |
| `scripts/ci/check-decision-rule-ratchet.mjs` | `BRAIN_ROOTS = ["packages/spellkave-npc/src", "packages/spellkave-srd-cc/src"]` — brains moving to an adventure package fall out of the ratchet until this list grows |
| `scripts/ci/run-ci-js.sh` | `srd-cc — test`, `srd-cc — typecheck`, `srd-cc — adventure cast` (`pnpm --filter @spellkave/srd-cc run check:adventure-cast`) |
| `just/srd.just` | `npc-host` → `pnpm run npc-host:elven-mini`; `srd-cc-adventure-record`; `srd-cc-dm-arc-seed`; `srd-cc-live` seed path |
| `just/playtest.just` | `play-stage` / `play-orient` `cd packages/spellkave-srd-cc && pnpm run stage-adventure`; default diff against `fixtures/elven-mini/reference/renn.toml` |
| `just/authoring.just` | `srd-cc-author-elven-mini`, `srd-cc-author-dm`, `world-map-export` default `BUNDLE=packages/spellkave-srd-cc/fixtures/elven-mini` |
| `packages/spellkave-srd-cc/package.json` | scripts `author:dm`, `author:elven-mini`, `npc-host:elven-mini`, `stage-adventure`, `orient-adventure`, `check:adventure-cast`, `test:adventure` |
| `.github/workflows/images.yml` | existence check that `packages/spellkave-srd-cc` is present in the image context |

**Demo-gate (D-9).** A mechanical move under `packages/` does **not**
require a showboat artifact. Refactor-only PRs that somehow touch
server/client keep the `no-demo` label. Live story recording remains the
adventure acceptance proof and moves with the slug in 3b.

**Docs gate vs adventure docs.** Today's srd-cc docs gate is a mechanics-
generator forcing function (`src/chapters/**` or `src/dm/**` →
`packages/spellkave-srd-cc/docs/**`). After D-1, `src/dm/**` leaving srd-cc
removes that trigger. Adventure docs live in the slug package. This ADR
does not add a sibling adventure-docs gate in v1; sk-fr4 still applies to
every doc the move rewrites in 3d.

**Live-test tiers.** Elven-mini live files (player adventure story, q1
cellar-rats, dm-arc, npc-seat-event-wake, …) split along D-1/D-2: ruleset
proofs stay; slug proofs move. `check-live-tier-coverage.sh` must stop
assuming a single `pkg_root` (D-8).

### Known Gaps

- **G-1:** Extraction of an adventure package into its own git repository
  is a later operator decision. D-4 only forbids a layout that cannot
  extract.

## Alternatives Considered

### Alternative A: In-place `packages/spellkave-srd-cc/src/adventures/<slug>/`

Collocate `author/`, `npcs/`, and a pointer at `fixtures/<slug>/` under
one srd-cc subdirectory. Cheap mechanically; placement table gets a row;
the five-place smear becomes a two-place smear (src vs fixtures).

Rejected: it does not produce the repo scaffold. Deploy still keys on
srd-cc. A future adventure repository still requires the package cut this
ADR would have deferred. The operator's three lenses all fail the same
way — the unit a human browses, an agent is laned to, and a host deploys
is still a slice of the compiler package.

### Alternative B: Leave generic runtime in srd-cc; only move the slug

Move elven-mini's five places into `spellkave-adventure-elven-mini` but
keep `src/dm/` and `src/npcs/role-driven/` in srd-cc so the first move is
smaller.

Rejected: the second slug then imports the compiler for non-compiler
code, or copies it. ADR-0088 D-2 applies directly: srd-cc must not keep
generic runtime it should never have owned. D-3 exists so the first
slug is not a special case.

### Alternative C: One `@spellkave/adventures` package with internal slug dirs

A single workspace package containing `elven-mini/`, `phandelver/`, …

Rejected: lane boundary is no longer one package; deploy unit is a
multi-adventure bundle; a future single-adventure repo still needs a
second cut. Same shape as Alternative A at package granularity.

### Alternative D: Do nothing until a second adventure exists

Rejected by the operator. The scaffold has to exist before the second
adventure is authored, or the second adventure will be written into the
smear.

## References

- Beads `sk-jay0.7.16` — operator decision this ADR records
- Beads `sk-jay0.7.15.6` — doc fix of the *current* placement table (D-5 phase 1)
- Beads `sk-jay0.7.15.8` — table-aware fan-out rebuild that must land before moves (D-5 phase 2)
- [ADR-0025](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0025-manifest-as-authoring-surface.md) — manifest is the public authoring contract
- [ADR-0072](https://github.com/b4mad-technologies/sk-sdk/blob/main/adr/0072-one-authoring-engine-library-owns-composition.md) — one authoring engine
- [ADR-0088](https://github.com/b4arena/spellkave/blob/caabec3c9a6160c10a7f394be9159638fe951144/specifications/adr/0088-content-package-convention.md) — package-owned fixtures; extract-before-absorb
- [ADR-0125](https://github.com/b4mad-technologies/sk-sdk/blob/main/adr/0125-tool-package-graph-migration-contract.md) — package DAG; srd-cc's current dependency set
- [ADR-0002](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0002-agent-observability-contract.md) — cited only to decline a new triplet (D-7)
- `packages/spellkave-srd-cc/CLAUDE.md` — compiler placement table, identity-expectations rule, docs-gate sentence
- `packages/spellkave-adventure-elven-mini/npcs/README.md` — per-NPC directory convention (PR #2115 / sk-dms.3; moved in 3b)

## Postscript — 2026-09-01 — Cut landed (phases 3a–3c)

D-5 phases 3a (`@spellkave/adventure-runtime`, PR #2891), 3b (`@spellkave/adventure-elven-mini`, PR #2897), and 3c (CI/deploy rewire, PR #2901) are on `main`. This ADR is **Active**: the cut is in force in the tree. Present-tense placement lives in `packages/spellkave-srd-cc/CLAUDE.md` (D-1 compiler) and `packages/spellkave-adventure-elven-mini/CLAUDE.md` (D-2 slug). The Context smear table above is the pre-cut layout this decision retired; it is not the current tree. Operator saves remain at `packages/spellkave-srd-cc/saves/` (this ADR was silent; they are not adventure content).

## Postscript — 2026-10-08 — `BRAIN_ROOTS` quote in the D-5 rewire inventory

The Context/rewire inventory row for `scripts/ci/check-decision-rule-ratchet.mjs` above quotes the pre-cut two-root `BRAIN_ROOTS` list. That script was ported to `packages/spellkave-gates/src/gates/decision-rule-ratchet.ts`, whose `BRAIN_ROOTS` now also covers `packages/spellkave-npc-brains/src`, `packages/spellkave-adventure-runtime/src` and `packages/spellkave-adventure-elven-mini/npcs`, so brains that moved into the adventure packages stay under the ratchet. The decision itself is unchanged; the inventory row is the historical pre-cut state.

## Postscript — 2026-11-12 — D-4's deploy unit no longer includes an NPC host (bead sk-jay0.1.55.60.37)

D-4 above reads "fixture bundle + manifest + NPC host + cast", with the host
as `startAdventureHost` in `@spellkave/adventure-runtime`. For a hosted
deploy that is no longer the unit: [ADR-0167](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0167-npc-runtime-topology-and-scripted-npc-contract.md)
D-3 moved the NPC host to a platform-owned Rust image and an adventure
artifact carries `world/manifests` only (assets under `world/manifests/assets`), with no NPC code
([ADR-0128](https://github.com/b4mad-technologies/sk-server/blob/main/adr/0128-api-driven-release-and-runtime-adventure-split.md)
postscript of this date). ADR-0167's `Amends:` list does not name this ADR,
so the congruence rule is recorded here. D-4's rule that a package layout
must stay extractable stands; the TypeScript host and its package are to be deleted
by `sk-jay0.1.55.60.8`. This postscript does not supersede the ADR.
