# Mail of one day model

Up: [D13, the hosted Naive platform](../../README.md)

What one day's sign-in codes are spent on while somebody asks for as many as they can. The day is 14 codes and three hours long, and the numbers stand to each other as the live ones do. The rules are in [Who gets a sign-in code](../../signing-in.md#who-gets-a-sign-in-code).

| File | Holds |
|---|---|
| [`MailDay.tla`](MailDay.tla) | Rules `WithinTheDay`, `AccountsAreServed`, `FoundersAreServed` and `MoreOpens` |
| `design.cfg` | Holds: all four rules, 105 distinct states, the flood comes from one network |
| `manynetworks.cfg` | Holds: every rule but `FoundersAreServed`, 23,877 distinct states, the flood comes from six networks |
| `founderswait.cfg` | Breaks `FoundersAreServed` in 5 states with every rule kept: six networks take what is open, and a new founder waits for the next hour |
| `onepool.cfg` | Breaks `AccountsAreServed` in 15 states: nothing is kept for people who have an account |
| `atonce.cfg` | Breaks `MoreOpens` in 15 states: the whole share of new addresses is open from the first hour, and one flood takes the day's |
| `noahead.cfg` | Breaks `FoundersAreServed` in 5 states: a network that asked already takes all that is open |
| `countsrefused.cfg` | Breaks `FoundersAreServed` in 5 states: refused requests are counted, so asking on uses up the share |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/mail-day design.cfg
```

`founderswait.cfg` is a gap and not a rule left out: the limits bound what many networks can take in an hour, and do not tell a founder from them.

Not modelled: the limit on one address, the wide network around a place, and the end of the day.

## The code it is held to

- [The numbers](../../../../../packages/hosted/src/accounts/limits.ts#L25), which the constants of the model stand for.
- [One statement looks at every count and adds to all or to none](../../../../../packages/hosted/src/accounts/limits.ts#L62), the constant `FREE` and the rule `WithinTheDay`.
- [The share of new addresses, and the half of it](../../../../../packages/hosted/src/accounts/limits.ts#L87), the constants `KEEPS`, `OPENS` and `FIRSTAHEAD`.
- [The cases on the running Naive platform](../../../../../packages/hosted/tests/limits-test.ts).
