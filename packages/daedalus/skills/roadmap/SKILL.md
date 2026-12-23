---
name: roadmap
description: "Use when Torian asks for a roadmap or where everything stands: what it is all working toward, where we are today, and what each stage unlocks."
---

# Roadmap

Extends pstack's `principle-outcome-oriented-execution`.

Use this work instruction whenever Torian asks for a **roadmap** (not a "critical path"). A roadmap is a usability story and hero's journey anchored to the project's coda and standard of completion: what everything is working toward, where we stand today, and what each stage unlocks for Torian to actually accomplish in the real world.

Technical pull request sequencing (pull request counts, sequential chain depth, concurrent width, checkpoints) belongs to [critical-path](../critical-path/SKILL.md), not to this instruction. When Torian asks for the critical path, follow that instruction instead.

## Core principles

1. **Anchor to the coda and standard of completion first.** Start by naming the concrete end state everything is working toward, and state the project's real standard of completion. Merging code and passing checks is only "built" (level 5), not "proven". Name the proving levels: level 5 built, level 7 proven by the founder in daily operation, and level 9 proven by outside founders in the wild, so progress is measured against real-world use. Where a phase's exit row in the master roadmap records its own level, report the level that row records.
2. **Tell the stages as a hero's journey of unlocks.** Walk through each stage in order and explain, in plain language, what that stage **unlocks for Torian to do** once it lands, not just which internal modules, builds or items get checked off.
3. **Ground where we are right now.** Mark which stages are done, which stage is active right now, what is up next, and any explicit handoffs or prerequisites waiting on Torian at upcoming stages.
4. **Stay readable and outcome-driven.** Avoid raw pull request queues, file-conflict chains, build ids or item ids unless Torian explicitly asks for the technical critical path.

## Steps

1. **Read the project's real roadmap state.** Inspect the repository's roadmap specs, stage definitions, exit conditions, coda and current completion status, so every claim is grounded in live facts. In this repository that means the generated master roadmap (`docs/master/roadmap/README.md`), the plan (`docs/master/roadmap/plan.json` and `docs/master/roadmap/items/`), the output of `node packages/daedalus/scripts/roadmap-state.ts`, the open pull requests and main's `git log`. The roadmap is derived, never written by hand (see [BUILDERS.md](../../BUILDERS.md), "Status updates and the roadmap").
2. **Open with the Coda and Standard of Completion.** State in two to four plain sentences what the finished product lets Torian do every day and what separates "built" from "proven". For Naive, the coda is a real business in a box, hosted on Cloudflare, that runs a real company every day through signed acts on a timeline.
3. **Walk the journey stage by stage.** For each stage (past, current and future):
   - Name the stage and its status (done, where we are now, up next, future).
   - State in one or two plain sentences what is built or established in that stage.
   - State clearly **what it unlocks** for Torian to accomplish next, calling out the milestones Torian cares most about (such as setting up the Cloudflare store and operating his first venture) and any handoff waiting on Torian at that stage (such as connecting his Cloudflare account).
4. **Close with the immediate horizon.** End with one crisp sentence locating where we are on the journey right now and what crossing the current stage unlocks next.

## Do not

- Do not answer a request for a roadmap with pull request counts, chain depth or concurrent width. Those are the critical path.
- Do not call a stage done or proven because its code merged. Merged and green is built; proven needs the exit row's real-world evidence.
- Do not write "nothing waits on you" without checking the open pull requests, `owed_reads` and the handoffs ahead first.
