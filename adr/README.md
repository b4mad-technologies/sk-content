# Decision records

Architecture decisions about the subject of this repository. Source
comments cite them as `ADR-nnnn`.

The records were written in the Spellkave monorepo and kept in sk-server
after the repository split. They moved here on 2026-11-29, because each
decision belongs to the repository whose code it governs. A record keeps
its number and its file name. The numbers are shared by all Spellkave
repositories, so a number missing from this list is a record of another
repository; most are in sk-server, which is private.

A record states why a decision was made and what was true on its date. It
is not updated when the code changes. Paths in a record name the monorepo
layout of its date. A link to sk-server or to the frozen monorepo needs
access to that repository.

| ADR | Title | Status |
| --- | --- | --- |
| [0096](0096-runtime-rendered-dm-content.md) | Runtime-Rendered DM Content from a Typed Component Library | Active |
| [0115](0115-adventure-package-cut.md) | Adventure package cut — srd-cc is the ruleset compiler; each adventure is `spellkave-adventure-<slug>` | Active |

## Private repository links

The moved records retain links to the private repositories
`b4mad-technologies/sk-server`, `b4mad-technologies/sk-meta`,
`b4mad-technologies/sk-npc-host`, `b4mad-technologies/sk-operations`, and the
old monorepo `b4arena/spellkave`. These targets are not reachable by outside
readers; GitHub returns 404 without repository access. The links are kept as
part of the historical record.
