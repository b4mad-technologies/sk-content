---
title: "Build the documentation site"
summary: "Build and check the public documentation and its machine-readable content index."
kind: guide
audience: [developer, maintainer]
quality: unverified
tags: [documentation, build]
---

# Build the documentation site

Use Node 24.22.1 and pnpm 11.13.1. Install with `pnpm install --frozen-lockfile`,
then run `scripts/docs-site-build`. The static output is `.vitepress/dist`.
CI runs this command after the content checks. `pnpm docs:dev` starts a local viewer.

Every tracked Markdown file is a page, including content data, licenses and
source fixtures. The build copies pages into an ignored staging directory;
README files become directory indexes. Source files keep their repository paths
in `/raw/`, and `/corpus.json` records metadata, hashes and page routes.

`docs-groups.json` declares one path rule per page and metadata for files owned
by other readers, prompt briefs and frozen upstream text. File metadata takes
precedence, except that a flavor file's game-specific `kind` is separate from
its declared documentation kind `content`. Keep source metadata flat and omit
`updated`; the build derives that date from git history. CI fetches full history. A shallow build reports unknown update dates.
The committed undeclared ceiling is zero.

Add a rule when adding a page. Add metadata in the file, or declare it beside
the rules when another reader owns its format. The Content inventory is generated
from the source tree: rerun `scripts/docs-content` and commit the result after
adding, moving or removing data pages. The spatial proof generator emits metadata
for its rendered Markdown files. Content prose and frozen upstream sources are
served without modifying their raw bytes.

The Status page reports build details, releases, package versions, test-file
counts, page counts and checks. It says when a test count by tier is unavailable.
The shared theme currently renders Status as HTML only. Public documentation
contains no coordination database snapshot.

The Worker configuration is `wrangler.docs.jsonc`. It describes an assets-only
Worker and does not deploy anything. The owner connects Workers Builds later:

| Setting | Value |
| --- | --- |
| Repository root | `/` |
| Production branch | `main` |
| Build command | `pnpm install --frozen-lockfile && scripts/docs-site-build` |
| Output directory | `.vitepress/dist` |
| Wrangler config path | `wrangler.docs.jsonc` |
| Deploy command | `npx wrangler deploy --config wrangler.docs.jsonc` |
| Worker | `sk-content-docs` |
| Custom domain | `content.docs.spellkave.com` |

No CI job deploys the site. The owner manages the build connection and domain.
