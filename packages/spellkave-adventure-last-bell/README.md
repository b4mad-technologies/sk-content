# The Last Bell

An original five-place salt-marsh adventure, built from an empty world during
the Genesis experiment on 2026-12-09. Warm your hands at an ember hearth,
remember the reed chime, and cross the cold rail to wake a stranded beacon.
An optional lantern lets you spend your warmth to leave a light for someone
still at sea.

- [Adventure source](authored/manifest.toml): the final authored design in its
  **initial state**, with the Keeper at Wreck Landing and the lantern unlit.
- [Run report](docs/run-report.md): what the player actually did and observed.
- [Making-of and re-run instructions](docs/making-of.md): roles, tooling,
  versions, authoring steps, feedback and limits.
- [God brief](briefs/god.md) and [player brief](briefs/player.md): public
  adaptations of the original agent instructions.

The bundle is `genesis`, with no bundle dependencies. Its vocabulary and rules
were authored for this run; it does not load the SRD, core, Shared DM or NPC
fixtures. The `srd.player_character` tag is a seat convention, not an SRD
ruleset dependency.

This content-only directory follows the adventure-per-directory boundary in
[ADR-0115](../../adr/0115-adventure-package-cut.md). It needs no npm package,
generator, runtime host or dependency changes. `authored/` holds the editable
source rather than generated fixtures.

The source was produced with SDK revision `8e8a6b7`, bindings 3.0.0 and world
API epoch 3. This repository pins older SDK and validator packages for its
existing adventures. Its offline validator does **not** check this example;
do not infer newer-format compatibility from the repository check. See the
[making-of](docs/making-of.md) for the exact versions and validation limits.

The adventure and these documents are first-party content under the repository's
[CC BY 4.0 content grant](../../LICENSE.md). See [provenance](../../PROVENANCE.md#the-last-bell-2026-12-09).
