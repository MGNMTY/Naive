# Vocabulary merge model

Up: [the shared kernel](../../README.md)

Two products merge their words into one executable model while lines already use them: no word means two things, and every line stays readable after a product is disabled. Its design is in [the vocabulary](../../vocabulary/README.md#the-kernels-class-term).

| File | Holds |
|---|---|
| [`VocabularyMerge.tla`](VocabularyMerge.tla) | The rules this model checks |
| `design.cfg` | Holds: Readable and OneMeaning, 340 distinct states |
| `nostore.cfg` | Breaks `Readable`: replay reads a line with today's vocabulary, so a line of a disabled product cannot be read |
| `noprefix.cfg` | Breaks `OneMeaning`: a product declares a word under another product's prefix |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/vocabulary-merge design.cfg
```

## The code it is held to

- [A product's word must carry its own prefix](../../../../../packages/naive/src/platform/graph/vocabulary-merge.ts#L15-L19), the `Offers` of `PREFIX`.
- [A vocabulary is stored once under its hash and a line is read with it](../../../../../packages/naive/src/platform/graph/vocabulary-merge.ts#L22-L26), the action `Write` and `ReadWith`.
