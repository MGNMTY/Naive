# founder-email

Up: [the master design](../../../README.md)

The model behind [email for a founder](../../email-for-a-founder.md). One guest, one invitation and one reminder, a founder who edits the draft, answers by hand or connects another account, and a guest who may say no at any time. The table of configurations is [on that page](../../email-for-a-founder.md#10-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/C5-channels-activities-conversations-identity-and-con/models/founder-email em-design.cfg`.

What each action stands on in the code:

- `Switch`: [a revoked connection stays revoked, and a new one is declared](../../../../../packages/naive/src/engine/kinds/connection.ts#L111).
- `Approve`: [`permitMail`](../../../../../packages/naive/src/engine/connections/gmail.ts) keeps the person's yes to the hash of the draft they saw.
- `Send`, for its guards `EXACT` and `SAMEBOX`: `sendMail` beside it sends only the draft the yes covers, over the connection the yes names.
- Every other action: not built.
