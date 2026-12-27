# web-search

Up: [the master design](../../../README.md)

The model behind [searching the web](../../searching-the-web.md). One search a task needs, the service the founder chose or Exa, which may be absent or turn the call down once, a month's limit, a harness that hands over links of its own, and a site that opens its page or refuses. The table of configurations is [on that page](../../searching-the-web.md#7-model).

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/web-search ws-design.cfg`.

## Where the code stands on each action

- `Open` on a site that refuses: [the page is there, and the site does not let a program read it](../../../../../packages/naive/src/engine/program/sources.ts#L122-L124).
- `CannotRun`: [a task whose tool cannot be used does not begin](../../../../../packages/naive/src/engine/program/run.ts#L1178-L1179), and [a search is ready when its service is one Naive knows](../../../../../packages/naive/src/engine/program/run.ts#L1173).
- `Search` and `Finds`: [a run makes each search once and keeps what came back](../../../../../packages/naive/src/engine/program/run.ts#L786-L795).
- `Switches`: [a person's answer writes their service into the settings](../../../../../packages/naive/src/engine/program/run.ts#L1363-L1368).
- `HarnessHands`: [an agent's own links are refused](../../../../../packages/naive/src/engine/prerequisites.ts#L684-L691).
- `Settles`: [a run that waits on our own search tries it again](../../../../../packages/naive/src/engine/program/run.ts#L1483-L1486).
- `Lapses` and the month's limit: not built.
