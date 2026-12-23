# Staleness model

The model of [B15 8.2](../../README.md#82-an-output-records-the-input-versions-it-was-computed-from): an output's currency is derived on read from the versions of the inputs it was computed from, and an input that changes raises one re-run request by type. [`Staleness.tla`](Staleness.tla) is the model; its configurations live beside the other lifecycle configurations, in [`../run-lifecycle/`](../run-lifecycle/), where they resolve to this module by folder.

The code follows the model: a write records `derived_from`, the versions of the records its record was worked out from, through the door ([the write's provenance in packages/naive/src/engine/program/run.ts](../../../../../packages/naive/src/engine/program/run.ts#L344-L346)), and the versions come from what the task read ([`basedOnOf`](../../../../../packages/naive/src/engine/program/run.ts#L353-L355)). That is rule 1 of [8.2](../../run-lifecycle.md#82-an-output-records-the-input-versions-it-was-computed-from). Rules 2 and 3 are design only: no code compares those versions with the inputs as they are now, and no write raises the re-run request.

## Files

| File | Holds |
|---|---|
| [`Staleness.tla`](Staleness.tla) | The model: the shown state is derived on read or a stored flag, a change raises one re-run request, and a stale output always has its request open |
| `st-design.cfg`, `st-norequest.cfg`, `st-noversions.cfg` | In [`../run-lifecycle/`](../run-lifecycle/): design holds; stored-flag freshness and stale with no request each break |
