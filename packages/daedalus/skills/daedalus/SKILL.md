---
name: daedalus
description: The way into Daedalus, the framework every design here follows. Load it with pstack's poteto-mode at the start of any design, spec, view, plan, roadmap, review or build, to see which Daedalus skill each step needs. pstack says how to work; Daedalus says what a finished design must show.
---

# Daedalus

pstack is how we work. Daedalus is what the work must show. Use both.

## A design is code that runs (EE-542)

A design is code that runs. Its shape is typed code, its claims are scenarios that pass or fail, and its choices are versions a person has seen running. Words record why, and what the code has already shown.

It comes from three pstack skills: `architect` (sketch types, signatures and module boundaries, in two shapes, before the logic), `principle-exhaust-the-design-space` (two or three working prototypes where nothing like it exists) and `principle-prove-it-works` (check the real thing, not a stand-in for it).

Make a design in this order:

1. **Shape.** Typed code with empty bodies, in the folder it will live in.
2. **Claims.** One scenario for each thing the design promises, run and seen to fail.
3. **Choices.** Versions that run. A person picks from what they saw, never from a description.
4. **Words.** The view comes last: why it is so, who decided, what we chose not to do, and a link from each claim to the test or model that shows it.

Four limits:

- Purpose, law and what we chose not to do cannot be run. They carry a reason and a person's name.
- A demonstration can miss two things happening at once. A state model that was checked counts as running, but it shows the design holds and not the code: once the code exists, the claim needs a scenario too.
- Passing scenarios prove only what somebody thought to ask, so `gap-hunt` and the aspect questions still run.
- A prototype is thrown away or finished to the standard of any other code. It is never shipped as it is.

A view written before this rule is converted when it is next changed. Until then its unproven rows are shown as unproven.

Extends pstack's `principle-encode-lessons-in-structure`.

## Before the first line of a design

1. Find the view that owns the subject in `docs/master/` of `MGNMTY/Naive`, and read it, its decisions, its code and the open pull requests that touch it. A design changes the view that owns it. It is never a new document beside it.
2. Read only the instructions your step needs, from the table.
3. Name the ones you read in your first message, beside the pstack skills.

## Which instruction each step needs

| The step | Read |
|---|---|
| Write, change or review a view | [master-design](../master-design/SKILL.md) |
| Place a concept, check a term is official, research how it is best built | [concept-family](../concept-family/SKILL.md) |
| Anything with a state, a lifecycle or a workflow | [state-machines-and-effect](../state-machines-and-effect/SKILL.md), with pstack's `statechart` |
| Walk one run from start to end | [runtime-view](../runtime-view/SKILL.md) |
| Look for what a design has not modeled | [gap-hunt](../gap-hunt/SKILL.md) |
| Bring in a standard, paper, method or outside term | [reference-placement](../reference-placement/SKILL.md) |
| Show a design to anyone | [check-design](../check-design/SKILL.md) |
| A person has answered or decided | [decision-record](../decision-record/SKILL.md) |
| Build from an agreed design | [master-build](../master-build/SKILL.md) |
| Say what everything is working toward | [roadmap](../roadmap/SKILL.md) |
| Put the pull requests in order | [critical-path](../critical-path/SKILL.md) |

An account skill with the same name as one of these is an older copy. Read the one here.

## The kind of question picks the method

| The question | The method |
|---|---|
| Which option do we choose? | A survey of the standards and products that fill the slot |
| What is missing? | gap-hunt |
| How is this best built? | concept-family, before anyone is asked to agree |
| Two positions still stand after the survey | [scholastic-disputation](../scholastic-disputation/SKILL.md) |

## What never bends

- Only a person agrees a design, and nothing enters `docs/master/` before that yes.
- A gap in a core system goes in the first message to Torian, never only in a file.
- No design is shown before `check-design` has run on it.
- A check that passes proves the text is there and that what it links ran. It never proves the design is complete.
- An answer counts only when it points to something that ran, or gives a reason and the name of the person who decided.
