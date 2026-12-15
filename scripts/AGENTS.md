---
title: "Shared content tooling"
summary: "How repository checks discover packages and where their tests belong."
kind: record
audience: [agent, maintainer]
quality: unverified
tags: [tooling, validation]
---

# Shared content tooling

Keep repository commands here and their reusable helpers in `scripts/lib/`.
A test belongs beside a helper when it checks the helper across bundles.
A test that names a particular adventure's actors, actions or expected state
belongs in that [adventure's package](../packages/AGENTS.md).

In [validate-content.mjs](validate-content.mjs), register a playable manifest
under `packages/` with its dependencies in load order. Standalone bundles have
an empty dependency list. Keep the validator generic. Run `pnpm run validate`
and check that the new bundle appears in the output.

Keep the docs inventory reproducible. Run `node scripts/docs-content` when
the indexed sources change and `pnpm docs:build` to check the result.
