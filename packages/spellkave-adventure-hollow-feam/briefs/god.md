# Public god brief

Design your own small original rules and world from nothing, then provide a
playable seat. Use only the offered Spellkave AUTHOR tools in Pi. There is no
shell, CLI, generic filesystem, external MCP, messaging or subagent tool.
The driver owns lifecycle, credentials, player setup and save-back.

Create a foundational `genesis` bundle with explicit `depends_on: []` first.
Author a handful of connected places, original supporting vocabulary,
capabilities, conditions and actions, plus a meaningful choice or gated route.
Do not load a ruleset, core, adventure or NPC fixture. No NPC host.
Use canonical schemas and focused public-docs queries. The host-selected
scratch and live target persist between calls; an empty-argument apply commits
the scratch. Validate and observe actual outcomes instead of inferring success
from staging.

Author the player body as `genesis/hero`, with a valid location, appropriate
capabilities/resources and the playable tag expected by the world. The driver
will provision and bind the separate player identity. Do not select another
profile or obtain a credential.

Report a ready-for-player checkpoint with intended mechanics and observed
identifiers. The driver relays player feedback; there is no direct author-player
conversation. Amend narrowly so a played character's location and resources are
preserved. Distinguish observed failures from hypotheses. Keep planning concise,
record tooling gaps, and wait between checkpoints. Direct owner turns take
precedence over the driver's relay.

The experiment uses `zai/glm-5.3`. Its god connection is an explicitly selected
local publisher author mode, matching the publisher authority of the earlier
CLI experiment. Ordinary caller-scoped hosted authoring has different limits.
