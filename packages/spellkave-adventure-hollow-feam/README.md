# The Hollow of Feam

An original coastal adventure authored from an empty world by a tool-only Pi
agent on 2026-12-10. Carry live embers from a wreck's ash, climb the Serpent
Stair, kindle the Hollow Light, and discover what answers the Tidal Bell
beneath the sea.

- [Authored starting world](authored/manifest.toml)
- [Run report](docs/run-report.md)
- [Making-of and retrospective](docs/retro.md)
- [Per-tool token table](docs/token-table.md)
- [Public god brief](briefs/god.md) and [player brief](briefs/player.md)

The `genesis` bundle has no bundle dependencies. Its vocabulary and mechanics
were authored during the experiment; no SRD, core, adventure or NPC fixture
was loaded. The playable-character tag is a seat convention, not a ruleset
dependency. The experiment used separate author and player identities.

This content-only directory follows [ADR-0115](../../adr/0115-adventure-package-cut.md).
It adds no npm workspace, generator, host, runtime dependency or release wiring.
The authored source preserves initial placements and resources, rather than the
completed player's runtime state. Reapplying it over a played world can reset
those seeds. A fresh-world replay of the final assembled source was not tested.

The run used world API epoch 3 and bindings 3.0.0. This repository's pinned older
SDK and validator check its enumerated legacy roots, **not this example**.
Green repository checks do not certify compatibility with the Genesis source.
See the [retrospective](docs/retro.md) for pins and scope.

This adventure and its documentation are first-party content under the
repository's [CC BY 4.0 content grant](../../LICENSE.md).
[Provenance](../../PROVENANCE.md#the-hollow-of-feam-2026-12-10) identifies the source.
