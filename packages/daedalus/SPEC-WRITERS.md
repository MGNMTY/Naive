# Writing specs as an outside builder

Up: [the builder lanes](./BUILDERS.md) and [the repository map](../../AGENTS.md).

Torian opened this lane on 2026-12-19 so that an outside builder, such as Cursor, can draft view specs while Claude is not running.
A spec is the design of one view of the master design: its 13 sections (EE-406), filled so that open builds can be cut from it.
Writing a spec is design, so this lane is separate from building: a spec pull request never holds code, and a build never designs (gate 10).

## Order: Daedalus first

Daedalus is what everything else is built with, so its views come first.
Work down this list, one view per pull request, and skip a view another open pull request already touches.

1. The [Daedalus partition](../../docs/master/daedalus/README.md), thinnest first: build method as a program, testing and releases, purpose and context, groundwork and who runs it, physical realization ports, interfaces, architecture standard, standards coverage, aspects and registry.
2. The Daedalus binding views on the Naive side: build readiness (`docs/master/D11-build-readiness/`) and the build method in Effect view (`docs/master/D14-the-build-method-in-effect/`).
3. Then the Naive views in the order `node packages/daedalus/scripts/claims.ts queue` ranks them, starting with the Levels view and the levels in Effect.

The Daedalus partition is not yet read by the 13-section check (it reads only the A to D folders). Write those views to the same 13 sections anyway.

## Method

Read these before you write, and follow them. They are copies of the work instructions Claude uses.

- [master-design](./work-instructions/master-design.md): what a view is, where a fact goes, the view header.
- [state-machines-and-effect](./work-instructions/state-machines-and-effect.md): every object is a node kind with a statechart, every workflow an Effect program.
- [runtime-view](./work-instructions/runtime-view.md): every flow and loop walked end to end.
- [gap-hunt](./work-instructions/gap-hunt.md): the concept families that govern the target's problem space, the 12 lifecycle questions and the gap table.
- [concept-family](./work-instructions/concept-family.md): how a concept is best built, and our code run against it, before a person is asked to agree.
- [decision-record](./work-instructions/decision-record.md) and [master-build](./work-instructions/master-build.md): how decisions are recorded, and what a later build will need from your spec.
- [roadmap](./work-instructions/roadmap.md) and [critical-path](./work-instructions/critical-path.md): how to report progress. A roadmap is the usability story and hero's journey anchored to the coda and the standard of completion; a critical path is the pull request execution playbook (pull requests remaining, chain depth, concurrent width, checkpoint). Use each only for the question it answers.
- pstack: architect before any design, statechart for any lifecycle or loop (a TLA+ model with a bug config, run with `node packages/daedalus/scripts/tla.ts`). Never interrogate.

## Standing rules (Torian's)

- Only a person decides. Every choice your spec makes that a person has not already agreed is listed in the pull request body as a point for Torian, with your recommendation. Never write a decision file: put each proposed decision in the pull request body as "Proposed EE: ...". The reviewer writes the file once a person agrees.
- Delete by default: anything the view no longer needs is deleted, not kept "just in case".
- Adapt, don't invent: use an existing element, standard or term (with its standard meaning) before coining one, and cite it as `[name](ref:<record id>)` (`node packages/daedalus/src/citations.ts`).
- Effect is the foundation: a binding names the vendored file and export in `repos/effect`, never the website or memory.
- Everything is a stateful node on the one graph; anything that isn't is a gap to raise, not to hide.
- Code decides, models only answer. Counts, dates and checks are code steps.
- Name views by their proper names ("the Decisions view"), never by their codes, in anything Torian reads.
- Say what is built and what is not: a sentence about something not built says "not built" and gets an owner in `docs/debt/not-built/`.
- Plain sentences, no em dash.

## The pull request

- One view per pull request, opened as a draft with the label `hold`, title `spec(<view folder>): ...`. It is never merged by its author; Claude or Torian reads it, then removes `hold`.
- Before you mark it ready: `node packages/daedalus/src/checks/check-view-sections.ts` (any missing section fails), the view bindings and interfaces checks, `node packages/daedalus/src/citations.ts`, the design-docs check, TLC on every new model, and `node packages/daedalus/scripts/preflight.ts --base origin/main`.
- The body lists: the points that need Torian's yes, each with a recommendation; the proposed decisions; the 2 to 5 open builds the spec makes possible; and the lines `Agent:`, `Model:` and `Tokens:` as in BUILDERS.md.
- Leave a "Where I stopped" comment before any pause, and post a status line on issue #853 as BUILDERS.md says.
