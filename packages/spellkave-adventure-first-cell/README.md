---
title: "First Cell fixture"
summary: "Rebuild First Life through chapter eight, check the fresh world and play the Cell."
kind: guide
audience: [author, developer, player]
quality: unverified
tags: [content, fixture, validation]
---

# First Cell

## Build chapters 1 to 8 from scratch

Run this once from the repository root with Node 24, dependencies installed,
and a released `sk` on PATH. Local provisioning needs the world-node plugin
and its matching module assets configured. Use an unused port and a fresh
node name. Chapters 1 to 5 were exercised with CLI 0.7.8 and world-node 4.4.1.
Chapters 1 to 7 were rebuilt with CLI 0.9.3 and world-node 4.6.2 on 2026-12-24.
Chapters 1 to 8 were rebuilt with CLI 0.10.0 and world-node 4.6.3 on 2026-12-25.

```sh
name="first-life-$(date +%s)"
sk node start "$name" --backend local --port 29180 &&
  sk node publish "$name" &&
  node packages/spellkave-adventure-first-cell/author/rebuild.mjs "world-$name"
```

[The rebuild script](./author/rebuild.mjs) accepts a local publisher profile.
It checks for tick zero, no authored entities and no bundles. It sends the
base, visitor role, Shaded Shallow, Currents, Food particles, Sensing, Violet fleck,
Harm and shelter, Time, A cell with its own will and Not enough for everyone in
that order. Each file commits separately. If a step fails, inspect the partial world and start fresh with a new name. The script
never resets a world. Stop the local node with `sk node stop "$name"` when
finished. The visitor role alone enables no public access.

A successful run ends with the Cell and the Second Cell in the Pool, two unclaimed
seats, six flecks and an algae mat. Both cells have zero energy, four integrity and
zero base protection. The script prints the following evidence.

- Each successful delta receipt must match the SHA-256 of the entire input.
- Export and live queries check the three places, positions, four directed
  edges, entities and quantities, actor and grants, state, tags, bundles,
  affordances, outcomes and the substrate, resource, object state, action,
  condition, entity, capability, niche and role definitions. Separate reads
  check the seats and the tick-zero values.
- The script lists the kinds checked only by receipt. They include movement
  defaults, the individual energy bounds, clock jobs, daylight, trace kind, roll table, modifiers
  and outcome graph. The released readers also omit or change outcome
  booleans, the claim lock flag, condition hooks and action descriptions. A matching receipt
  proves acceptance of those inputs but cannot confirm their stored values.

The rebuild stops before play. The chapter instructions below exercise
movement, meals, sensing, trail discovery, harm and recovery separately.
Player bindings and later game progress are outside the starting content.

## The first meal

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

CLI 0.10.0 has the seat commands. On a local world the owner creates the player
and its seat binding in one step. `AUTHOR_PROFILE` is the local publisher
profile, `world-<name>` after the rebuild. `seat held` confirms the body.
`seat list` shows each offered seat with its `actor_id`, its `entity_id` and
whether it is claimed:

```sh
sk player create "$PLAYER_PROFILE" --body first_cell/cell --operator-profile "$AUTHOR_PROFILE"
sk --profile "$PLAYER_PROFILE" seat held
sk --profile "$PLAYER_PROFILE" seat list
```

`--actor` selects an already controlled body; it does not claim a seat or grant
rights. **A second identity is refused once the cell is held.** `sk seat claim`
with the cell's `actor_id` from another player profile ended with exit 2 and
`seat_claim_refused`, and both players kept their own seat. A signed-in player
on a hosted world claims an offered seat with `sk seat claim <actor-id>`; a
successful claim was not run for this guide. The released guides
`sk docs playable-seats` and `sk docs client/identity-and-seats --full` describe
the seat read and claim contract. Do not use author bindings or an owner profile
to stand in for the separate player.

Set `CELL_BODY_ID` to the `body_id` that `sk player create` prints. The commands
below were run with CLI 0.10.0 on a local world on 2026-12-25:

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

The local run showed the Pool, the Cell, energy zero and Feed Self, then
`Energy: 0 → 1` and a stored energy of one. A second meal was rejected with exit
2 and left the energy at one. No hosted claim, discovery or feeding result is
established by a local run.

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

## Food particles

