# Agreed together model

Up: [the shared kernel](../../README.md)

A contract is in force once every party it names has consented. The model asks whether the wording in force is the one each of them consented to. Its design is in [the door](../../door-and-entry-classes/README.md#a-change-to-what-a-person-approved).

| File | Holds |
|---|---|
| [`AgreedTogether.tla`](AgreedTogether.tla) | The rule `InForceIsAgreed` |
| `design.cfg` | Holds in 128 distinct states: a new wording clears the consents, a consent names the wording its signer read, and no one person changes what is in force |
| `lone.cfg` | Breaks `InForceIsAgreed` in 6 states: one person changes a contract in force, as they may what a person alone approved |
| `kept.cfg` | Breaks `InForceIsAgreed` in 6 states: a new wording leaves the consents already given |
| `unread.cfg` | Breaks `InForceIsAgreed` in 6 states: a consent counts for the wording that stands when it lands |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/agreed-together design.cfg
```

## The code it is held to

- [What named parties agreed to](../../../../../packages/kernel/src/door/content-change.ts#L53-L54) is no one person's to change, the action `Revise`.
- [An act names what its signer read](../../../../../packages/kernel/src/door/door.ts#L107-L108), the condition on `read` in `Consent`.
- Clearing the consents is the kind's own, as in [the contract Polity's walk uses](../../../../../packages/kernel/test/apps/polity/kinds.ts), the action `Reword`.
