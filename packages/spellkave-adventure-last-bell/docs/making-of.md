---
title: "Making The Last Bell"
summary: "Repository information about Making The Last Bell."
kind: "record"
audience: [maintainer]
quality: "unverified"
tags: [documentation]
---

# Making The Last Bell

## Start with nothing

Genesis was a manual author-and-player experiment on 2026-12-09, tracked by
[sk-jay0.7.405.80](vega-bead:sk-jay0.7.405.80). A driver managed the world,
provisioning and feedback. A god agent authored an original small world, and a
separate player agent explored only what its own observations disclosed.
The [briefs](../briefs/god.md) preserve those boundaries, including the
[player's instructions](../briefs/player.md) to wait for a real profile.

A separate smoke world checked publisher inspection, explicit foundational
bundle creation and second-bundle staging against existing vocabulary. It was
stopped before the distinct, empty adventure world was published. No core,
SRD, adventure or NPC fixture was seeded into the adventure world.

The god's only world-authoring interface was the installed `sk` AUTHOR surface,
with the public [author CLI guide][author] and [authoring tools guide][tools]
as references. It could discover schemas and help, query, define vocabulary,
stage rows, validate, inspect and flush. It could not patch the SDK/server,
use raw reducers or SQL, provision credentials, manage lifecycle, or contact
the player directly. Content repairs were made through the same author tools.

## Toolchain and versions

| Component | Recorded version |
| --- | --- |
| SDK | `8e8a6b75bc1b981661acdb71ff1717b26e5c44a3` |
| Server | `98812a9bb247047f4162ae73b731c53526a54a8f` |
| SDK bindings | `3.0.0` |
| World / control API epochs | `3` / `1` |
| SpacetimeDB CLI and standalone node | `2.16.3` |

The driver used frozen dependency installs, built and packed the SDK with its
own packer, and installed all 13 tarballs in a clean temporary runtime. The
world plugin supplied lifecycle commands. A run-specific Python wrapper
invoked the installed CLI, isolated each role's `SPELLKAVE_HOME` and XDG state,
selected the plugin/world roots, and recorded commands, exits and results.
Automatic CLI journals and the driver's command log captured the work.

The wrapper was orchestration, not a second authoring API. This public import
keeps the authored content and readable account rather than the temporary
runtime, credentials, all 212 command records or raw journals. The report's
checkpoint table retains the useful sequence without infrastructure noise.

## Build, seat, observe, revise

1. **Define the foundation.** `define_bundle` created `genesis` with
   `depends_on: []`. The god used `write_rows` and typed `define_*` tools to
   supply spatial vocabulary, capabilities, conditions and supporting rules.
   Empty-world authoring required actual live definitions; built-in offline
   validation vocabulary alone was insufficient.
2. **Author the marsh.** `author_place` created a five-node local graph and
   routes. After validation feedback, the author supplied the missing spatial
   definitions. `place_entity`/`place_actor` and supporting rows established
   the hearth, chime, bell and `genesis/hero`, initially at the landing.
3. **Create a real seat.** The driver first attempted `create-player` before
   the body existed: it refused with `body_not_found`. The god authored the
   actor/body and `srd.player_character` tag. A separate actor-name delta
   refreshed seat availability. Only then did the driver mint/bind a player
   profile. The player never received publisher authority. See the report's
   issue-level follow-ups for the historical seat finding.
4. **Stage and flush.** The god validated scratch TOML, used
   `apply_manifest_delta` to seal live changes, and saved the authored rows
   with a separate local `--target` flush. Inspection and the player's own
   observations checked behavior beyond successful staging.
5. **Make movement work.** The authored traversal outcome was corrected to
   use `movement_descriptor = "move"`; path niche coverage included an
   edge-scoped attachment. The final cold rail requires `genesis/warm_grip`,
   granted by the active warm condition. These final content choices preserve
   the warmth gate. The source retains the exact authored identifiers,
   including repeated `genesis/genesis/` capability prefixes.
6. **Let the player act.** The installed player host subscribed to its own
   profile. Scene, orientation, contexts and map observations supplied actual
   targets and exit handles. The player warmed their hands and learned the
   reed tone using `manipulate`, and traveled using `move`. Refusal receipts
   were recorded instead of treating process exit 0 as gameplay success.
7. **Respond to feedback.** The driver relayed that the route felt like a
   checklist. The god added an optional lantern at the causeway using an
   incremental content delta. It spent warmth, lit a public object state and
   granted `kept_a_light`. Existing entities and player state were not replayed.
   The player chose kindness, returned to the hearth and completed the bell.
8. **Save and stop.** The god saved the final design as initial-world TOML.
   The driver captured the final known map and stopped the player host and
   both worlds. No live service is needed to read this package.

## Re-run the adventure

Use a compatible installed SDK and a matching world service; the pins above
describe the historical environment. Access to that server build and its
world plugin is a prerequisite, not something distributed by sk-content.
Follow the SDK's public [configuration][configure], [seeding][seed],
[player persona][persona] and [play][play] guides. Those links are pinned to
the run's SDK revision. Later releases may change flags or behavior.

Start a **fresh empty world**, with an operator/publisher AUTHOR profile.
The historical lifecycle used `sk world start` and `sk world publish` through
the configured world plugin. Use `sk world --help` with your installed plugin
for its setup requirements. Do not load other bundles first. Keep player and
author configuration in separate homes as described in the briefs. Replace
the angle-bracket placeholders below with your own local configuration.

From the sk-content repository root, using the compatible CLI:

```sh
sk inspect packages/spellkave-adventure-last-bell/authored/manifest.toml --bundle
sk validate packages/spellkave-adventure-last-bell/authored/manifest.toml --bundle
sk --profile <AUTHOR_PROFILE> seed packages/spellkave-adventure-last-bell/authored
```

`seed` is the documented first-load route. This is a proposed fresh-world
re-run workflow: the historical experiment built and corrected the world
incrementally, and the complete final source has **not** been freshly seeded
as one unit. Inspect the seal result and check actual seat availability.
On the historical build, a follow-up actor-name delta was needed; use the
AUTHOR tools and [author guide][author] if that same issue occurs.

The driver/operator then creates a player for the authored body. Supply your
credential reference locally; never place its contents in logs or this repo:

```sh
sk config create-player <PLAYER_PROFILE> \
  --url <WORLD_URL> --db <WORLD_DB> --body genesis/hero \
  --operator-credential-file <OPERATOR_CREDENTIAL>
sk --profile <PLAYER_PROFILE> orient
sk --profile <PLAYER_PROFILE> scene
sk --profile <PLAYER_PROFILE> manipulation_context
sk --profile <PLAYER_PROFILE> map --graph genesis/marsh --slice metric --output-type ascii
```

Use fresh scene revisions and disclosed handles for each move, and fresh
context for each manipulation. Do not reuse the original run's numeric entity
IDs or receipt IDs. Representative command shapes are:

```sh
sk --profile <PLAYER_PROFILE> move --rev <SCENE_REV> --handle <EXIT_HANDLE> --wait-for-arrival-ms 10000
sk --profile <PLAYER_PROFILE> manipulate --target-ref <DISCLOSED_TARGET> --action-id genesis/warm_hands
sk --profile <PLAYER_PROFILE> self_summary
```

The route is landing → hearth → causeway → reeds → causeway. At the hearth
use `genesis/warm_hands`; at the reeds use `genesis/learn_tone`. Optionally use
`genesis/lend_warmth` at the lantern, return to the hearth for warmth, and
cross causeway → beacon. Use `genesis/wake_bell` there. Confirm accepted
receipts, own location and conditions, and public lantern state rather than
relying on success prose alone. Stop your player host and world through their
documented lifecycle commands when finished.

For a new author-and-player experiment, give the two agents the curated
briefs, provide an isolated logging wrapper or equivalent role isolation,
start empty, and keep feedback mediated by a driver. The final manifest
already includes the lantern; reproducing the *mid-run design change* requires
following the authoring process rather than loading this final source first.

## Validation boundaries

The final saved manifest puts the Keeper at the landing and lantern light at
0. It is not a runtime snapshot: the original ending conditions are not saved
onto the hero. Do not apply it over a played world to resume a game; authored
rows can reset placements and state. Replay over the played world was not tested.

The run validated the initial full tree after the lantern addition and
separately validated/live-sealed the final warm-grip correction. This import
preserves the source byte-for-byte. The repository's SDK 0.1.2 and validator
0.1.0 belong to an older API cut, so this example is deliberately outside
`scripts/validate-content.mjs`'s enumerated legacy roots. Repository checks
cover existing content and do not establish Genesis schema or live compatibility.
No live re-run was performed for this import.

Dialog, character creation, NPCs and combat were **not tested**. Neither were
speech, real sensing actions, inventory manipulation, reactions or turn-based
sessions/end-turn. The world offered no valid context for them. The successful
ending demonstrates this small exploration/manipulation adventure only; see
the [run report](run-report.md) for the observed evidence and player critique.

[author]: https://github.com/b4mad-technologies/sk-sdk/blob/8e8a6b75bc1b981661acdb71ff1717b26e5c44a3/docs/cli/author.md
[tools]: https://github.com/b4mad-technologies/sk-sdk/blob/8e8a6b75bc1b981661acdb71ff1717b26e5c44a3/docs/guides/build-tools/authoring-tools.md
[configure]: https://github.com/b4mad-technologies/sk-sdk/blob/8e8a6b75bc1b981661acdb71ff1717b26e5c44a3/docs/cli/configure.md
[seed]: https://github.com/b4mad-technologies/sk-sdk/blob/8e8a6b75bc1b981661acdb71ff1717b26e5c44a3/docs/cli/seed.md
[persona]: https://github.com/b4mad-technologies/sk-sdk/blob/8e8a6b75bc1b981661acdb71ff1717b26e5c44a3/docs/cli/create-persona.md
[play]: https://github.com/b4mad-technologies/sk-sdk/blob/8e8a6b75bc1b981661acdb71ff1717b26e5c44a3/docs/cli/play.md
