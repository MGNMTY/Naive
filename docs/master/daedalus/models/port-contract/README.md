# port-contract

Up: [the master design](../../../README.md)

The model of the one capability table of Daedalus's driving ports and the three bindings rendered from it: the command line, the Model Context Protocol server and the HTTP interface ([Daedalus's driving ports](../../driving-ports/README.md), [EE-424](../../../../decisions/EE-424.json)). The table gains and loses capabilities, each binding offers what it offers, the contract document is committed, and a consumer repository pins it. Each constant names one guard a config leaves out. At the step bound the model stutters through `Done`, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `NoDriftedBinding`, `ContractMatches`, `WriteNeverOverTheWire` and `PinnedStillAnswered` in 20 distinct states of 48 generated, depth 6 |
| handwritten.cfg | every binding renders its surface from the table | `NoDriftedBinding` breaks in 2 steps: a capability is in the table and in the committed document and in none of the three bindings. 2 generated, 2 distinct |
| nogate.cfg | the change that moves the table publishes the document | `ContractMatches` breaks in 2 steps: the committed contract lags the table on main. 2 generated, 2 distinct |
| writeoverwire.cfg | the writing capability is the command line's alone | `WriteNeverOverTheWire` breaks in 3 steps: a binding over the wire offers the write, so an agent lowers a shrink-only list itself. 7 generated, 6 distinct |
| removepinned.cfg | a capability goes only once no live pin names it | `PinnedStillAnswered` breaks in 4 steps: a consumer pins a contract version and the capability is then retired under it. 12 generated, 10 distinct |

Twenty distinct states is small, and that is the claim rather than a weakness: the design makes the table, the three bindings and the document move together, so there are few states they can be in. The hand-written shape breaks in two steps, and that is the measured reason it was rejected.

Not modelled: which capability, because the rules are about counts and not content; more than one consumer repository, because one is enough to break the rule; and the hash of a published member's text, which [the Interfaces view](../../interfaces/README.md) already models.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/port-contract design.cfg`.

## Where the code holds each action

- `HandWrite`, the shape the model rejects: [the command dispatch in the testing kit's entry](../../../../../packages/daedalus/src/testing/cli.ts#L81-L109) is a hand-written `if` per command, the only surface the kit has today, and there is no table behind it.
- `AddCapability` and `Publish`: not built. No capability table and no contract document exist, so nothing renders a binding from either.
