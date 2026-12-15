---
title: "First Cell fixture"
summary: "Validate a standalone cell that feeds itself from ambient food."
kind: guide
audience: [author, developer]
quality: unverified
tags: [content, fixture, validation]
---

# First Cell

[The manifest](./fixtures/manifest.toml) defines one pool without exits and one
player-controlled cell. It owns its vocabulary and has no bundle dependencies.
Food is always available in the water; there is no separate food entity,
timer or reproduction rule. Energy is an integer from zero to one, explicitly
seeded at zero. The cell receives the `first_cell/feed` capability directly.
Player-seat assignment is a runtime operation and is not embedded in the fixture.

Feed Self uses an actor-provided niche and a self-only action. Both discovery
eligibility and action resolution require the feeding capability and energy
below one. The success consequence adds one energy to the acting cell.

Run the existing offline checks from the repository root:

```sh
pnpm run validate
pnpm --filter @spellkave/adventure-first-cell test
```

The validator checks this manifest on its own. The tests check local vocabulary
references and discovery wiring, execute the authored predicates and delta with
`@spellkave/validate-wasm`, and validate the isolated
[other-actor overlay](./tests/offline/other-actor.toml). The overlay adds another hungry cell
with the same feeding capability; it is not part of the one-cell fixture.

| Input | Offline evidence | Required world behavior |
| --- | --- | --- |
| Hungry cell feeds itself | Eligibility and resolution predicates return true; delta evaluates to 1 | Store energy 0 → 1 |
| Fresh attempt at energy 1 | Both predicates return false | Refuse the meal and retain energy 1 |
| Hungry actor lacks the capability | Both predicates return false | Refuse the meal |
| Another capable actor targets the hungry cell | Self-only action wiring; validated two-actor setup | Refuse and retain both reserves at 0 |

The pinned offline tools expose expression evaluation, not world discovery,
action dispatch or a datastore. Three tests remain marked TODO for player-seat
discovery, the stored feeding sequence and cross-actor denial. Passing expression
checks do not prove these world assertions. A full reserve must cause refusal;
a successful second action with a clamped value is insufficient. Verify stored
state after each action and use fresh context for the repeat. Run the cross-actor
case separately with both cells hungry so fullness cannot mask a targeting error.
