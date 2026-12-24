# Sealed lines model

Up: [the shared kernel](../../README.md)

A timeline in a folder puts one segment in the place of each full block of line files. Two writers work on the folder with no lock, and either may stop between any two steps. Its design is in [the timeline](../../timeline/README.md#archiving-old-segments).

| File | Holds |
|---|---|
| [`SealedLines.tla`](SealedLines.tla) | Rules `Bounded` (no more than one block of lines is ever without a segment), `Kept` (a line somebody was told of stays at its place) and `Grows` (the timeline only grows) |
| `design.cfg` | Holds in 638,130 distinct states, over blocks of two lines and a timeline of five |
| `sealafter.cfg` | Breaks `Bounded`: a writer seals after its line landed, stops before it does, and starts again, over and over |
| `nocheck.cfg` | Breaks `Kept`: a slow writer places its line where a sealed one was, does not look for the segment, and tells its sender the line landed |
| `clearfirst.cfg` | Breaks `Kept`: line files go before their segment is there, and the writer stops |
| `loosefirst.cfg` | Breaks `Kept`: a reader takes the line file a slow writer placed and not the segment |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/sealed-lines design.cfg
```

Not modelled: a segment somebody edits, which its signature shows, and a folder put back whole as it was earlier, which only a checkpoint kept outside the host shows.

## The code it is held to

- [A line is placed only after every full block before it has its segment](../../../../../packages/kernel/src/ports/timeline-files.ts), the actions `Seal`, `Clear`, `Place` and `Check`.
