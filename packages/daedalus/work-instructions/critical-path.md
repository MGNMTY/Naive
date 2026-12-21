<!-- Added 2026-12-20 from Torian's shared bot skill "critical-path", at Torian's request that the roadmap and critical path distinction become a core part of Daedalus. Drafted by an agent; only a person puts a work instruction in force (EE-413). -->


# Critical path

Use this work instruction whenever Torian asks for, or a plan needs, the repository's technical **critical path** before a milestone (such as "before feature builds start" or "before release"). It is the technical pull request execution playbook.

Founder-facing usability roadmaps (the usability story, hero's journey, coda, standard of completion, and what each stage unlocks) belong to [roadmap](./roadmap.md), not to this instruction. When Torian asks for the roadmap, follow that instruction instead.

## Unit of measure

Measure the critical path in **pull requests (PRs)**, always separating three numbers:

1. **PRs remaining:** total PRs left before the milestone, split into **already open** and **not yet opened** (plus a brief count of PRs already merged toward the milestone when helpful).
2. **Sequential chain depth (the critical path length):** the length, in PRs, of the longest chain that must land strictly one after another because of either:
   - a **hard prerequisite** (a later PR builds on an earlier spec, schema, guardrail or five-step entry that must be on main first), or
   - a **shared write target** (two or more PRs edit the same file, lockfile, manifest or baseline, so rebasing them in parallel causes merge conflicts).
3. **Concurrent width:** the number of independent chains whose files and prerequisites are disjoint, meaning one PR from each chain can be rebased, verified and run through CI in parallel.

## Milestone checkpoint and notification

Every critical path must declare one explicit **checkpoint** (exit gate) before work continues past it:

- **Checkpoint name:** what becomes unlocked once the gate clears (for example, "Ready to start guardrail design" or "Ready to begin feature builds").
- **Exit condition:** an objective, verifiable condition (such as "all N critical-path PRs merged on `main` and CI green").
- **Checkpoint notification:** when the final PR in the critical path merges and the exit condition is verified, explicitly notify Torian that the checkpoint has been reached, state what is now unlocked, and wait for his go-ahead (or proceed only if he already authorized the next phase). Never silently cross a checkpoint into the next phase.

## Steps

1. **Define the checkpoint first.** Name the milestone checkpoint and its objective exit condition before counting PRs.
2. **Inventory the milestone scope.** List every PR required before the checkpoint (both open PRs and planned PRs not yet opened). Exclude optional follow-ups unless they are explicitly part of the gate.
3. **Map shared write targets and prerequisites.** Inspect the changed files of each open PR and the expected write targets of each planned PR. Group PRs that touch the same shared file (or depend on another PR's output) into an ordered sequential chain. Check the overall plan, not just each piece: who writes which files, whether any write target is shared, and the landing order. When two chains would share a write target, give each its own file first where that is possible.
4. **Separate file-conflict serialization from merge-queue serialization.** If the repository uses a GitHub merge queue, note once that merges into `main` always land sequentially through the queue, while the real parallelism lever is running preparation, CI and independent verification concurrently across disjoint chains.
5. **Compute the summary metrics:**
   - Total PRs remaining (open vs. not yet opened)
   - Critical-path sequential depth (longest chain, in PRs)
   - Concurrent width (how many independent chains can advance in parallel right now)
6. **Present the critical path cleanly:**
   - Lead with the checkpoint name, exit condition and headline counts (total PRs remaining, open vs. planned, critical-path depth and max concurrent width).
   - List **what can run concurrently right now** (one active PR per independent chain).
   - List each **sequential chain** in exact landing order with its PR count and the shared file or prerequisite that forces the order.
   - Flag any **post-checkpoint work** (such as follow-up audits or feature builds) clearly outside the count so the gate stays sharp.
7. **Announce the checkpoint when cleared.** Once the last PR in the critical path lands and the exit condition holds, send a clear checkpoint-cleared message summarizing what landed and what is now unlocked.

## Do not

- Do not answer a request for a critical path with the stage-by-stage journey. That is the roadmap.
- Do not count merge-queue ordering as chain depth. Depth comes from shared write targets and hard prerequisites.
- Do not cross a checkpoint without telling Torian it was reached.