Apply [Food particles](./fixtures/particles.toml) once after Currents.
The Cell’s individual bound raises its storage limit from one to three
without changing how much energy it has. Feed Self still works only at
zero energy. Absorb consumes one whole particle and adds one energy until
the Cell reaches three.

For worlds built with the old energy description, the optional
[description update](./fixtures/energy-description.toml) replaces the
`first_cell/energy` resource definition. Compare the existing definition
first. Every field except the description must match. The update contains
no stored energy or individual bound. Skip it on fresh builds.

At authoring time the drift table chose where five flecks landed. The
offline test replays entropy values 0 through 4 in file order. Each draw
gives the x coordinate of a place. Four flecks settled in the east under
the stone and one in the west among the bubbles. No clock or regrowth
supplies more. Save some for the next swimmer.

Start with one energy in the Pool. Swim east and inspect `sk scene`.
Use a fleck's numeric entity ID from that scene as `FLECK_ID` and the
player profile and body from the seat instructions above.

```sh
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/absorb --target-ref "entity:$FLECK_ID"
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" self_states --kind state --state-prefix first_cell/energy
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" scene
```

The fleck disappears and energy rises to two. At three, an attempt on a
remaining fleck must fail. From the empty Pool, a fleck in the shallow
is out of reach even with room to feed. Check the fleck and energy after
each refusal. The server uses a claim condition on the particle during
absorption. No lasting condition or new energy state is needed.

## Sensing

Apply [Sensing](./fixtures/sensing.toml) after Food particles. Once the Cell
knows the original flecks in Shaded Shallow and is back in the Pool, apply
[Violet fleck](./fixtures/violet-fleck.toml) once. A new particle drifts
under the stone. A world with Sensing already applied needs only the new
fleck file. If you rebuilt all chapters at once, both files are already in.

From the Pool, sample the water coming from the stone. Use the player
profile and body from the seat instructions.

```sh
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" sense_context
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" sense --query-kind smell:first_cell/pool_graph/shaded_shallow --visibility Local
```

Local sensing reaches one edge away. The Warm Vent is too far from the
shallow to smell its food directly. Requesting Hidden visibility also
fails. On CLI 0.8.0 the first successful smell after the new arrival
names just **Violet fleck** if the Cell already knew the other flecks.
Repeat the query and expect `nothing_new`. A Cell that has never visited or
sensed the shallow can discover all five flecks together on a fresh rebuild.

