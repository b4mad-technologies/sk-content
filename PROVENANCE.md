---
title: "Extraction provenance"
summary: "Repository information about Extraction provenance."
kind: "record"
audience: [maintainer]
quality: "unverified"
tags: [documentation]
---

# Extraction provenance

The initial content tree comes from Spellkave monorepo snapshot
`686a27e90a3330216ebc1a11d1a3b7b762bcbf11`. The source cache retains fork
pins and byte hashes. See [NOTICE.md](NOTICE.md).

This cut retains the committed example manifests, generators and SRD
source cache, and until 2026-11-26 the Elven Tower map backdrops. The
manifests were adapted to remove the supplemental flavor descriptions. It omits paid generation workdirs,
outdoor tiles, captured live stories, evidence products, screenshots and
the historical Playtest Mini authoring transcript. It also omits monorepo
CI routing, operations tests, design history and private NPC-host tooling.

## Art and offline tests (2026-11-26)

A second import came from monorepo `origin/main`
`e9e078d5bb8290c2d985c42bfa0dc8164df5542a`. These paths are byte-identical
to the first snapshot.

- **Sprites.** SRD `assets/srd-art/` (1,441 WebP with sidecars), SRD
  `art/` (art manifest, 12 badges), Kavemouth `assets/kavemouth-art/`
  (50 WebP) and `art/` (catalogue, art manifest). All were generated with
  PixelLab or composited from PixelLab output. The owner approved their
  publication under CC BY 4.0. Sidecar and attachment licence fields read
  `CC-BY-4.0`; the image bytes are unchanged. The generators re-attach the
  art, and the content check verifies each attachment's path, SHA-256 and
  licence.
- **Offline tests.** SRD `src/test/offline`, `src/test/shared`,
  `src/test/srd-coverage`, `src/docs` tests and Kavemouth `tests/offline`.
  Tests that need NPC-host, operations, live-test, server or pipeline
  fingerprint inputs stay in the monorepo. Six claims that read held or
  monorepo-only inputs are skipped with a reason.

### Flavor texts

SRD `authored/flavor/` (4,686 blurbs, prompt manifests and one reviewed
run) came over from the same commit after the owner approved it on
2026-11-26, following a spot check:

- **Script.** `pnpm run audit:flavor` (`scripts/audit-flavor.mjs`) flags
  12-word runs shared with the SRD cache or with another blurb, sentences
  repeated in five or more blurbs, non-SRD product identity names,
  refusals and generation artefacts, and very short blurbs. It found no
  product identity names and no refusals or artefacts. The 14 SRD overlaps
  are rule summaries of CC BY SRD text. The shared runs and repeated
  sentences are first-party rule templates (class level, multiattack,
  spell slot wording); among the descriptive blurbs only two items share
  a run (longsword and scimitar of sharpness).
- **Reading.** A seeded random sample of 150 blurbs, every blurb flagged
  for SRD overlap, product identity or length, and each distinct shared
  run and repeated sentence. No passage read like copied published
  non-SRD text. One blurb repeated its own phrase and was fixed
  (`gear/truth-serum.md`).
- **Models** (frontmatter `model`, else `author`): 4,019
  `openai/gpt-5.6-terra`; 459 `agent-session:task_ced7b6ae70b1` (rule and
  DM text; the monorepo commit names Codex gpt-6.1-sol, the file does not);
  159 grok-4.7 agent sessions; 21 Codex; 20 Claude; 8 bead-labelled
  agent sessions. All are marked `reviewed: true`.

The regenerated SRD fixtures equal the monorepo fixtures apart from the
licence strings and the fixed blurb.

### Elven Tower maps removed (2026-11-26)

The owner removed the 20 Elven Tower map JPEGs, their attribution file and
the backdrop map layers. The public site states CC BY-NC for its maps and
the CC BY posts could not be verified. The files remain in git history
(commit `28607e6` and earlier). A spot check found no adventure prose
copied from the Elven Tower pages (no shared 7-word run).

