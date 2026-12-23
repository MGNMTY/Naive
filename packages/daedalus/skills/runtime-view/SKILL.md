---
name: runtime-view
description: "Use when writing or reviewing any design, spec or plan: walk each key scenario end to end as an arc42 runtime view, so every flow and loop is explicit."
---

# Runtime view

Extends pstack's `principle-model-the-domain`.

A design that lists parts (kinds, schemas, rules, routes) but never walks one run from start to finish is not done. The standard term is the runtime view (arc42 section 6): one scenario at a time, drawn as a sequence diagram. Use that term; do not coin another.

## When

- Every design document, spec or plan gets a section titled `Runtime view` before it is shown to Torian or opened as a PR.
- Every review of a design checks for it first. A design with no runtime view is sent back.
- Any feature a person meets (setup, onboarding, sync, hosted agents, a phase change, a loop) needs at least one scenario.

## Pick the scenarios

1. The main path a person or agent takes most often.
2. Every loop: anything that repeats, polls, retries or waits on a clock.
3. The first run (empty state) when it differs from later runs.
4. The most likely failure.

Three to five scenarios is normal. Name each one by what someone is trying to do ("Founder points the plugin at an existing project"), not by the code.

## What each scenario states

Write these in plain sentences, then draw them.

1. **Trigger**: what starts it (a person's command, a write, a schedule, an outside event).
2. **Actors**: each person, agent role, worker and outside system involved.
3. **Where each step runs**: the person's machine, our hosted cloud, or an outside system. Never leave this implicit.
4. **Steps in order**: for each, who acts, what it reads, what it writes (route or record type), and which state changes. Name every object a step touches as a node of the project's graph machine, with its state before and after ("version scope v1: proposed to proposed; route `product/versions/[id]`: held"). A route is a node too: say whether it was open, locked (capability or prerequisite not done) or held (the gate kept a draft).
5. **Authority**: which steps only a person (or a named party) may take, and where an agent is held or refused.
6. **Credentials and money**: whose key or account is used at each outside call, and who pays.
7. **Failure path**: what happens when a step fails, times out or is refused, and how it fails closed.
8. **For a loop**: what starts each turn, what state carries between turns, and what ends it (condition, budget or a person).
9. **End state**: what is true when the scenario finishes, and what the person sees.
10. **Built or waiting**: mark every step. Cite the file or command for a built step; say `not built` for the rest.

## Every object is a node with a state

Every project, not only Naive, keeps its objects as stateful nodes of a graph machine, each with its own statechart, driven by one event stream. A step that names an object with no node kind is a gap, not a detail:

- In Naive, look the object up in `packages/naive/src/checks/graph-coverage.json`. If it is covered, name its kind and state. If it is an exception, say so in the step and cite the reason. If it is in neither, the design is not done: add a kind, or an exception with a reason of a fixed class (not-built, event, payload, reference, grade, classification), and `check-graph-coverage` will hold it.
- In a project with no graph machine yet, list every object the runtime view touches that has no statechart, under a heading `Objects with no statechart`, so the gap is written down.

## Diagram

One mermaid `sequenceDiagram` per scenario. On each arrow that writes, add a `Note` with the node and its state change, and the route's state (open, locked or held). Use `box` groups for where steps run (Local, Hosted, Outside). Use `alt` for the failure path and `loop` for loops, with the end condition written on the loop. Mark each step still waiting for its build with `Note over ... : not built`.

A state machine (`stateDiagram-v2`) does not replace a runtime view. It shows the states of one object; the runtime view shows the run across actors.

## Statechart first, then the runtime view

For anything with state or a loop (a lifecycle, a gate, sync, a retry, a scheduler), do both, in this order:

1. **Check the state logic with pstack's statechart skill.** Read `~/.claude/plugins/cache/cursor-plugins/pstack/<version>/skills/statechart/SKILL.md` and follow it. Write a TLA+ model (or point it at an existing Lean 4 proof), state each rule as an invariant, and run the checker. Fix the design until no rule breaks and no state is a dead end. Keep the drawn chart in the design beside the runtime view.
2. **Write the runtime view** for the scenarios above. It explains one real run across actors, which the statechart cannot show.
3. **Turn each shortest bug path into a failure scenario.** A bug path TLC reports is the exact sequence of steps that breaks a rule. Write it as a runtime view scenario, then say how the design now refuses it or fails closed. When the model describes code, replay the path against the code as a test.

A design with no state and no loop skips step 1 and says so in one line.

## When a runtime view is the wrong tool

Some things have no run: a schema, a catalog, a reference table. Say so in one line and give the alternative instead:

- a reference with no behaviour: a worked example of one record, filled in;
- a pure function: input, output and one worked case;
- a rule or check: one case that passes and one that fails.

## Auditing existing work

When asked to audit a repository or a set of designs, grade each feature (an AGENTS.md entry, a CLI command, a design document) as one of:

- **has**: a runtime view or equivalent walkthrough exists and matches the code (and, for anything with state or a loop, a checked statechart);
- **needs**: behaviour exists or is designed but no end-to-end walkthrough explains it;
- **alternative**: no run exists, and the worked example or case above is what it needs (say whether that exists).

Rank the gaps by how directly a person meets the flow, worst first, and name the file where each walkthrough should live.

## Style

Plain sentences. No em dash. Standard terms. Keep each scenario to what a new reader needs to follow one run; detail belongs in the rest of the design.
