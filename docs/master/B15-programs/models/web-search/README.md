# web-search

Up: [the master design](../../../README.md)

The model behind [searching the web](../../searching-the-web.md). One search a task needs, the service the founder chose or Exa, which may be absent or turn the call down once, a month's limit, a harness that hands over links of its own, and a site that opens its page or refuses. The table of configurations is [on that page](../../searching-the-web.md#7-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/web-search ws-design.cfg`.

## Where the code stands on each action

- `Open` on a site that refuses: [the page is there, and the site does not let a program read it](../../../../../packages/naive/src/engine/program/sources.ts#L90-L92).
- `CannotRun`: [a task whose tool cannot be used does not begin](../../../../../packages/naive/src/engine/program/run.ts#L1117-L1121). It knows one tool today, the AI model.
- `Search` and `Finds`: [a fetch step says it fetched nothing](../../../../../packages/naive/src/engine/program/run.ts#L753).
- `Switches`, `Lapses`, `Settles`, the month's limit and the refusal of `HarnessHands`: not built.