### Kavemouth (2026-11-26)

The example adventure was named Elven Mini until this change; this file
uses the new name throughout. The package, bundle id, applyset and docs
page are now `kavemouth`. Quests, cast, mechanics and place connections
are unchanged.

- **Plans.** The node positions and extents that had been measured on
  the removed map sheets are gone. Each place is drawn on its own 5 ft
  grid in `author/lib/layouts.ts`, from its room list and connections,
  and the positions come from those plans.
- **Names.** Names that repeated text on the removed maps were replaced:
  ten mill room names and ids, the shrine's approach and two chapels and
  the quest named after that shrine, the inn's name, the paths to the
  village and the crypt, and the place ids `cursed_crypt`,
  `river_crossing`, `forest_lodge`, `hobgoblin_camp` and the region node
  `crossroads` (now `bramble_crypt`, `stonebridge`, `hesper_lodge`,
  `war_camp`, `waymeet`). The swamp hag is now Ulda Reedwife. The other
  cast and quest names never appeared on the maps or on their public
  pages (19 of 20 pages checked for 28 names).
- **Sprites.** The 50 PixelLab sprites are unchanged; one file was
  renamed to `creature/ulda.webp`. Its sidecar keeps the prompt that was
  sent when it was generated.

- **Maps.** Each story place has a backdrop under
  `assets/kavemouth-maps/`. `scripts/build-map-inputs.ts` paints the
  place's plan as a picture (rooms, passages, simple material patterns)
  and writes the PixelLab request. The backdrop was generated with
  PixelLab (PixFlux, through `skgen image pixellab generate`) starting
  from that picture, so it keeps the plan's layout. The sidecar beside
  each backdrop records the tool, the full request and prompt, the plan
  it started from, the time and the image hash. No third-party image,
  map or layout was an input. The outdoor region has a backdrop of the
  same kind; the former outdoor tile archive has no replacement yet.

Still held: the former outdoor PMTiles (an image-model composite over
Elven Tower sheets, never published); map renders, live deltas and
story captures.

The four public bundle roots are checked with the grimoire Wasm validator.
The content files state their manifest schema version.

## The Last Bell (2026-12-09)

The Genesis run produced the original salt-marsh world in
`packages/spellkave-adventure-last-bell/authored/manifest.toml`. This import
preserves that final authored source byte-for-byte (SHA-256
`e9dde046e171ade2cac71b04f37b500989f1ef67948af040cd60248c177f11b2`). It is
initial world state, not the completed player's runtime state. No SRD/core,
adventure or NPC fixture was an input to the run.

The package's making-of and report curate the run's final report, author notes,
player log and recorded command outcomes. The two briefs adapt the original
agent instructions, replacing local paths, endpoints and agent identities
with placeholders. Raw command records and journals are omitted. Private
server findings appear only as bead IDs with neutral summaries.

The owner requested this public import under the repository's existing
first-party content grant. The package records its SDK, server and standalone
pins and explains why the older repository validator does not cover it.
## The Hollow of Feam (2026-12-10)

The second Genesis experiment used two `zai/glm-5.3` Pi agents whose only action
surface was the canonical Spellkave author/player tools. The resulting original
world is preserved in `packages/spellkave-adventure-hollow-feam/authored/manifest.toml`
(SHA-256 `33d263c2657c377306bafc4527c9dc2da7faf5d75ed293adbbc40e2589309822`). It retains authored initial placements/resources, not the
completed player's runtime state. No SRD/core, adventure or NPC fixture was an
input to the empty-world run.

The owner requested this public import under the existing first-party content
grant. Its briefs and retrospective curate the driver-mediated experiment and
owner interventions. The per-tool table contains sizes and failure counts only.
Raw transcripts, private machine/credential information and runtime diagnostics
are omitted; private findings appear only by tracking issue reference. The
retrospective records the newer SDK/world requirements and the repository's
older-validator coverage boundary. Fresh-world replay was not tested.
