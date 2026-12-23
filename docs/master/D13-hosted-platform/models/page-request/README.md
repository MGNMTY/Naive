# Page request model

Up: [D13, the hosted Naive platform](../../README.md)

One request at the passkey page: a command line asks for it, a page answers it, and the command line collects a session. A thief learns the page's address, or the address and the code. The rules are in [One request at the passkey page](../../signing-in.md#one-request-at-the-passkey-page).

| File | Holds |
|---|---|
| [`PageRequest.tla`](PageRequest.tla) | Rules `OnlyTheirs`, `OneSession` and `AddressIsNothing` |
| `design.cfg` | Holds: 13 distinct states, a new account, and the thief has both the address and the code |
| `design-again.cfg` | Holds: 5 distinct states, the same thief and an account that has a passkey |
| `design-address.cfg` | Holds: 9 distinct states, a new account, and the thief has the address alone |
| `nocode.cfg` | Breaks `AddressIsNothing` in 2 states: the address alone opens the page, and a program on the same computer can read it from the list of processes |
| `noquestion.cfg` | Breaks `OnlyTheirs` in 3 states: a passkey made on the page counts at once |
| `twice.cfg` | Breaks `OneSession` in 6 states: the answer does not close the page, and a session is handed out twice |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/page-request design.cfg
```

Not modelled: a person who is talked into touching their own passkey for somebody else's request. The page says which computer it lets in, and the code is asked for. Nothing else stops it.

## The code it is held to

- [The code is not in the address](../../../../../packages/hosted/src/accounts/accounts.ts#L146), and [the page opens with both](../../../../../packages/hosted/src/accounts/accounts.ts#L282), the constant `TYPED`.
- [Only the first answer counts](../../../../../packages/hosted/src/accounts/accounts.ts#L190), the constant `HOLDSONCE`.
- [The yes or no at the command line](../../../../../packages/hosted/src/accounts/accounts.ts#L205), the constant `ASKS`.
- [The refusals on the running Naive platform](../../../../../packages/hosted/tests/refusals-test.ts).
