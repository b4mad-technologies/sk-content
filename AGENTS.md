---
title: "Working in Spellkave content"
summary: "Choose an owner for a change and check it before opening a pull request."
kind: record
audience: [agent, maintainer]
quality: unverified
tags: [repository, conventions]
---

# Working in Spellkave content

Start with the [bundle list](README.md) and [adventure package decision](adr/0115-adventure-package-cut.md).
Choose the owner before creating files.

- For one adventure, follow [package placement](packages/AGENTS.md). Even a
  single playable example owns its manifest, tests and guide together.
- For checks or commands shared by the repository, follow
  [tooling rules](scripts/AGENTS.md). Keep the repository root free of
  adventure fixtures and scenario tests.
- Keep this public tree free of private links, local paths and credentials.
  Preserve licences, notices and attribution when moving assets.

Use the Node version in `.node-version` and the pnpm version in `package.json`.
Run `pnpm install --frozen-lockfile`, the affected package tests, `pnpm test`,
`pnpm run typecheck` and `pnpm run build` from the root. Check the
[CI workflow](.github/workflows/ci.yml) for generator checks.

For Markdown changes, give each tracked page one group in
[docs-groups.json](docs-groups.json), include page metadata and update links.
Stage new files so the site can discover them. Run `pnpm docs:build` on the
committed revision so the site can check Git dates. Preserve published routes
when moving guides.
