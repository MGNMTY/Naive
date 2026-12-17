# Staleness model

The model of [B15 8.2](../../B15-programs/README.md#82-an-output-records-the-input-versions-it-was-computed-from): an output's currency is derived on read from the input versions it was computed from, and an input that changes raises one re-run request by type. [`Staleness.tla`](../run-lifecycle/Staleness.tla) is the model, and its configurations live beside the other lifecycle configurations in [`../run-lifecycle/`](../run-lifecycle/), where they resolve to this module by folder.

The code follows the model: a write records `derived_from`, the versions of the records its record was worked out from, through the door ([the write's provenance in packages/naive/src/engine/program/run.ts](../../../../packages/naive/src/engine/program/run.ts#L245-L250)), and the versions come from what the task read ([`basedOnOf`](../../../../packages/naive/src/engine/program/run.ts#L257-L258)). The freshness display and the raising of the re-run request are not built yet.

## Files

| File | Holds |
|---|---|
| [`Staleness.tla`](../run-lifecycle/Staleness.tla) | The model: the shown state is derived on read or a stored flag, a change raises one re-run request, and a stale output always has its request open |
| `st-design.cfg`, `st-norequest.cfg`, `st-noversions.cfg` | In [`../run-lifecycle/`](../run-lifecycle/): design holds; stored-flag freshness and stale with no request each break |
