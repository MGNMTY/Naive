---
name: state-machines-and-effect
description: "Use when designing, specifying, reviewing or building anything in Naive (or any project on its graph machine): every object is a node kind with a statechart, every workflow is an Effect program."
---

# State machines and Effect code

Extends pstack's `principle-model-the-domain`.

This is the core of what Naive is. Two rules, no exceptions:

1. **Every object with a state is a node kind on the one graph machine** (`packages/kernel/src/machine/machine.ts`): a table of states, events and moves, with who may fire each event, registered in `packages/naive/src/engine/kinds/index.ts`, its table generated into Lean (`node scripts/graph-lean.ts`) and proved against `Naive/Graph/Machine.lean`.
2. **Every workflow is an Effect program**, not a JSON list of prose steps an agent reads. Inputs decide the order: anything whose inputs let it begin starts at once, side by side with the others. Every input says beside itself what the element does when it is missing, not good enough, changed or taken back, so the graph can tell whether the element can begin (EE-543). An element is its own logic: its inputs, controls, outputs and mechanisms are the parts of one Effect that runs. The test is whether a step has inputs, never whether it touches the outside. The program holds the retries, the timeouts and who may act. A workflow run is itself a node kind, so its state is on the graph and its events are on the one stream.

A model writes words and answers questions. It never decides what happens next. Code decides, within limits the business sets. Every decision records who or what made it, on which inputs, and under which limit.

## Skills are step prompts, nothing more

A SKILL.md is not a program. It is the prompt text for one generate or judge step that an Effect program calls, whose output the program checks (schema, citations, judge) before anything is written. A design that hands an agent a skill and a list of steps and trusts it to follow them is wrong. Rewrite it as a program.

## When

- Before any design, spec or plan in Naive: say which node kinds it touches and which it adds, and which Effect programs run it.
- Before any build: the kind's table and the program come first, then the surfaces (CLI, MCP, API).
- In every review: send back anything stateful with no node kind, and any workflow that is JSON or prose with no Effect program.

## Designing a node kind

1. Name the states with standard terms. Mark absorbing states and each state's stage.
2. List the events. For each, say who may fire it (anyone, person, party or system) and what an agent's attempt does (hold for a person, or refuse with a rule).
3. Write the moves: from, on, to, and guards. Mark an event overridable only when a person with a reason may pass a failed guard.
4. Say how the record projects the state (`stored.read` and `stored.write`), or that the kind is derived.
5. Check the table with pstack's statechart skill (a TLA+ model, every rule an invariant, no dead end) before writing it. Then register it, regenerate the Lean tables, and move its keys to covered in `packages/naive/src/checks/graph-coverage.json` in the same change.
6. Route every write of the record through the one door (`admit`, or the kind's admission function), so a move the table lacks is refused for a person too.

## Designing a workflow as an Effect program

1. Every step that has inputs and an output is an Effect that states what it needs, what it returns and how it fails, and this includes counts, dates, comparisons and checks. It is one Effect activity, durable so a killed run resumes without repeating finished steps.
2. Each step names its engine: code (an Effect, preferred), judge (a typed question through the judge seam, read at a detector's line), generate (a model drafts, the program checks), or person (the run waits on a person's event), only where the law needs one or the business has said so.
3. Prerequisites, gates and authority are checks the program calls before a step, never sentences in a prompt.
4. Failures are Naive's tagged errors (`packages/naive/src/core/effect/errors.ts`). A file is read or written through the kernel's `Files` port. Business time comes from the one clock.
5. The run fires events on its workflow-run node (started, step done, waiting on a person, failed, finished), so proof of work reads the graph and not a claim.
6. Write the runtime view (the runtime-view skill) with each step's node and state.

## Keep the design independent of the Effect platform

The master design separates the metamodel (part B, independent of the Effect platform) from its binding (part D, specific to it). Describe a node kind, a level or a rule in B or C views without Effect names; put the Effect program, modules and scopes in a D view that links back. Naming traps: Effect's `Activity` is Naive's step (level 6), not Naive's activity (level 4); Effect's `Worker` is a thread, not a digital worker. Anything that must outlive a wait on a person or a clock lives at process scope (`Workflow.scope`), never in a task's scope. A sibling hand-off is a durable deferred recorded before the waiter wakes. See the master-design skill.

## Layers

Node kinds are layer B (`engine/kinds/`). The router is layer A and must not import a kind directly: reach it through an engine module the router already imports, or turn the call around with a hook. Run `node scripts/layer-rules.ts` before pushing.

## Auditing

Grade each object and workflow as one of:

- **on the machine**: a registered kind (or an Effect program with a run kind), with Lean tables current;
- **hand-written**: a lifecycle or order in code but off the machine;
- **prose**: a JSON or Markdown definition an agent interprets.

Rank by how often a person meets it, worst first, and name the kind or program each needs.

## Pushing back

Push back when a step truly needs judgment (drafting, reading meaning): keep the model, but shrink it to one checked step inside the program. Do not push back on the rule itself.
