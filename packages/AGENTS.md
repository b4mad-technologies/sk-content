---
title: "Adventure package layout"
summary: "Where to put an adventure, its inputs, its tests and its documentation."
kind: record
audience: [agent, maintainer]
quality: unverified
tags: [packages, adventures]
---

# Adventure package layout

Follow [ADR-0115, D-2](../adr/0115-adventure-package-cut.md). A new adventure
lives in `packages/spellkave-adventure-<slug>/`. Use a kebab-case slug for
the directory and the private workspace name `@spellkave/adventure-<slug>`.
Keep existing bundle IDs stable across file moves.

Use [First Cell](spellkave-adventure-first-cell/README.md) for a small example.
Add directories only when the adventure needs them.

| Material | Package location |
| --- | --- |
| Package identity, direct dependencies and scripts | `package.json` |
| Entry point, dependencies, commands and scope of evidence | `README.md` |
| Playable manifest and committed fragments | `fixtures/` |
| Offline checks and test-only inputs | `tests/offline/` |
| Generators and runtime characters | `author/` and `npcs/`, respectively |
| Longer guides and run reports | `docs/` |

Keep test overlays out of playable inputs. Resolve fixture paths relative to
the test file so the same test runs from the package and repository root.
For generated content, edit the generator or its sources and regenerate.
Keep generic runtime code in `spellkave-adventure-runtime` and SRD compilation
in `spellkave-srd-cc`.

Register compatible manifests in [shared validation](../scripts/validate-content.mjs)
and the [bundle list](../README.md). Document any validator version mismatch.
Update the workspace lockfile and check package discovery with
`pnpm --filter @spellkave/adventure-first-cell test` using the relevant slug.
