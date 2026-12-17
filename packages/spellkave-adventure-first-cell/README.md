---
title: "First Cell fixture"
summary: "Validate a standalone cell and check the prerequisites for its player seat."
kind: guide
audience: [author, developer, player]
quality: unverified
tags: [content, fixture, validation]
---

# First Cell

[The manifest](./fixtures/manifest.toml) defines one pool without exits and one
cell offered as a player seat. It defines its feeding vocabulary and has no
bundle dependencies.
Food is always available in the water; there is no separate food entity,
timer or reproduction rule. Energy is an integer from zero to one, explicitly
seeded at zero. The cell receives the `first_cell/feed` capability directly.
Player-seat assignment is a runtime operation and is not embedded in the fixture.
The body carries `srd.player_character`, the exact tag required by the runtime
seat catalog and claim admission. `kind = "player"` alone does not offer a seat.
The bundle declares only that compatibility tag prefix; it does not load SRD
content or obtain capabilities from SRD. The test-only second cell carries the
same marker so it can also be offered in the isolated negative setup.

Feed Self uses an actor-provided niche and a self-only action. Both discovery
eligibility and action resolution require the feeding capability and energy
below one. The success consequence adds one energy to the acting cell.

After the base manifest, [Shaded Shallow](./fixtures/shaded-shallow.toml) adds
one place beside the Pool. [Currents](#currents) opens the way there.

Run the existing offline checks from the repository root:

```sh
pnpm run validate
pnpm --filter @spellkave/adventure-first-cell test
```

With released `sk` CLI 0.7.1 and bindings 4.3.0, these read-only commands
also work offline from the repository root:

```sh
sk --version
sk --format json validate packages/spellkave-adventure-first-cell/fixtures/manifest.toml --bundle
sk --format json inspect packages/spellkave-adventure-first-cell/fixtures/manifest.toml --bundle
sk --format json --target packages/spellkave-adventure-first-cell/fixtures explore summary --tag srd.player_character --source local
```

Require zero validation diagnostics, one entity, one actor, one entity-tag row,
and an instance tag count of one. This proves an authored offer, not a stored
body or an available live seat. The fixture has no identity bindings, role
bindings or tag-based capability grants.

The validator checks this manifest on its own. The tests check local vocabulary
references, the seat marker and discovery wiring, execute the authored predicates
and delta with `@spellkave/validate-wasm`, and validate the isolated
[other-actor overlay](./tests/offline/other-actor.toml). The overlay adds another hungry cell
with the same feeding capability; it is not part of the one-cell fixture.

The repository and this package pin the released `@spellkave/validate-wasm@4.4.0`,
which includes the outcome-expression validation fix.
The offline regression requires a bare `true` outcome source to fail with fatal
`MF-VAL-204` and the authored `1 == 1` comparison to validate without diagnostics.
The previous 3.1.2 validator accepted the bare literal. This checks released
Wasm validation; it does not apply the manifest or execute a world action.

## Initial position

The cell declares both `entities.place_node_id` and an
`actor_spatial_locations` row at `first_cell/pool_graph/pool`. The first is
the entity's authored placement; the second supplies the actor's initial
spatial position used by scene readers. The isolated second cell declares
both too. Released CLI 0.7.1 documents this pair in `sk place --help`:
`--as actor` writes the entity, actor and spatial-location rows to scratch.
The fixture includes those rows directly and needs no separate placement call.

The runtime's manifest application
resolves each spatial row's authored entity key, checks the node and stores
the position. An inspected native scene regression
shows why the distinction matters: an entity placement without a spatial
position leaves location views empty even after player binding. An existing
owner-only placement operation supplies the position as a positive control,
after which the bound player's location views contain the cell. The unbound
owner still has no player scene. Seat binding alone does not place the body.

The offline regression requires a spatial row matching each actor's entity
placement and validates both setups. It failed before the rows were added.
This verifies the authored input against the supported runtime path; it does
not execute the changed manifest in a world or prove a player's scene. Keep
the world discovery TODO until that separate evidence exists. For an already
populated world, have its owner review the stored position and supported
application path before making a change; these offline checks authorize no
reapply or relocation.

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

## Player seat prerequisite

Use a distinct signed-in player who is authorized to reach the intended world.
The owner applies the standalone bundle; the player needs control of the cell,
not an author role. Confirm the runtime body and its seat before attempting to
play. The seat's `actor_id` is the claim identifier; its `entity_id` is the body
identifier used by PLAYER tools. Do not substitute the authored key
`first_cell/cell` or assume that these numeric IDs are equal.

CLI 0.7.1 has no `sk` command to list or claim seats. `--actor` selects an
already controlled body; it does not claim a seat or grant rights. The released
guides `sk docs playable-seats` and `sk docs client/identity-and-seats --full`
describe the separate seat read and claim contract. A seat client must confirm
an embodied, unclaimed offer, claim its actor as `primary` using the player's
identity, and read back that player's binding and controlled location. A second
identity must be refused once the cell is held. Do not use author bindings or
an owner profile to stand in for the separate player. This missing `sk` step
prevents a complete CLI-only walkthrough here.

Once the player has that binding and a player connection profile, set
`PLAYER_PROFILE` to its name and `CELL_BODY_ID` to the confirmed runtime body ID.
These commands use flags checked against released help; their world results
remain unverified:

```sh
sk --format json --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" orient
sk --format json --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" self_states --kind state --state-prefix first_cell/energy
sk --format json --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulation_context --action-ids first_cell/feed
```

Require the pool, the cell, energy zero and the Feed Self syntax. Set
`SELF_TARGET_REF` to the observed typed self target, `entity:<body-id>`, with
the same body ID. Then attempt one meal and read the stored state:

```sh
sk --format json --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --target-ref "$SELF_TARGET_REF" --action-id first_cell/feed
sk --format json --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" self_states --kind state --state-prefix first_cell/energy
```

Require a successful world evaluation and energy one. Refresh
`manipulation_context`, repeat the same typed attempt and read `self_states`
again. Require a world refusal and energy still one, even if discovery no
longer presents the action. CLI exit 2 denotes a world rejection; exit 1 is a
usage or infrastructure error and cannot prove the rule. Keep the receipt and
evaluation evidence: an unchanged clamped reserve alone does not prove refusal.
No hosted claim, discovery, feeding result or independent reader pass is
established by these offline checks.

## Currents

Apply [Currents](./fixtures/currents.toml) once as a delta after the base and
Shaded Shallow. Send only the delta to a world that already has both.
It adds Swim to the existing Cell and leaves its seat, position and energy alone.

From the Pool, follow the bubbles west to the Warm Vent. Swim east back to
the Pool and east again to slip under the stone at Shaded Shallow. Return
west. Each leg has its own directed edge. There is no shortcut between
the vent and the shallow.

Use `sk scene` with the controlled body. Copy the chosen exit's own
`rev` and `handle` into `sk move --rev "$REV" --handle "$HANDLE"`.
Read the scene again after each move. A missing edge or a swimmer without
Swim must leave the body in place.

The movement default selects Swim for the bundle. The current attachment
uses edge ID zero, which marks **every edge in the world**, including future
ones. Only rules that ask for this niche use it. The offline checks validate
the combined inputs, compare row identities, check the routes and evaluate
the movement predicate with mocked capability and niche facts.

## Optional public observation

[The visitor manifest](./fixtures/visitor.toml) adds a dedicated role in
its own bundle and applyset. It contains no player seat, binding, actor
or gameplay capability. Apply it separately so adding the role to a populated
world does not require reapplying the cell or its initial energy.

A compatible world module and explicit operator configuration are also
required. The role alone publishes nothing. An operator can pair
`first_cell_observation/visitor` with its bundle `first_cell_observation`
and choose the public scope. Anyone can read an enabled view. The offline
test checks the manifest and role, without connecting to a hosted world.

Validation reports `MF-VAL-379` because adding a role requires appropriate
authoring authority even when its capability list is empty.
