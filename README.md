# Spellkave content

Executable fifth-edition SRD rules and example adventures for Spellkave's
manifest language 1.0.0. The authored material is licensed under CC BY 4.0.
See [LICENSE.md](LICENSE.md) and [NOTICE.md](NOTICE.md) for the code licence,
third-party credits and source changes.

| Bundle | Entry point | Dependencies |
| --- | --- | --- |
| [First Cell](packages/spellkave-adventure-first-cell/README.md) | `packages/spellkave-adventure-first-cell/fixtures/manifest.toml` | — |
| Shaded Shallow | `packages/spellkave-adventure-first-cell/fixtures/shaded-shallow.toml` | First Cell |
| [Currents](packages/spellkave-adventure-first-cell/README.md#currents) | `packages/spellkave-adventure-first-cell/fixtures/currents.toml` | First Cell, Shaded Shallow |
| [Food particles](packages/spellkave-adventure-first-cell/README.md#food-particles) | `packages/spellkave-adventure-first-cell/fixtures/particles.toml` | First Cell, Shaded Shallow, Currents |
| [Sensing](packages/spellkave-adventure-first-cell/README.md#sensing) | `packages/spellkave-adventure-first-cell/fixtures/sensing.toml` | First Cell through Food particles |
| [Violet fleck](packages/spellkave-adventure-first-cell/README.md#sensing) | `packages/spellkave-adventure-first-cell/fixtures/violet-fleck.toml` | First Cell through Sensing |
| [Harm and shelter](packages/spellkave-adventure-first-cell/README.md#harm-and-shelter) | `packages/spellkave-adventure-first-cell/fixtures/shelter.toml` | First Cell through Sensing |
| [Time](packages/spellkave-adventure-first-cell/README.md#time) | `packages/spellkave-adventure-first-cell/fixtures/time.toml` | First Cell through Harm and shelter |
| [A cell with its own will](packages/spellkave-adventure-first-cell/README.md#a-cell-with-its-own-will) | `packages/spellkave-adventure-first-cell/fixtures/will.toml` | First Cell through Time |
| [Not enough for everyone](packages/spellkave-adventure-first-cell/README.md#not-enough-for-everyone) | `packages/spellkave-adventure-first-cell/fixtures/scarcity.toml` | First Cell through A cell with its own will |
| SRD | `packages/spellkave-srd-cc/fixtures/manifest.toml` | — |
| Shared DM | `packages/spellkave-srd-cc/fixtures/dm/manifest.toml` | SRD |
| Kavemouth | `packages/spellkave-adventure-kavemouth/fixtures/adventure.manifest.toml` | SRD, Shared DM |
| Playtest Mini | `packages/spellkave-adventure-playtest-mini/fixtures/manifest.toml` | SRD |

[The Last Bell](packages/spellkave-adventure-last-bell/README.md) is a separate
Genesis example with its original authored world, run report, agent briefs and
making-of. It requires the newer SDK/world API documented there and is outside
this repository's pinned legacy validator scope.

[The Hollow of Feam](packages/spellkave-adventure-hollow-feam/README.md) is the
2026-12-10 tool-only Pi Genesis adventure, with a curated retrospective and
per-tool token measurements comparing it with The Last Bell. It has the same
newer-format validation boundary.

Use Node 24 and pnpm 11.13.1. The manifests and the asset paths can be checked
offline with the grimoire Wasm validator. The compendium build projects
committed TOML to JSON and puts the licence and credits beside the outputs.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run typecheck
pnpm run build
```

The package manifests pin the grimoire and SDK APIs. The SDK stack pins
`@spellkave/bindings@3.1.2` for its world API. Static validation requires
the content language only. Live compatibility and staging require a
matching world API release.

The package manifests name the SDK packages at 0.3.1, the
validator Wasm at 4.4.0 and authoring Wasm at 3.1.2. The SRD,
Adventure Runtime and Kavemouth packages link within this workspace.

## Authoring

The SRD cache contains pinned input hashes. Fixture generators and the
standalone compendium export consume committed inputs. Refreshing the
cache requires the two pinned upstream forks. The grimoire authoring
Wasm comes through the SDK authoring tools.

The SRD bundle declares its own world vocabulary (substrates, area
shapes, turn boundaries, `frontier.*` capabilities and roles); there is no
shared base bundle. The other bundles get it by depending on SRD.

Publish the raw bundles with this tree's notices or the built compendium
directories with their attached notices. The sprites are under `assets/srd-art`
and `assets/kavemouth-art`, the Kavemouth place maps under
`assets/kavemouth-maps`; Kavemouth exports a build-time catalogue as
`@spellkave/adventure-kavemouth/art`.
