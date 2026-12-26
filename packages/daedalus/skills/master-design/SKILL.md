---
name: master-design
description: "Use when writing, changing, folding or reviewing any part of Naive's master design (its views), or deciding where a design fact belongs and how its status is shown."
---

# Master design

Extends pstack's `principle-foundational-thinking`.

Naive's master design is an architecture description under ISO/IEC/IEEE 42010: a set of views, each answering one set of concerns under one viewpoint. It is documentation of intent and status. The READMEs beside the code document what is built, and each README links up to the view it realizes (ISO/IEC/IEEE 29148 traceability). Each fact is written once, in the right place.

## Rules that never bend

1. **Verify before write.** Nothing enters the master design until Torian has verified it. Discuss in the thread; keep drafts outside the views; install only after his yes, and record the time of his yes in the view header.
2. **Never claim done without evidence.** Status is a 15288 stage plus a verification method plus a link. No link, no claim.
3. **Standard terms first.** Use a standard's term with its standard meaning before coining one. Cite the standard.
4. **Design on main, then five steps, then decisions, then build.** Before any build that follows design work, in this order and never skipping one:
   1. Push the master design to main: every verified view and fold installed in `docs/master/`, in a docs-only pull request, merged. A design that lives only in project files or a thread does not count.
   2. Run the 5-step algorithm (question, delete, simplify, accelerate, automate) against current main and the updated design, to prepare the code base for what the design changed. Cover every existing artifact the design touches (old workflows, scaffolds, earlier modules), with one keep, merge or delete line each, and name duplicates.
   3. Settle every open decision the pass raised, one card at a time, and record each.
   4. Only then write the build roadmap and build. A person's "build" or "go" approves the build; it never skips steps 1 to 3. If they are not done, say so and do them first.
5. **Say which platform.** "Platform" always names one: the Naive platform, the Effect platform, or a named harness or tool platform (MDA: a platform is the set of resources a system is realized on, and independence is always relative to a named platform).

## Where a fact goes

The views are grouped by layer:

| Part | Layer (MOF) | Platform | Holds |
|---|---|---|---|
| A Context | M1, the business and its surroundings | independent of the Naive and Effect platforms | drivers, the box, terms, the outside, how people reach the box |
| B Metamodel | M2 | independent of the Effect platform | levels 0 to 6, element contract, theorems, output types, needs, decisions, ownership, inputs, documents, wiring and lifetime rules |
| C Model | M1, Naive's process framework | independent of the Effect platform | the venture and 13 functions (one view per function), relationships, meetings, channels, the stakeholder list |
| D Binding | realizes B and C | specific to a named platform | Effect binding, modules, AI, durability, harnesses, outside tools |

A B or C view names no Effect module, file path or TypeScript. That wording goes to a D view, with a link back. Every B concept must have a binding in a D view, or be listed in D1's gap list.

Not design, so never in a view:
- measurements and "where the code disagrees": assessments, dated, cited as evidence;
- alternatives considered and answered questions: the decision log (one EE record per decision);
- planned checks and anything that says `not built`: the not-built ledger with an owner;
- plans, next steps, release stages: plans and bets.

## The view header

Every view opens with this table:

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Context, Metamodel, Model, or Binding |
| Layer (MOF) | M1 context, M2 metamodel, M1 model, or binding |
| Platform (MDA, relative) | independent of which platform, or specific to which |
| Stage (ISO/IEC/IEEE 15288) | requirements, architecture definition, design definition, implementation, verification, validation |
| Verification method | inspection (who, when), analysis (TLA+ or Lean model), demonstration, test |
| Evidence | links to the model, test, spike or code |
| Encoded as schema | yes (link) or no |
| Implemented | yes (link), partly, or no |
| Sources | where its pieces came from |
| Fold pass | its state and Torian's verification time |

A TLA+ check is "verified by analysis, at design level". It never means implemented.

## Writing or changing a view

The page comes last. It records a design that runs, so it links the design's `*.design.ts` module, and that design's groundwork is already there ([the way in](../daedalus/SKILL.md)).

1. Name the driver it serves (view A0, Architecture drivers). A view that serves no driver is a candidate to cut.
2. For anything with state or a loop, run pstack's statechart skill first, then write the runtime view (runtime-view skill) inside the view it exercises. Use the TLC bug path as the failure scenario.
3. Each level's definition names its immediate children and what each adds.
4. Link other views, never old section numbers.
5. End a changed view with "Folded out of this view": every line removed or moved, and where it went.
6. Show the draft in the thread, list each point that needs Torian's yes with a recommendation, and install only after his yes.

## Folding

When later decisions supersede text: keep the current answer word for word, move superseded text to the record, move layer-mixed text to its own layer, and mark anything you cannot settle "(to verify)". Never settle a conflict by guessing; never invent a decision.

## Where it lives

On main, as wiki-shaped READMEs: one folder per view under `docs/master/`, INDEX as the home page. Not a GitHub Wiki (a separate repo no PR, check or verifier sees) and not a long-lived design branch. A part that is designed and waits for its build is shown by the status header and an owner in the not-built ledger.

## Checks that lock this in

- Before anyone sees a draft: [check-design](../check-design/SKILL.md).
- On `docs/master/`: the checks in `packages/daedalus/src/checks/` for a view's sections, header, gap table and links, for a bare "platform", and for a B concept bound in no D view. `node scripts/quick-check.ts` runs the ones a change touches.
