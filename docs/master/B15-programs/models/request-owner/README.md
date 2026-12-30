# Request owner model

The model of [whom a request asks](../../what-an-action-sets-off.md#whom-a-request-asks) (EE-484, condition AE-11). A program misses a record and waits. Its one request goes to the record type's owner, the lowest common ancestor of the writers, and only the owner's program answers it. With several writers the owner is above every program, so the request waits there until a person starts one of them.

`Asked` with `Ask` set to `owner` is [`askedFor`, the one program that writes the type or none](../../../../../packages/naive/src/engine/action-effects.ts#L123-L126), and [each edge of a request goes to it](../../../../../packages/naive/src/engine/action-effects.ts#L135-L144). [`request-owner-test.ts`](../../../../../packages/naive/src/engine/request-owner-test.ts) runs the shapes as cases. The request itself, with one node per missing record, is modeled in [ImportRequest](../../../B8-inputs-import-fail-request/models/import-request/ImportRequest.tla).

## Files

| File | Holds |
|---|---|
| [`RequestOwner.tla`](RequestOwner.tla) | The model: one missing record starts at most one program, two programs never write it at once, and a waiting program always has a request, a need or a person behind it |
| `ro-design.cfg`, `ro-one.cfg`, `ro-unowned.cfg` | Hold: three writers, one and none |
| `ro-every.cfg` | Breaks `RunsCapped`: asking every writer starts three programs for one record |
| `ro-race.cfg` | Breaks `OneWriter`: under a higher cap, two of them write the record at once |
| `ro-silent.cfg` | Breaks `NeverSilent`: a request with no single program to answer is dropped, and the program waits with no reason given |
