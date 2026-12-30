# Staleness model

The model of [B15 8.2](../../README.md#82-an-output-records-the-input-versions-it-was-computed-from): an output's currency is derived on read from the versions of the inputs it was computed from, and an input that changes raises one re-run request by type. [`Staleness.tla`](Staleness.tla) is the model, and its configurations sit beside it.

The code follows the model: a write records `derived_from`, the versions of the records its record was worked out from, through the door ([the write's provenance in packages/naive/src/engine/program/folder-keeper.ts](../../../../../packages/naive/src/engine/program/folder-keeper.ts#L99)), and the versions come from what the task read ([`basedOnOf`](../../../../../packages/naive/src/engine/program/run.ts#L697-L698)). The freshness display and the raising of the re-run request are not built yet.

## Files

| File | Holds |
|---|---|
| [`Staleness.tla`](Staleness.tla) | The model: the shown state is derived on read or a stored flag, a change raises one re-run request, and a stale output always has its request open |
| `st-design.cfg`, `st-norequest.cfg`, `st-noversions.cfg` | Design holds; stored-flag freshness and stale with no request each break |

## Runtime view: an input changes after an output was written from it

```mermaid
sequenceDiagram
  actor F as Founder
  participant D as Record door
  participant S as Store
  participant R as Run (workflow-run)
  R->>S: read the input, version 1
  R->>D: write the output, naming input version 1
  F->>D: change the input
  D->>S: input is version 2
  D->>D: raise one re-run request for the output
  F->>S: read the output
  S-->>F: stale, because it names version 1 and version 2 stands
  R->>S: the re-run reads version 2
  R->>D: write the output, naming input version 2
  Note over D: the request closes
```

- **Bug path `st-noversions.cfg`.** The output keeps a stored flag instead of the version it read. The input changes, nobody updates the flag, and the output still shows current.
- **Bug path `st-norequest.cfg`.** The input changes and the output shows stale, but no request is raised, so nothing ever works it out again.
- **End state.** The output names the version that stands, and no request is open.
