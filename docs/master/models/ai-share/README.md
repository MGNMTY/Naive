# ai-share

Up: [the master design](../../README.md)

The model of a publication under the business's AI publication policy ([B9](../../B9-documents-and-snapshots/README.md), section "AI publication controls"). It adds a cap and a second-approver line to the `publication` kind's request and deploy moves, read by [the publication move table in publication.ts](../../../../packages/naive/src/engine/kinds/publication.ts#L93-L94): today a request needs only new bytes and a deploy needs only a decided decision.

| Config | Result |
|---|---|
| AiShare.cfg | holds: `LiveWithinCap` and `EnoughApprovers` in 16,640 distinct states |
| AiShareNoRecount.cfg | holds in 33,656 distinct states: the deploy recheck alone guards both rules |
| AiShareNoRecheck.cfg | breaks `EnoughApprovers` in 5 steps: a policy needing two approvers is signed after one person decided |
| AiShareNoRecheckCap.cfg | breaks `LiveWithinCap` in 6 steps: a cap is signed after the decision and the deploy goes live over it |
| AiShareSamePerson.cfg | breaks `EnoughApprovers` in 6 steps: one person decides twice and counts as two |
| AiShareChart.cfg | holds in 496 states; draws [chart.mmd](./chart.mmd) |

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> AiShare.tla` (TLC 1.7.4).
