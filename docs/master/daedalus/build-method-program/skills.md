# Our skills beside pstack

A page of [the build method as a program](./README.md).

A session loads two plugins at its start: pstack says how to work, and Daedalus says what a finished design must contain.
The skills are in `packages/daedalus/skills/` and the draft command is `node packages/daedalus/src/checks/check-draft.ts <file>` ([EE-527](../../../decisions/EE-527.json)).

```mermaid
flowchart LR
  start["Startup instructions"] --> pstack["pstack plugin: poteto-mode"]
  start --> way["Daedalus plugin: daedalus, the way in"]
  way --> skill["The instruction the step needs"]
  skill --> draft["A draft, in any folder"]
  draft --> check["check-design runs the draft command"]
  rules["The rules the checks on docs/master use"] --> check
  check -->|"findings"| draft
  check -->|"none, and what is still open is named"| person["A person reads it and agrees or not"]
```

Gap table: covered by [the view's table](README.md#gap-table).
