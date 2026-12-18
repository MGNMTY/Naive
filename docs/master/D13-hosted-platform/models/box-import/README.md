# box-import

Up: [the master design](../../../README.md)

The model behind importing a business folder into a box under the box conventions ([D13 section 10.2](../../README.md#102-the-import), EE-398). The founder signs the folder's manifest as one act. The door checks every record in a dry run before it appends any line. Each record then enters as an observation that cites the act, and a record that names a person is encrypted under that person's own key. The import of claims, person-only states and the one-way re-upload stay in [`FolderImport.tla`](../box-lifecycle/FolderImport.tla), which this model refines.

## ImportLedger.tla: a refused import founds nothing, and every receipt still holds

Two records stand for the folder: one names a person, the other names nobody. Either record may be one its kind cannot reach. After a successful import the person may be erased (EE-386).

- `RefusedFoundsNothing` says a refused import leaves no line.
- `ReceiptsHold` says every receipt handed out still names a prefix of the log.
- `EveryLineCitesTheAct` says every imported record cites the signed manifest act written before it.
- `ErasedUnreadable` says no line about an erased person can be read.

| Config | Guard left out | Result |
|---|---|---|
| ImportLedger-design.cfg | none | all four invariants hold (23 distinct states) |
| ImportLedger-appendfirst.cfg | the dry run: each record is appended as it is checked, with a receipt | `ReceiptsHold` breaks in 2 steps: a good record is appended and its receipt goes out, then the next record is refused, and taking the line back leaves the receipt naming a log that is gone |
| ImportLedger-nomanifest.cfg | the signed manifest act | `EveryLineCitesTheAct` breaks in 3 steps: records enter that no person's act stands behind |
| ImportLedger-boxkey.cfg | the per-person key: a person's record is encrypted under the box key | `ErasedUnreadable` breaks in 4 steps: after the person is erased, the import's copy of their data still reads |

Not modelled: the upcasters from an older conventions version (the box-upcasters model covers those), mirrored records entering unconfirmed, and the re-upload.

## Where the code holds each action today

- The offline checker reads `.naive/conventions.json` and checks each record against its kind before any upload: [check-folder.ts](../../../../../packages/naive/src/checks/check-folder.ts#L1-L9). The import itself is not built.

Run with `node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/box-import <cfg>`.
