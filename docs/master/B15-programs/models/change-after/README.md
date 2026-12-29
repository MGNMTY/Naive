# change-after

Up: [the master design](../../../README.md)

The model behind [when something changes after the hand-over](../../what-an-action-sets-off.md#when-something-changes-after-the-hand-over) (EE-654). A record was handed on, and what it rests on changes up to three times. The process that made the record asks for a look at it, and the later process looks and closes the request, or a person turns it down. The later process may stop at any point and start over.

| Config | Guard left out | Result |
|---|---|---|
| ca-design.cfg | none | holds in 450 distinct states |
| ca-older-words.cfg | a request is closed only on the words the work was done from | `AnsweredWasLookedAt` breaks in 7 steps: a second change is said in the request while the work is under way, and the request is closed with nobody having looked at it |
| ca-asked-once.cfg | a change after a settled request is asked for in a new one | `NoneMissed` breaks: a person turned the first request down, and the next change is asked for nowhere |
| ca-nobody.cfg | somebody closes requests of this type | `Settles` breaks: the request is raised and stays open for good |

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/change-after ca-design.cfg`.

## Where the code holds each action

- `Raise` and `Reword`: [the two tasks of the process that made the record](../../../../../packages/naive/src/engine/program/change-after.ts#L57).
- `Read` and `Close`: [the later process closes only what the task that did the work had read, as it read it](../../../../../packages/naive/src/engine/program/change-after.ts#L87), and [the program runner refuses the close when the words changed since](../../../../../packages/naive/src/engine/program/acts.ts#L115).
- `Closer`: [the check on programs refuses a type nobody closes](../../../../../packages/naive/src/checks/check-programs.ts#L332).

## Runtime view: a requirement changes after its cost estimate was handed on

```mermaid
sequenceDiagram
  participant A as Run A, the maker (workflow-run)
  participant D as Record door
  participant B as Run B, the later process (workflow-run)
  Note over A: a requirement the estimate rests on changed
  A->>D: request for a change (absent to requested)
  D->>B: the request starts run B
  B->>D: read the request and the estimate
  Note over A: a second requirement changed
  A->>D: say it in the same request (requested)
  B->>D: change the estimate
  Note over B: the words it worked from are no longer the request's, so it closes nothing
  D->>B: the request's newer words start the later process again
  B->>D: change the estimate
  B->>D: close the request (requested to answered)
```

- **Person decisions.** None here. Where no later process changes such records, a person is asked in place of run B, and their yes closes the request. A person may also reject or withdraw the request at any time.
- **Bug path `ca-older-words.cfg`.** Run B closes the request on the words it read. The second requirement is said in a closed request, and the estimate never meets it.
- **Bug path `ca-asked-once.cfg`.** The founder turned the first request down. The next change finds a request by that name on record, and is asked for nowhere.
- **Bug path `ca-nobody.cfg`.** No process and no owner's question closes the request, so it stays open whatever anyone does.
- **End state.** Each change was said in a request, and each request marked answered was looked at with its newest words.
