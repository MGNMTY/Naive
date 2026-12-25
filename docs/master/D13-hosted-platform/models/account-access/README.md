# Account access model

Up: [accounts and the list of businesses](../../accounts-and-businesses.md)

One person has one account, kept in D1, and belongs to one business, which keeps its own person pointer and session key on its own timeline. The business may remove them. They may sign out or erase the account. D1 can be put back once to any earlier point.

| File | Holds |
|---|---|
| [`AccountAccess.tla`](AccountAccess.tla) | Rules `NothingAfterRemoval`, `EndedStaysEnded`, `ErasedIsUnreadable` and `ErasedStaysGone` |
| `design.cfg` | Holds: all four rules, 175 distinct states |
| `trustlist.cfg` | Breaks `NothingAfterRemoval` in 3 steps: the person signs in, the business removes them, and a row in D1 still lets them in |
| `plainaddress.cfg` | Breaks `ErasedIsUnreadable` in 2 steps: the account is erased, and D1's 30 days of history still give the address |
| `oldsessions.cfg` | Breaks `EndedStaysEnded` in 4 steps: a session the person ended is open again after D1 is put back |
| `nosweep.cfg` | Breaks `ErasedStaysGone` in 4 steps: an erased account is back after D1 is put back |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/account-access design.cfg
```

Not modelled: several businesses for one account, a session key's own 12 hours, which [SessionKey.tla](../../../B12-authority-and-threat-model/models/keys/SessionKey.tla) covers, the loss of every passkey, which [KeyRecovery.tla](../../../B12-authority-and-threat-model/models/keys/KeyRecovery.tla) covers, and the minute a deleted key can still be read elsewhere.

## The code it is held to

- [A person's signature counts only with an active key the business holds](../../../../../packages/naive/src/core/identity.ts#L76), the action `Act` in the design.

Session keys, person pointers, accounts and the restore steps are not built.
