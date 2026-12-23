# A person's passkeys model

Up: [B12 Authority and threat model](../../README.md)

The passkeys of one person, at the accounts and in two boxes that are founded and told of changes at any moment. The person begins with one passkey, may add two more and remove any, three changes in all. `atk` is a passkey of somebody else. The rules are in [part 5.5](../../white-box-details.md#a-persons-passkeys-across-their-boxes).

| File | Holds |
|---|---|
| [`PersonPasskeys.tla`](PersonPasskeys.tla) | Rules `OnlyTheirs`, `OneIsLeft`, `NeverStuck`, `SameAtTheEnd` and `RemovedIsOver` |
| `design.cfg` | Holds: all five rules, 955,188 distinct states |
| `believesfront.cfg` | Breaks `OnlyTheirs` in 3 states: a box takes an added passkey on the word of the Worker in front |
| `noquestion.cfg` | Breaks `OnlyTheirs` in 3 states: a passkey somebody else made on the page counts, because nobody is asked at the command line |
| `nolook.cfg` | Breaks `OneIsLeft` in 7 states: two passkeys each remove the other from two open pages, and none is left |
| `newestonly.cfg` | Breaks `NeverStuck` in 6 states: a box that was away is told the newest change alone, and knows neither passkey of it |
| `keylives.cfg` | Breaks `RemovedIsOver` in 9 states: a device goes on acting after the passkey that let it in was removed |
| `stolen.cfg` | Breaks `OnlyTheirs` in 3 states with every rule kept: whoever holds a passkey of the person lets their own in at one box |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B12-authority-and-threat-model/models/person-passkeys design.cfg
```

`stolen.cfg` is a gap and not a rule left out. The command line finds such a passkey after a change to the person's own, and says so. Nothing takes it out yet.

Not modelled: the ends of sessions at the accounts, the 12 hours of a device's key, and an account's limit of five passkeys.

## The code it is held to

- [A box checks each added passkey by one it has](../../../../../packages/naive/src/interfaces/hosted/judge.ts#L108), the constant `CHECKSBY` and the action `Tell`.
- [A new passkey counts after a yes at the command line](../../../../../packages/hosted/src/accounts/accounts.ts#L205), the constant `ASKS` and the actions `Yes` and `No`.
- [A removal looks again as it is written](../../../../../packages/hosted/src/accounts/passkeys.ts#L95), the constant `CHECKSNOW` and the action `Remove`.
- [A box is told every change it missed, in order](../../../../../packages/naive/src/interfaces/sign-up/in-boxes.ts#L114), the constant `JOURNAL`.
- [A box keeps its last passkey](../../../../../packages/naive/src/interfaces/hosted/judge.ts#L157), the rule `OneIsLeft`.
- [The cases on the running Naive platform](../../../../../packages/hosted/tests/passkeys-test.ts), one for each row above.