Use `sk orient` to recall what the Cell learned. Memory can outlast the
food. The Cell is still in the Pool. Swim east and find Violet fleck in
`sk scene`. With less than three energy, use its numeric ID in the
[Absorb command](#food-particles). At three energy the Cell can smell the
fleck but cannot eat it. A refused attempt leaves it in the shallow.
If the refusal mentions a misconfigured action, check the reserve first.
At three energy this refusal is expected.

Two disposable worlds ran the released 4.4.1 modules with world-node
4.4.1 and SDK checkout `261ce117` for local publication. CLI 0.8.0 with
bindings 4.3.0 handled play. Both swimmers learned only Violet fleck,
then nothing new. One ate it at two energy and reached three. The other
already had three energy and Shelter applied. Its attempt left both
the fleck and the reserve unchanged.

### Following a chemical trail

Each time a cell leaves, a chemical trail marks the departure point.
A second swimmer arriving there can use `sk traces --kind first_cell/trail`
with its profile and body. A new arrival at tick 0 or 1 can discover a
trail left at tick 0. At tick 2 the opportunity has passed. An earlier
observer can still remember it. The storage expiry shown by the trace
reader is separate from this discovery window.

**First Life stays at tick 0 through chapter 5.** Smelling the water and
finding a fresh trail both work immediately. Trails in that world do not
fade until the clock runs.

To check the boundary on a paused disposable local node, leave a trail and
use `sk node step "$NODE" --ticks 1` before each of two arrivals. Use
separate players who have never visited or sensed the departure point.
An account controlling both bodies can still see the first swimmer's
memory. With the node plugin candidate `8a7f99bf`, a trail left at the
vent at tick 2 appeared for the first arrival at tick 3 and was absent
for the second at tick 4.

## Harm and shelter

Apply [Harm and shelter](./fixtures/shelter.toml) after Sensing. The Cell
starts with four integrity and zero base protection. Swimming is still safe.
Choose **Bask** at the Warm Vent to feel the heat, or in Shaded Shallow
to catch the light when the stone's shadow shifts. The Pool offers shelter
and refuses Bask.

At the vent, target the place itself. Rest and Form membrane target the
Cell. Use the player profile and controlled body from the seat instructions.

```sh
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/bask --target-ref place_node:first_cell/pool_graph/warm_vent
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" self_summary
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" self_states --kind state
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/rest --target-ref "entity:$CELL_BODY_ID"
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/coat --target-ref "entity:$CELL_BODY_ID"
```

Bask rolls one or two points of damage and stuns the Cell. While stunned,
the Cell can neither filter water nor absorb a particle. Rest restores all
integrity and clears stun, even at zero integrity. It leaves the membrane
intact.

A membrane subtracts one from each damage roll. Even a fully absorbed
pulse stuns the Cell. The stored protection stays at zero because the
membrane modifies the effective value. Check `self_summary` for one
membrane. A second attempt to form it must fail.

## Time

Apply [Time](./fixtures/time.toml) once after Harm and shelter. It adds rows
only. Nothing changes until the clock runs. One tick is 6,000 ms of fiction
time. By default the server waits 300 real seconds between ticks.

| The clock changes | When |
| --- | --- |
| Daylight in the Pool and Shaded Shallow | Six ticks of day, then six of night |
| Energy of every cell, minus one down to zero | Every four ticks |
| Algae on the mat in Shaded Shallow, plus one up to three | Every two ticks, by day |
| Energy of a basking cell, plus one up to its limit | Every two ticks, at the vent always, in the shallow by day |

**The clock never decides for a cell.** It changes values. It never moves a
cell, eats for it, starts Bask or ends it. A cell that does nothing goes
hungry beside a full mat.

Swim to Shaded Shallow and take the mat's numeric ID from `sk scene` as
`MAT_ID`. **Graze** takes one mouthful for one energy. It fails on a bare mat,
with full energy, from another place and while stunned. Unlike a fleck, the
mat stays and grows back. The clock cannot create flecks, so eaten flecks
stay gone.

**The mat is shared.** Taking a fleck claims it, so only one cell gets it.
Graze sets `non_steering = true` and claims nothing. Several cells can graze on
the same tick while mouthfuls remain. Without this setting each mouthful would
close the mat to every other cell for ten ticks. The setting suits an effect
that takes a share. Do not use it for an effect that moves or controls its
target.

```sh
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/graze --target-ref "entity:$MAT_ID"
```

Bask now has a reward. It still hurts and stuns, but the stunned cell gains
energy while it stays in the heat or the light. Rest ends the gain, repairs the
cell and lets it eat again. The clock recognises a basking cell by
`first_cell/stunned`, whatever caused that stun. Later chapters must use their
own condition for other harm, or the clock would feed those cells too.

**Do not edit the files of chapters 1 to 5**, not even a comment. The server
refuses a file it has already applied only while the bytes are the same. An
edited copy is accepted and can reset stored values. The
[byte check](./tests/offline/applied-files.test.js) fails on any such edit.

Jobs that change a cell or the mat must have a finite repeat count. The dusk
and dawn jobs have none because they change places. One million
repeats of the fastest job last 19 years at the default pace, or 115 days at
the shortest interval of five seconds per tick. The server refuses the same
file a second time. An edited file is accepted, but it resets the counts, the
job times and the stock of the mat.

The jobs name each place. A new place needs its own hunger job. The unplaced
Passing time entity is the responsible entity of the jobs and cannot act.

### Read the daylight

**Daylight has two rows per lit place once the first dusk has fallen.** The
file seeds a row with `bundle_id` `first_cell`. That row stays true forever. The
clock writes a second row with an empty `bundle_id` and changes only that one.
Rules on the server use the row with the empty `bundle_id`. A client or tester
who reads `spatial_environment_state` directly must do the same, or the water
seems lit at night. The vent keeps only its seeded row, which is false.

From CLI 0.10.0 the live query picks the row in force. It lists one row per
place, and a read of one row shows its value and who set it:

```sh
sk --live --profile "$AUTHOR_PROFILE" query --kind spatial_environment_state --source live
sk --live --profile "$AUTHOR_PROFILE" query --kind spatial_environment_state --source live --refs none --id first_cell/pool_graph/pool::first_cell/daylight
```

Before the first dusk the Pool row has `value_bool` true and `set_by` `bundle`.
From dusk on it has `set_by` `world`, and `updated_tick` names the tick of the
last change. The vent row stays false with `set_by` `bundle`. A player profile
reads the same list. With `--live`, `--source live` may be left out. Without
`--live` the query is refused, with or without `--source live`, and so is
`sk get spatial_environment_state`. CLI 0.9.3 has no such query; read the public
`spatial_environment_state` with anonymous SQL there. For energy and algae use
`sk get object_state` with the local publisher profile.

### What has been checked

The run on 2026-12-24 stepped a local node to tick 14. Light changed at ticks
6 and 12, the vent stayed dark, the algae grew from one to three and stopped,
and the unclaimed Cell was neither moved nor changed.

A second run on 2026-12-25 used CLI 0.10.0, world-node 4.6.3 and both cells with
claimed seats, on a world that also held the two later chapters. `sk node step`
took a local node from tick 1 to tick 14, one tick at a time.

| Rule | What the run showed |
| --- | --- |
| Graze | A mouthful at tick 1 left the mat at zero and took the Cell from one energy to two. A mouthful at night, at tick 6, also worked. |
| Growth by day | The mat grew by one at ticks 2, 4, 12 and 14. |
| Pause at night | The mat did not grow at ticks 6, 8 and 10. |
| Hunger from a positive energy | The grazing Cell lost one energy at ticks 4, 8 and 12. |
| Bask reward | The Second Cell basked at the vent at tick 1. Its energy went from one to two at tick 2 and to three at tick 6, and stayed at three to tick 14. At tick 4 it stayed at two. |
| Daylight | The Pool and Shaded Shallow turned dark at tick 6 and light again at tick 12. The vent stayed dark. |

Not exercised on a node: the Bask reward in Shaded Shallow, Rest ending the gain,
the refusals of Graze, two cells grazing on the same tick, and the server's own
timer between ticks.

The [offline test](./tests/offline/time.test.js) runs the authored jobs with
a mock clock in the order the server documents. It proves the authored rules
and their order, not a stored world.

## A cell with its own will

Apply [A cell with its own will](./fixtures/will.toml) once after Time. It adds
one body, the Second Cell, to the Pool. It has the same abilities, limits and
starting values as the first Cell. The clock treats both alike.

The Second Cell is a second player seat. A person can claim it, or an agent can
play it. The world owner creates a separate player profile for the agent:

```sh
sk player create "$AGENT_PROFILE" --body first_cell/second_cell --operator-profile "$AUTHOR_PROFILE"
sk --profile "$AGENT_PROFILE" seat held
sk agent player "$AGENT_PROFILE" --model "$MODEL" --headless --brief "$BRIEF" --transcript "$TRANSCRIPT" --max-seconds 900 --max-turns 20
```

From CLI 0.10.0, `sk player create` prints a `body_id` next to the `actor_id`.
The `body_id` is the body. Pass that number to `--actor` as `CELL_BODY_ID` in the
commands of this guide. `seat held` prints the same number as `bodyId`, and
`sk seat list` shows it as the `entity_id` of the seat. An earlier CLI prints no
`body_id`; read `bodyId` from `seat held` there.

**The `actor_id` names the seat, not the body.** Do not pass it to `--actor`. The
two numbers can differ. On the rebuild of 2026-12-25 the Second Cell had
`actor_id` 2 and `body_id` 10, and `--actor 2` was refused with
`actor_not_controlled`.

Write the goal into the brief: read your energy, feed when it is empty, swim to
Shaded Shallow, graze or absorb below three energy, then stop. `sk agent player`
offers player tools only. From CLI 0.10.0, `--max-seconds`, `--max-turns` and
`--max-tokens` bound a headless run; `--max-tokens` needs `--max-turns`. Seconds
are checked always, turns and tokens between turns. Name a small number of turns
in the brief as well. An earlier CLI has no such option, so stop the run from
outside after a fixed time. The limit flags are checked against released help,
not in a run with a model.

**The agent controls only its own cell.** This chapter contains no login, role or
authority. The world checks each request against the seat of the sender. Acting
with the first Cell and applying content are refused. No verb up to this chapter
changes another cell. Bask aimed at a neighbour in the heat still hurts only the
cell that basks.

The player tools have no verb for the clock. `sk node step` is not a player tool.
It drives a local node with the credential of that node and ignores `--profile`,
so it also succeeds when you name a player profile.

Two cells can meet at the same food. Both can graze the mat on the same tick while
mouthfuls remain. The last mouthful feeds only one of them.

The [offline test](./tests/offline/will.test.js) plays the Second Cell with a
fixed plan in a [small stand-in world](./tests/offline/pond.js) while the first
Cell does nothing. It proves the authored rules. It runs no model and no server.

Before this chapter merged, it was also played on a local world. Both seats were
claimed and the Second Cell acted for itself. A fixed plan played the cells, not
a model.

## Not enough for everyone

Apply [Not enough for everyone](./fixtures/scarcity.toml) once after A cell with
its own will. It gives both cells Jostle and adds famine and remains to each,
both at zero.

### Before this chapter reaches a lasting world

⚠️ **This chapter kills cells whose players are away, and death is final.** The
clock does not wait for a player. Do not apply it to a lasting world until the
owner of that world has accepted these times:

| Idle cell | Starving after | Dead after | Dead after, at 300 seconds per tick |
| --- | --- | --- | --- |
| Empty, chapter applied at tick 0 | 4 ticks | 28 ticks | About 2 hours 20 minutes |
| Full (three energy), chapter applied at tick 0 | 16 ticks | 40 ticks | About 3 hours 20 minutes |
| Empty, chapter applied after the clock has run | As little as 1 tick | As little as 22 ticks | About 1 hour 50 minutes |

- **A late apply gives no grace.** The overdue starvation check runs on the next
  tick, so a cell that is empty at that moment starves at once.
- **One night away is enough.** Even a full cell does not last until morning.
- **Nothing in this chapter revives a cell.** The dead body stays, and its seat
  stays with its player.

Tell the players first, and let them fill their cells before you apply it. The
times come from the server source at release 4.6.2, run in its test harness.

### One particle, two cells

**Two cells cannot absorb the same particle.** The first Absorb takes the fleck
out of the world. The second attempt is refused and changes nothing.

**Jostle** pushes a rival in the same place. Both cells roll one die and add
their energy. The higher total wins, and a tie goes to the cell that was pushed.
The loser is jostled: it cannot absorb, graze, scavenge or jostle until it
chooses **Steady**. That gives the winner time to eat. A push also claims the
pushed cell for ten ticks. It can still act and push back, but no third cell can
push it during that time.

```sh
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/jostle --target-ref "entity:$RIVAL_BODY_ID"
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/steady --target-ref "entity:$CELL_BODY_ID"
```

### Starvation and death

Every four ticks the clock looks for empty cells, before hunger takes its unit.

| Tick after the last energy is gone | What happens |
| --- | --- |
| 4 | The cell is starving and too weak for Feed Self |
| 8, 12, 16, 20, 24 | Famine rises by one |
| 28 | Famine reaches six and the cell dies |

Any energy ends starvation at once and sets famine back to zero. A starving cell
can still absorb, graze, bask or scavenge.

**A dead cell cannot act.** The dead condition suppresses every ability. It also
ends a stun, so the light cannot feed the dead. The body stays, because the
clock cannot remove an entity and a playable body is protected. Its seat stays
with its player.

A dead cell holds two mouthfuls. **Scavenge** takes one for one energy. The
remains are shared like the algae mat, so several cells can eat on the same tick:

```sh
sk --profile "$PLAYER_PROFILE" --actor "$CELL_BODY_ID" manipulate --action-id first_cell/scavenge --target-ref "entity:$DEAD_BODY_ID"
```

A later place needs its own starvation job, as it needs its own hunger job. A
later ability must be added to the list that death suppresses. The
[offline test](./tests/offline/scarcity.test.js) fails when a cell has an ability
that death leaves alive. It runs the authored rules, not a stored world.

Before this chapter merged, it was also played on a local world. A fleck went to
one cell only, a jostled cell could not eat, an unfed cell starved and later
died, and the other cell, and a third cell added for the test, scavenged the
body. A fixed plan played the cells, not a model.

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
