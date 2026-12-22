# Seen by signer model

Up: [the shared kernel](../../README.md)

A person signs an act naming `seen`, the sequence of the subject they read. Every append of an act compares `seen` with the subject's sequence now; when it moved, the act is refused `SubjectMoved` and goes back to the person, and the door judges again on its own only when something else moved. Its design is in [the door](../../door-and-entry-classes/README.md#compare-and-append-at-the-models-head).

| File | Holds |
|---|---|
| [`SeenBySigner.tla`](SeenBySigner.tla) | The rules this model checks |
| `design.cfg` | Holds: ApprovedWhatWasRead, 15 distinct states |
| `judgedagain.cfg` | Breaks `ApprovedWhatWasRead`: the door judges the signed act again after an amend, approving a version nobody read |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/seen-by-signer design.cfg
```

## The code it is held to

- [An act whose subject moved since its signer read it is refused](../../../../../packages/naive/src/platform/graph/compare-append.ts#L19-L22), the choice in `Admit`.
