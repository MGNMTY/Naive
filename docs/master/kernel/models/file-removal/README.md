# File removal model

Up: [the shared kernel](../../README.md)

Large files of one hosted executable model, each stored outside the host under the hash of its encrypted bytes. A put, a send that names the file and the removal of an unused file can overlap. A call outside can arrive after its sender gave up. The host can crash at any step, and its database can be put back once to any earlier point. Its design is in [hosts and executable models](../../hosts-and-boxes/README.md). Torian has not verified this model.

| File | Holds |
|---|---|
| [`FileRemoval.tla`](FileRemoval.tla) | Rule `FileIsThere`: every file a line names is stored, and nothing on its way will remove it |
| `design.cfg` | Holds: 256,944 distinct states, two lines and two encryptions of one content |
| `nonote.cfg` | Breaks `FileIsThere` in 8 states: a line lands while its file is being removed, because the append does not look at the host's note |
| `noask.cfg` | Breaks `FileIsThere` in 10 states: a host put back to a day before the removal still has the note, and takes a line that names the removed file |
| `nomark.cfg` | Breaks `FileIsThere` in 8 states: a removal that was given up is not marked outside, the content is put again under the same name, and the removal then arrives |
| `samename.cfg` | Breaks `FileIsThere` in 9 states: the same, because the put does not look at the mark |
| `together.cfg` | Breaks `FileIsThere` in 9 states: a put of the same host overlaps the removal, and the removal takes what was just put |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/file-removal design.cfg
```

Not modelled: that an unused file is removed in the end, which the tests check; and a line that reaches storage outside only after its host was put back and the file's 30 days ended.

## The code it is held to

- [An append refuses a file the host has no note of](../../../../../packages/kernel/src/ports/timeline.ts#L133-L134), the constant `CHECKNOTE`.
- [A send drops the note of a file that was marked](../../../../../packages/kernel/src/ports/timeline-shipping.ts#L115-L117), the constant `ASKMARK` and the action `Drop`.
- [A put passes over a marked name](../../../../../packages/kernel/src/ports/large-files.ts#L49-L58), the constants `NEWNAME` and `ONEATATIME` and the action `Put`.
- [A removal takes the note, marks the file, then removes it](../../../../../packages/kernel/src/ports/large-files.ts#L62-L72), the constant `MARKFIRST` and the actions `Leave`, `Mark`, `Remove` and `Again`.

Each bug path is a test in [`large-files-cases.ts`](../../../../../packages/kernel/src/ports/large-files-cases.ts).
