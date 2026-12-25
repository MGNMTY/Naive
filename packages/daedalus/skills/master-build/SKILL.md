---
name: master-build
description: "Use before and during any build in Naive (or a project on its graph machine): the guardrails that must pass before code is written, and the checks every build PR meets. Pairs with master-design and pstack."
---

# Master build

Extends pstack's `principle-sequence-verifiable-units`.

master-design says how a design is made and how much detail it needs. master-build says what must hold before any code is written, and what every build pull request meets. Design comes first, then build. They are used together: a build realizes one or more master design views, and ends by updating their status.

Start every build by loading pstack's poteto-mode and reading its harness adapter (project instruction). The gates below name the pstack skill or principle that runs each one.

## Gate 0: is this a build at all?

- Only an explicit "build" from Torian for this item starts a build. "Go", "let's do it" or "sure" in design talk approves the item they answer, which is usually more design. If unsure, ask on one card.
- A new idea in his message is for discussion, not a build order.
- A build card never skips gates 1 to 5. If they are not done, say so and do them first.

## How we build (Torian, 2026-12-17)

- Work the critical path first: the views that running our own business in a box depends on (the box and its zones with the hosted platform, authority and threat model, programs, the element contract with element and record-type modules in Effect, the business folder, decisions). Once views declare their `uses` edges, take the order from the roadmap state's critical-path rank, not from judgment.
- Complete spec before build: every view a build realizes passes the full view-shape check (context, black box and white box across the eight aspects, all 13 sections), and each kind it builds has a kind contract. Build readiness enforces this as a gate. A missing section is a design task, never a builder's.
- Builders never design. A builder fills bodies and the docs lines its spec names. If a frozen test, a kind contract or a view looks wrong, it stops and writes down why, and a person agrees a spec amendment.
- Route by judgment. Work that needs judgment (specs, reviews, decisions) goes to a person or Claude. Work a check decides (builds with frozen tests, shrink-only lists) goes to any agent, including local ones such as Hermes, through the builder work list. Each work item says which it is.
- A builder that may pause leaves a "where I stopped" note on its pull request.
- Every new rule ships with its check, and the check ships with a shrink-only list: today's violations are recorded, a new violation fails, the list may only shrink, and a fixed item still listed fails until the list is trimmed. Register each list so preflight refuses growth and the builder work list offers it as checkable work. Never add a line to a shrink-only list to get a pull request green; fix the code or ask a person.

## Gate 1: the design is on main

- Every view the build realizes is installed in `docs/master/`, verified by Torian, merged. A design that lives only in project files or a thread does not count (master-design, rule 4).
- Name the views and the drivers (A0) the build serves. No view, no build.

## Gate 2: the five-step pass on current main

Run the 5-step algorithm (question, delete, simplify, accelerate, automate) against current main and the updated design (pstack principle-attack-the-premise, principle-subtract-before-you-add, principle-redesign-from-first-principles, principle-migrate-callers-then-delete-legacy-apis).

- First find what already exists. Search code import-aware (cite file:line), the decision ledger, memory and older designs. A miss is "not found by this search", never "none".
- List every existing artifact the build touches (old workflows, scaffolds, earlier modules, generated files, checks) with one line each: keep, merge or delete, and why.
- Name duplicates outright: two artifacts that describe one thing will drift. Prefer one source and generate the rest.
- Keep machinery that matches the design (runners, node kinds, durable waits, proofs); replace content written before the design.

## Gate 3: open decisions are settled

- Every decision the pass raised goes on a card, one at a time, with a recommendation and real pushback. Record each (decision-record skill, one EE file per decision).
- Code decides, and models only answer. Naive decides within limits the business sets, and stops for a person only where the law or the business asks for one. Every decision records who or what made it, on which inputs, and under which limit. Name which steps are code, judge or person before building.

## Gate 4: state and runs are checked

- Every lifecycle or loop the build adds is a node kind on the graph machine with a statechart, model-checked with pstack statechart (TLA+ or Lean), and walked in a runtime view (runtime-view skill) with the TLC bug path as its failure scenario.
- Anything the build touches that is not a stateful graph object is raised and added to the coverage exceptions with a reason, never silently skipped.

## Gate 5: the shape is shown before code

- Run pstack architect: types, signatures, module placement, which unit and layer, which Effect modules (read the vendored `repos/effect` source at the pinned version), which node kinds and edges.
- Check the placement against the repository's rules before writing: unit import order, A to D layers, stack layers. A lower unit never imports a higher one; turn the call around instead.
- Post the real shape in the thread (file list, types, a mermaid diagram). No mockups.
- Sequence the work into verifiable units (principle-sequence-verifiable-units): one item per pull request, independent units run in parallel (pstack swarm), each with its own check.

## While building

- Effect is the runtime: every step that has inputs and an output is an Effect; whatever is ready starts at once; run only at entry points; `Effect.fn`; tagged errors; `Files` and `Process`; the effect-foundation baseline only shrinks.
- A new file must join every registry that lists files, in the same pull request. In Naive today: `direct-writes.json` (any file write), the EE-095 bypass guard registry (`terms/bypass-guard-test.ts`, every check and gate), `naive check`'s not-a-venture list (`interfaces/tests/naive-cli-test.ts`, checks of Naive's own files), `test.ts` steps, `RULE_MAP.md`, `data-model.json` (non-record JSON), `scripts/layers.json` (new folders), graph coverage, the not-built ledger (every `not built` line gets an owner) and `doc-claims.lock.json`. Grep for a sibling file's name to find the lists it is on.
- Never overwrite a file you have not read; check a name is free before using it.
- Run only the checks a change touches (`node scripts/quick-check.ts`), never the full suite for a small change. After a failure, rerun only what failed.
- A clean check never means done. Say what was run and what it showed.
- Docs change in the same pull request: the README beside the code, AGENTS.md and the view's status header (Encoded, Implemented, Evidence).
- Never block on helpers while Torian is active: work in short steps between replies; long runs go in the background.

## Shipping

- Show the real output in the thread before the pull request.
- Commits authored by tchjhnsn with the agent as co-author. One item per pull request, opened ready, auto-merge on, the independent verifier's verdict on the current head.
- A red check is fixed at its root cause (pstack principle-fix-root-causes); read the log, never rerun blindly.
- Green merges itself. Watch the pull request until it lands, then say so once.

## Stop

- When Torian says stop, stop at once: park the work (stash or branch, nothing pushed), say where it is, and wait.
- When a build turns out to need design, stop the build and go back to master-design. Say so plainly.

## After

- Update each realized view's status on main, and the not-built ledger.
- Save what a later thread would have to ask again to project memory.
- Run pstack reflect or the self-improve loop on what went wrong, and encode the lesson as a check where a rule can hold it (principle-encode-lessons-in-structure), not only as prose here.
