# box-erasure

Up: [the master design](../../../README.md)

The model behind erasing one person's data from a box ([the hosted Naive platform view, section 4.1](../../README.md#41-erasing-one-persons-data-ee-386), EE-386). A box's timeline is append-only and signed checkpoints of it leave the box, so erasure cannot remove a line. Each person's data is written under that person's own key, and erasure appends a tombstone and deletes the key.

## Erasure.tla: erased data is unreadable in every copy, and the chain still verifies

There are two copies of the box: the live timeline and the owner's signed archive. A checkpoint of the timeline head goes outside the box. `ErasedUnreadable` says that once a person is erased, no line about them can be read in the box or in the archive. `ChainVerifies` says every checkpoint already published is still a prefix of the timeline.

| Config | Guard left out | Result |
|---|---|---|
| Erasure-design.cfg | none | both invariants hold (59 distinct states, 3 lines) |
| Erasure-plain.cfg | personal data is written in plain text | `ErasedUnreadable` breaks in 2 steps: a line about the person, then erasure, and the line is still readable |
| Erasure-rewrite.cfg | erasure drops the person's lines | `ChainVerifies` breaks in 3 steps: a line, a checkpoint goes out, erasure removes the line, and the published checkpoint no longer matches |
| Erasure-archkeys.cfg | the archive copies live keys | `ErasedUnreadable` breaks in 3 steps: a line, the archive copies it with its key, erasure, and the archive still reads it |

Not modelled: several people in one line, a key that is restored from backup, and records that the law requires the business to keep after a person asks for erasure.

## Where the code holds each action today

- Every line is chained to the one before: [`chainLine` in run-chain.ts](../../../../../packages/naive/src/core/run-chain.ts#L24-L28). Dropping a line changes every later hash, which is why `Erase` appends a tombstone instead.
- `Erase`, a part sealed under its person's key, and the copy that holds no keys are the kernel's ([Erasing a person](../../../kernel/timeline/README.md#erasing-a-person)). [erasure-test.ts](../../../../../packages/kernel/test/apps/journal/erasure-test.ts) replays each config above on real files.
- Signing keys are another kind of key, kept off the box: [the key store](../../../../../packages/naive/src/platform/key-store.ts#L1-L3) never writes a private key into a business folder, git or a log.

Run with `node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/box-erasure <cfg>`.
