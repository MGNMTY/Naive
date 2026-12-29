# baseline

Up: [the master design](../../../README.md)

The model of the list a claim check keeps of the claims that fail today, which may only shrink ([the Terms view](../../README.md), section 5.3). Three claims, two of them failing at the start. A head may fix a failing claim or add a new one, and the gate decides whether the head merges.

Today the preflight [counts a list's entries](../../../../../packages/daedalus/scripts/preflight-baselines.ts#L131-L139) and [compares the count of the head joined with main to main's](../../../../../packages/daedalus/scripts/preflight-baselines.ts#L235), not the entries themselves. The model's `Gate` with `SetRule = FALSE` is that comparison, and `Merge` is the merge it lets through. countrule.cfg is that behaviour: a head that fixes one listed claim and adds a new one keeps the count and merges.

| Config | Rule | Result |
|---|---|---|
| design.cfg | `NoNewNarrowing`, `ShrinkOnly` under the subset rule | holds, 32 distinct states |
| countrule.cfg | `NoNewNarrowing` under the count rule | breaks in 3 steps: fix c1, add c3, merge |

Run with `node packages/daedalus/scripts/tla.ts docs/master/A2-terms/models/baseline <cfg>`. Checked with TLC 1.7.4 on 2026-12-22.
