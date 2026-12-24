# IdeaSlot

`IdeaSlot.tla` checks the slots of one idea profile, the `idea-slot` node kind of [B5](../../README.md#7-idea-slots-what-a-person-confirms). Each action is pinned to the code it models:

- `Read` is the `read` event, which anyone may send, [in the kind's events](../../../../../packages/naive/src/engine/kinds/idea-slot.ts#L75-L80). It lands only from empty or unconfirmed, [the two read rows](../../../../../packages/naive/src/engine/kinds/idea-slot.ts#L81-L83), so a confirmed slot has no read row (`ConfirmedHasNoRead`).
- The `quoted` and `sure-enough` guards are `QuoteGuard` and `SureGuard`, [the kind's guards](../../../../../packages/naive/src/engine/kinds/idea-slot.ts#L91-L101).
- `PersonSets`, `PersonConfirms` and `PersonClears` are the person's three acts. An agent's attempt at any of them is refused with `person-originates`, [the `persons` helper](../../../../../packages/naive/src/engine/kinds/idea-slot.ts#L60), which is `AgentConfirmRefused`.

Configs: `design.cfg` and `chart.cfg` hold. `agentconfirms.cfg`, `overwrite.cfg`, `unquoted.cfg` and `unsure.cfg` each switch one guard off and break one rule. B5 lists the results.
