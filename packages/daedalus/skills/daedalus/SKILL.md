---
name: daedalus
description: The way into Daedalus, the framework every design here follows. Load it with pstack's poteto-mode at the start of any design, spec, view, plan, roadmap, review or build, to see which Daedalus skill each step needs. pstack says how to work; Daedalus says what a finished design must contain.
---

# Daedalus

pstack is how we work. Daedalus is what the work must contain: thirteen sections for each view, eight aspects inside and out, a run walked from start to end, a gap table, and checks that fail when a part is missing. Use both. Where they seem to disagree on a design's content, Daedalus wins.

Extends pstack's `principle-encode-lessons-in-structure`.

## Before the first line of a design

A design is code that runs. A page only records what the code has shown, so the page comes last. In this order:

1. **Read only the instructions your step needs**, from the table below, and name them in your first message, beside the pstack skills.
2. **Read what is there.** The code the change reaches (pstack's `how`), why it is that way (pstack's `why`), and the open pull requests that touch it.
3. **Use it as the person it is for.** Write `<name>.use.ts`: what they type, answer, open and read, the row in Postgres, and a kill halfway. Play it with `node packages/daedalus/src/groundwork/run-use.ts <name>.use.ts --write`. It fails today, and its recording shows where.
4. **Write the shape** with pstack's `architect`: real types with empty bodies, in the folder they will live in. Two shapes, then pick one.
5. **State the design as a module**, `<name>.design.ts`, exporting `design` (`packages/daedalus/src/standard/shape.ts`): its finish line, every layer and connection it touches, the parts of the code it lives in, and one test for each of the eight aspects.
6. **Look back.** `node packages/daedalus/src/checks/check-groundwork.ts <name>.design.ts --before` runs the finish line, which has to fail, and names the earlier decisions the design's words come near. Answer each one. A decision that no longer holds is replaced by a new one ([decision-record](../decision-record/SKILL.md)), never passed over.
7. **Settle each open question by running something small.** Torian picks among versions that run.
8. **Check it**: the same command without `--before` refuses a design whose groundwork is missing. A person agrees the design after that.
9. **Write the page last**, in the view that covers the subject ([master-design](../master-design/SKILL.md)). It links the `.design.ts` module.

A decision (why) and a proof (what can never happen) stay. They are written beside the code, not ahead of it.

## Which instruction each step needs

| The step | Read |
|---|---|
| Write, change or review a view | [master-design](../master-design/SKILL.md) |
| Place a concept, check a term is official, research how it is best built | [concept-family](../concept-family/SKILL.md) |
| Anything with a state, a lifecycle or a workflow | [state-machines-and-effect](../state-machines-and-effect/SKILL.md), with pstack's `statechart` |
| Walk one run from start to end | [runtime-view](../runtime-view/SKILL.md) |
| Look for what a design has not modeled | [gap-hunt](../gap-hunt/SKILL.md) |
| Bring in a standard, paper, method or outside term | [reference-placement](../reference-placement/SKILL.md) |
| See a change to Naive work as a founder would | `.claude/skills/verify-naive/SKILL.md` in `MGNMTY/Naive` |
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
- No design without running code, and none that leaves an earlier decision it breaks unnamed.
- No design is shown before `check-design` has run on it.
- A check that passes proves the text is there. It never proves the design is complete.
