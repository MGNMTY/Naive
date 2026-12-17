# box-history

Up: [the master design](../../../README.md)

The models behind how a box keeps its history ([D13 section 11](../../README.md#11-how-a-box-keeps-its-history-ee-384), EE-384). There are two modules. Each config names the guard it leaves out.

## Checkpoints.tla: signed checkpoints catch a rewritten timeline

The timeline is a Merkle log in the style of [RFC 9162](ref:rfc-9162). A signed checkpoint states its size and its root. An audit accepts the log only when every checkpoint held outside the box is a prefix of the log, which is what a consistency proof shows. The operator can always try to rewrite a line. `PassMeansUntampered` says a passing audit means no line covered by a checkpoint was changed.

| Config | Guard left out | Result |
|---|---|---|
| Checkpoints-design.cfg | none | holds (37 distinct states, 2 acts) |
| Checkpoints-noreceipt.cfg | the door gives the actor no signed receipt at admission | `PassMeansUntampered` breaks in 4 steps: an act is admitted, the operator rewrites it, a checkpoint goes out, the audit passes |
| Checkpoints-inside.cfg | checkpoints are kept where the operator can re-sign them | `PassMeansUntampered` breaks in 3 steps: an act is admitted with a receipt, the operator rewrites the line and re-signs the checkpoint, the audit passes |

The first design published checkpoints on a schedule only. TLC broke it with Checkpoints-noreceipt.cfg: a line rewritten before the first checkpoint goes out is never caught. The design now returns a signed receipt at admission, as a signed certificate timestamp does in Certificate Transparency.

## Bitemporal.tla: corrections never change an answer about a closed past

Every line has a record time, set by the door, and a valid time, stated by the actor. A correction is a new line with an earlier valid time. An as-of read takes a record time and a valid time. `PastAnswersStable` says an answer read as of a record time already passed (a sent report, a filing) never changes.

| Config | Guard left out | Result |
|---|---|---|
| Bitemporal-design.cfg | none | holds (161,419 distinct states, 2 values, 3 ticks, 3 lines) |
| Bitemporal-inplace.cfg | a correction overwrites the line it corrects | `PastAnswersStable` breaks in 4 steps: a fact, the clock moves on, someone reads it, a correction overwrites it |
| Bitemporal-callertime.cfg | the caller sets the record time | `PastAnswersStable` breaks in 3 steps: the clock moves on, someone reads, a backdated line changes that answer |

Not modelled: several boxes, key rotation for the checkpoint signer, and the proof sizes that separate a Merkle log from a hash chain (both detect a rewrite; only the Merkle log proves one line's inclusion without the whole log).

## Where the code holds each action today

- The chain an `Admit` extends: [`chainLine` in run-chain.ts](../../../../../packages/naive/src/core/run-chain.ts#L25-L28) links each line to the one before with `prev` and `hash`. It is a hash chain, not yet a Merkle log, and no checkpoint or receipt leaves the box.
- The two times on a line: [`Stamp` in timeline.ts](../../../../../packages/naive/src/platform/graph/timeline.ts#L44-L45) holds `at` and `effective`, and [`stampOf`](../../../../../packages/naive/src/platform/graph/timeline.ts#L115-L117) sets `effective` to `at` when a line has none.
- The as-of `Read`: [`readAsOf` in as-of.ts](../../../../../packages/naive/src/store/as-of.ts#L74-L80) reads record time only.

Run with `node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/box-history <cfg>`.
