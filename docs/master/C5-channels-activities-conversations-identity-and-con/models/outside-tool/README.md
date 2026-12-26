# outside-tool

Up: [the master design](../../../README.md)

The model behind [reaching an outside tool](../../reaching-an-outside-tool.md). One change a step makes and one event that comes back, a vendor that forgets a key after a day, a lost answer, a call that lands late, a message sent while Naive is down, and a founder who ends the connection. The table of configurations is [on that page](../../reaching-an-outside-tool.md#9-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/C5-channels-activities-conversations-identity-and-con/models/outside-tool ot-design.cfg`.

What each action stands on in the code:

- `Refuse`: [a connection may be reached only while it is connected](../../../../../packages/naive/src/engine/kinds/connection.ts#L55-L56).
- `Revoke`: [a connected or failing connection is revoked, and nothing moves out of revoked](../../../../../packages/naive/src/engine/kinds/connection.ts#L118).
- Every other action: not built.
