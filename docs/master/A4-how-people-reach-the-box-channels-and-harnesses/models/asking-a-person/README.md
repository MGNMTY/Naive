# asking-a-person

Up: [the master design](../../../README.md)

The model behind [talking with a harness](../../talking-with-a-harness.md). One question to one person, two harness windows that open and close, a setting that answers in the person's place, and a stranger who holds the link. The table of configurations is [on that page](../../talking-with-a-harness.md#10-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/A4-how-people-reach-the-box-channels-and-harnesses/models/asking-a-person ap-design.cfg`.

What each action stands on in the code:

- `SignIn`: [only a person connects a tool](../../../../../packages/naive/src/engine/kinds/connection.ts#L108).
- Every other action: not built.
