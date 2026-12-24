import { evaluate_dsl_expression_json } from "@spellkave/validate-wasm";

// A small stand-in for the world. It runs the authored rows of a chapter in
// memory: predicates and amounts go through the released evaluator, and an
// unknown write or effect throws. It mirrors the server's order of checks as
// far as these chapters need it and proves the rules, not a stored world.
const tickMs = 6000;
const claimTicks = 10;
const id = (name) => "first_cell/" + name;
const list = (rows) => rows ?? [];

export function pond({ world, source }, seed = 1) {
  const by = (table, field, value) => list(world[table]).find((row) => row[field] === value);
  const memo = new Map();
  let random = seed;
  const roll = (sides) => (random = (random * 1103515245 + 12345) % 2147483648) % 65536 % sides + 1;

  function evaluate(expression, kind, facts) {
    const dice = [...expression.matchAll(/\b(\d+)d(\d+)\b/g)]
      .flatMap(([, count, sides]) => Array.from({ length: Number(count) }, () => roll(Number(sides))));
    const key = JSON.stringify([expression, kind, facts, dice]);
    if (!memo.has(key)) {
      const result = JSON.parse(evaluate_dsl_expression_json(expression, kind, JSON.stringify(facts), JSON.stringify(dice), source));
      if (!result.ok) throw new Error(`${expression}: ${JSON.stringify(result)}`);
      memo.set(key, result.value.value);
    }
    return memo.get(key);
  }

  const light = new Map(list(world.spatial_environment_state).map((row) => [row.place_node_id, row.value_bool]));
  const things = new Map(world.entities.map((row, index) => [row.entity_key, {
    key: row.entity_key,
    number: index + 1,
    at: row.place_node_id,
    kinds: [row.entity_def_id].filter(Boolean),
    tags: list(world.entity_tag).filter((tag) => tag.entity_key === row.entity_key).map((tag) => tag.tag),
    state: Object.fromEntries(list(world.object_state)
      .filter((state) => state.entity_key === row.entity_key).map((state) => [state.state_id, state.value_int])),
    conditions: new Set(),
    claim: null,
  }]));
  const pond = { tick: 0, light, things, act, swim, step, can, snapshot };
  const actors = new Set(world.actors.map((row) => row.entity_key));

  function bounds(thing, resource) {
    const { min_value: min, max_value: max } = list(world.entity_resource_bound)
      .find((row) => row.entity_key === thing.key && row.resource_definition_id === resource)
      ?? by("resource_definitions", "resource_definition_id", resource);
    return { min, max };
  }

  function can(key, capability) {
    const suppressed = [...things.get(key).conditions]
      .flatMap((name) => list(by("condition_definitions", "condition_definition_id", name).suppresses_capability_while_active));
    return !suppressed.includes(capability)
      && world.actor_capabilities.some((row) => row.actor_entity_key === key && row.capability_id === capability);
  }

  function effective(thing) {
    const values = { ...thing.state };
    for (const name of thing.conditions) {
      const bonus = by("modifier_templates", "modifier_template_id", by("condition_definitions", "condition_definition_id", name).modifier_template_id);
      if (bonus) values[bonus.applies_to] += evaluate(bonus.modifier_expression_source, "int", {});
    }
    return values;
  }

  function facts(actor, target, place) {
    const side = (thing) => thing && {
      stat: thing.state,
      has_tag: Object.fromEntries(list(world.entity_tag).map(({ tag }) => [tag, thing.tags.includes(tag)])),
      status: Object.fromEntries(list(world.condition_definitions).map((row) => [row.condition_definition_id, thing.conditions.has(row.condition_definition_id)])),
      has_capability: Object.fromEntries(world.capability_definitions.map((row) => [row.capability_id, can(thing.key, row.capability_id)])),
      resource: Object.fromEntries(Object.keys(thing.state).filter((name) => by("resource_definitions", "resource_definition_id", name)).map((name) => [name, bounds(thing, name)])),
      effective: effective(thing),
    };
    const lit = light.get(place);
    return {
      actor: side(actor) ?? {},
      target: {
        ...side(target),
        has_niche: Object.fromEntries(world.niche_definitions.map((row) => [row.niche_id, Boolean(target?.kinds.includes(row.niche_id))])),
        ...(lit === undefined ? {} : { state: { [id("daylight")]: lit } }),
      },
    };
  }

  // An event reaches the hooks of every active condition. A filter that names
  // target.entity_id decides whether the event concerns the holder.
  function emit(detail) {
    for (const holder of [...things.values()]) {
      for (const name of [...holder.conditions]) {
        for (const hook of list(by("condition_definitions", "condition_definition_id", name).hooks)) {
          if (hook.event_kind !== "Layer2.ResourceDelta") throw new Error("Unknown event " + hook.event_kind);
          const filter = hook.detail_filter_source.replaceAll("target.entity_id", String(holder.number));
          if (!evaluate(filter, "predicate", { event: { detail } })) continue;
          const [, template] = /^invoke_outcome_graph\('(.+)'\)$/.exec(hook.expression_source);
          apply(template, { actor: holder, target: holder });
        }
      }
    }
  }

  // Bindings: the acting thing, the target thing and the place of the act.
  // Like the server, choose the cells of every write before the first write runs.
  function apply(template, bound) {
    const { effect_refs_csv: effects } = by("consequence_templates", "template_id", template);
    list(world.consequence_frame_writes).filter((row) => row.template_id === template)
      .sort((a, b) => a.ordinal - b.ordinal)
      .map(({ frame_write }) => [frame_write, reached(frame_write, bound)])
      .forEach(([frame, cells]) => write(frame, bound, cells));
    for (const effect of effects.split(",").filter(Boolean)) run(by("effect_definitions", "effect_def_id", effect), bound);
  }

  function run(effect, bound) {
    if (effect.primitives_csv === "Despawn") return void things.delete(bound.target.key);
    if (effect.primitives_csv !== "InscribeTraceCluster") throw new Error("Unknown effect " + effect.primitives_csv);
    for (const trace of JSON.parse(effect.parameters_schema_json).traces) {
      if (trace.kind !== "spatial_environment_state") throw new Error("Unknown trace " + trace.kind);
      light.set(trace.location_ref, JSON.parse(trace.payload_json).value);
    }
  }

  function reached({ ForEachActorInRadius: area }, { place }) {
    return area && [...things.values()].filter((row) => actors.has(row.key) && row.at === place
      && (!area.predicate_source || evaluate(area.predicate_source, "predicate", facts(row, row, place))));
  }

  function write(frame, bound, cells) {
    const [[kind, args]] = Object.entries(frame);
    const known = facts(bound.actor, bound.target, bound.place);
    const thing = (name) => {
      if (!["Actor", "TargetActor"].includes(name)) throw new Error("Unknown binding " + name);
      return name === "Actor" ? bound.actor : bound.target;
    };
    if (kind === "ModifyResource") {
      const subject = thing(args.actor);
      const { min, max } = bounds(subject, args.resource);
      if (!(args.resource in subject.state)) throw new Error(`${subject.key} has no ${args.resource}`);
      const value = subject.state[args.resource] + evaluate(args.delta_source, "int", known);
      const before = subject.state[args.resource];
      const after = subject.state[args.resource] = Math.min(max, Math.max(min, value));
      if (after !== before) emit({ entity_id: subject.number, resource_id: args.resource, delta: after - before, new_value: after });
    } else if (kind === "ApplyStatus") {
      thing(args.target_ref).conditions.add(args.condition_definition_id);
    } else if (kind === "RemoveCondition") {
      thing(args.target_ref).conditions.delete(args.condition_definition_id);
    } else if (kind === "ForEachActorInRadius") {
      for (const actor of cells) for (const inner of args.body) write(inner, { ...bound, actor });
    } else {
      throw new Error("Unknown write " + kind);
    }
  }

  // The server claims a target unless every write goes to the target's resources.
  function claims(action) {
    const { effect_refs_csv: effects } = by("consequence_templates", "template_id", action.on_success);
    const writes = world.consequence_frame_writes.filter((row) => row.template_id === action.on_success);
    return !action.self_only && !action.non_steering
      && !(writes.length && !effects && writes.every(({ frame_write }) => frame_write.ModifyResource?.actor === "TargetActor"));
  }

  // Returns "ok" or the reason of the refusal. A refusal changes nothing.
  function act(actorKey, verb, targetKey) {
    const actor = things.get(actorKey);
    const action = by("action_definitions", "action_id", id(verb));
    const outcome = by("outcome_templates", "manipulation_action_id", id(verb));
    const offer = by("affordance_templates", "outcome_template_id", outcome.outcome_template_id);
    const niche = by("niche_definitions", "niche_id", offer.niche_id);
    const isPlace = Boolean(by("place_nodes", "node_id", targetKey));
    const target = isPlace ? null : things.get(targetKey);
    if (!isPlace && !target) return "gone";
    if (action.self_only && target !== actor) return "self only";
    if (!action.self_eligible && target === actor) return "not on itself";
    if ((isPlace ? targetKey : target.at) !== actor.at) return "out of reach";
    if (!can(actorKey, action.required_capability)) return "capability";
    const known = facts(actor, target, actor.at);
    if (niche.provider === "place" && !world.spatial_niche_attachments
      .some((row) => row.place_node_id === actor.at && row.niche_id === niche.niche_id)) return "niche";
    if (niche.provider === "entity" && !evaluate(niche.predicate_source, "predicate", known)) return "niche";
    if (!evaluate(offer.predicate_source, "predicate", known)) return "predicate";
    if (target && claims(action)) {
      if (target.claim && target.claim.until > pond.tick && target.claim.by !== actorKey) return "claimed";
      target.claim = { by: actorKey, until: pond.tick + claimTicks };
    }
    const bound = { actor, target, place: actor.at };
    apply(evaluate(action.resolution_predicate_source, "predicate", known) ? action.on_success : action.on_failure, bound);
    const graph = /^invoke_outcome_graph\('(.+)'\)$/.exec(outcome.outcome_expression_source);
    if (graph) {
      const root = by("outcome_graphs", "outcome_graph_id", graph[1]).root_node_id;
      const node = world.outcome_graph_nodes.find((row) => row.outcome_graph_id === graph[1] && row.node_id === root);
      apply(by("outcome_templates", "outcome_template_id", node.outcome_template_id).consequence_template_id, bound);
    }
    return "ok";
  }

  function swim(key, to) {
    const cell = things.get(key);
    if (!can(key, id("swim"))) return "capability";
    if (!world.place_edges.some((row) => row.from_node_id === cell.at && row.to_node_id === to)) return "no way";
    cell.at = to;
    return "ok";
  }

  // Due jobs run by priority, due time and id, as in the server's dispatcher.
  function step(ticks = 1) {
    for (let i = 0; i < ticks; i++) {
      const now = ++pond.tick * tickMs;
      list(world.autonomy_jobs).filter((job) => now >= job.next_fire_at_ms && (now - job.next_fire_at_ms) % job.frequency_ms === 0)
        .sort((a, b) => a.priority - b.priority || (a.job_id < b.job_id ? -1 : 1))
        .forEach((job) => {
          const effect = by("effect_definitions", "effect_def_id", job.dsl_function);
          if (effect) return run(effect, {});
          const subject = things.get(job.subject_entity_key);
          return apply(job.dsl_function, { actor: subject, target: subject, place: job.anchor_place_node_id ?? subject.at });
        });
    }
    return pond;
  }

  function snapshot() {
    return structuredClone({ tick: pond.tick, light, things });
  }

  return pond;
}
