# Projections and reads: search by meaning and by words

Up: [Projections and reads](README.md)

State: design of 2026-12-23. Torian has not verified it, and it is not built. What runs today is [`memory-search.ts`](../../../../packages/naive/src/engine/memory-search.ts), which matches words over a digital worker's memory and the takeaways of closed meetings.

A person or an agent types a question in any language and gets the records that answer it, whatever language they are written in. The index behind that answer is a projection. It is worked out from the records, it is safe to delete, and it never decides what is true or what a reader may see. What it shares with a lookup by a declared field, the fold, the states, the keys and the deadline of an erasure, is in [the view](README.md#what-lookups-and-the-search-index-share).

Which record types are searched is on [the storage needs page](../../B7-ownership-and-master-records/storage-needs.md#2a-what-a-record-type-is-searched-by). Which model reads the text, and who allows it, is in [Models and AI](../../D3-models-and-ai/README.md#2d-text-that-leaves-to-be-searched-by-meaning). Where the index is kept, with the measurements and the comparison with a rented vector store, is beside [the hosted Naive platform](../../D13-hosted-platform/beside-the-readme.md#where-a-search-index-is-kept).

## What the index holds

An executable model has one index. It holds passages.

| A passage's part | What it is |
|---|---|
| place | the record type, the id, the field and the number of the piece, so a hit can be read again |
| digest | the hash of the text the passage was cut from |
| words | that text in lower case and in one Unicode form (NFKC), for matching words |
| vector | a list of numbers that stands for the text's meaning; empty until the model answers, and always empty for a field searched by words only |

- **The unit is a passage, never a whole record.** One declared text field gives one passage, with the record's title in front. A field longer than 1,200 characters is cut at a paragraph or a sentence. A section of a master record is a record here, because it is [a node of its own](README.md#a-section-of-a-master-record).
- **A file is searched through the record that names it**, when its type is plain text, Markdown or HTML. Reading text out of a PDF or a picture is not designed.
- **A document rendered from records is not indexed.** Its text is already in the index, from the records it reads.
- The index follows the last shipped line, as every reader does, so it never holds something that a restore removes.
- The index is not on the timeline, not in the shipped lines, not in an archive and not in an export. After any of them is used, it is built again.

Passages are packed 256 to a block, and a block is encrypted before it is stored. A stored vector is as private as its text: a published attack got 92% of 32-token texts back word for word from their vectors ([Morris and others, 2023](https://arxiv.org/abs/2310.06816), read 2026-12-23).

**What it is not for.** Near duplicates of an argument are found by shared terms and one question to the judge, and vectors stay out of that until the volume needs them ([the argument graph](../../B6-decisions/argument-graph.md)). That stands.

## The service

```ts
/** In a record type's module: `needs: { searched: {...} }`. A type that declares nothing is never in the index. */
export interface Searched<T> {
  /** Text fields searched by words and by meaning. Their text goes to the model, once a person has allowed it. */
  readonly meaning?: readonly TextPath<T>[];
  /** Text fields searched by words only. Their text never leaves. */
  readonly words?: readonly TextPath<T>[];
}

export interface SearchShape {
  readonly search: (ask: Ask, reader: Reader) => Effect.Effect<Found, SearchFailed>;
}
export interface Ask { readonly text: string; readonly types?: readonly RecordHandle[]; readonly limit: number }
export interface Found {
  readonly hits: readonly Hit[];
  /** Whether meaning was used, and why not: nobody allowed it, the model did not answer, or the index cannot be opened yet. */
  readonly meaning: "used" | "not allowed" | "no answer" | "building";
  /** The last line the index has read, and the last shipped line. */
  readonly through: number;
  readonly head: number;
}
export interface Hit { readonly record: Live; readonly field: string; readonly text: string; readonly by: "words" | "meaning" | "both" }
```

`Live` is the live case of [`RecordAt`](README.md#the-records-service). The door gives the `reader`; a caller cannot name one. `search` writes nothing.

### How an answer is made

1. The question's text goes to the model that made the serving generation's vectors, and comes back as a vector. If nobody allowed that, or the model does not answer in two seconds (a setting of the host), the search goes on with words alone and says so.
2. Every passage of a type the reader may read is compared: its vector with the question's vector, and its words with the question's words. A word of the question matches where a word of the passage starts with it, which is today's rule. In a script written without spaces, it matches anywhere.
3. The two lists are joined by rank. A passage scores 1 / (60 + its place) in each list, added up ([reciprocal rank fusion](https://doi.org/10.1145/1571941.1572114)). So an invoice number is found by its words, and a question in Spanish finds a note in German by its meaning.
4. Each hit, best first, is read again through `Records` as the reader. A record that is erased, gone, changed since the passage was cut, or closed to this reader is left out. Reading stops at the limit, which is 50 at most, or after 200 candidates.
5. The text shown is the text just read. The answer never says how many hits were left out.

## The index's life

The state is worked out from the index's own rows and the timeline on every read. Nobody sets it, so it is a checkpoint's kind of state and not a node.

```ts
export interface Generation { readonly key: KeyId; readonly model: string; readonly cut: number; readonly since: number; readonly through: number; readonly waiting: number }
export interface IndexRows { readonly serves: Generation; readonly beside: Generation | null }
/** `erasure` is the last erasure line on the timeline. It is unfinished while the serving generation's `since`, the line it started at, is before it. */
export const stateOf: (rows: IndexRows, shipped: number, erasure: number) => "building" | "ready" | "behind" | "rebuilding" | "erasing";
```

```mermaid
stateDiagram-v2
  [*] --> building: the first searched record
  building --> ready: every passage is in, up to the last shipped line
  ready --> behind: a line changes a searched field
  behind --> ready: the changed passages are in
  ready --> rebuilding: another model, or another way to cut
  behind --> rebuilding: another model, or another way to cut
  rebuilding --> ready: the new generation lacks nothing and takes over
  building --> erasing: a person is erased
  ready --> erasing: a person is erased
  behind --> erasing: a person is erased
  rebuilding --> erasing: a person is erased (the rebuild is dropped)
  erasing --> ready: the cleaned copy takes over, the old key is deleted
  erasing --> behind: the same, with changes still waiting
  erasing --> building: one hour has passed, the old key is deleted anyway
  ready --> building: the host was put back, and the key is gone
```

| State | What a search answers | Ends when |
|---|---|---|
| building | what is in so far, with `through` behind `head` | every passage is in |
| ready | everything the reader may read | a line changes a searched field |
| behind | everything, except that a changed passage is left out until it is in again | the changes are in |
| rebuilding | from the old generation, whole | the new one lacks nothing |
| erasing | everyone but the erased person | the cleaned copy takes over, or one hour passes |

A changed passage is found by its words as soon as its line is read, because that needs no model. Its meaning follows when the model answers. When the model does not answer, the passage waits, and an alarm asks again after one minute, doubling up to one hour.

## The rules

Each rule closes one bug path of [models/search-index](../models/search-index/README.md).

| # | Rule | Without it |
|---|---|---|
| 1 | A hit is read again through `Records` before it is shown. The index's own text is never shown. | `noreread.cfg`: a search returns an erased person's text |
| 2 | The hit is read as the reader, with the reader's own access, and what is left out is not counted. | `noaccess.cfg`: a helper sees the owner's record |
| 3 | A vector that comes back from the model is kept only when its generation still exists and its record is unchanged and not erased. | `latewrite.cfg`: a passage about an erased person is written after the erasure |
| 4 | An erasure starts a new generation under a new key. It holds a copy of every passage whose record is still live. No text goes to the model again. Then the old key is deleted. | `keepkey.cfg`: an older copy of the host's database still opens |
| 5 | An erasure drops a rebuild that is under way, and the rebuild starts again after it. | `rebuildkept.cfg`: the half-built generation keeps the person's passage |
| 6 | An erasure has one hour here. After that the old key is destroyed even with no copy, and the index is built again from the records. | `nodeadline.cfg`: a copy that keeps failing leaves the person readable for good |
| 7 | An unfinished erasure is worked out from the timeline, not remembered by the host. | `forgeterase.cfg`: a host put back to before the erasure takes the line back and does not clean the index |
| 8 | All of an index's keys are in one entry of the key store, the one that holds the lookups' keys too. Each time the host wakes, it compares the entry with its own rows, and writes it again without any key the rows do not name. | `keyleft.cfg`: the key of a generation the host has forgotten stays, and opens an older copy |
| 9 | A question is read by the model of the generation that serves. | `mixedmodels.cfg`: numbers of two models are compared, and the order of the hits means nothing |
| 10 | A new generation takes over only when it lacks nothing. | `swapearly.cfg`: the index says it is ready and records are missing |

Rule 8 came out of the model. The first draft deleted each old key as its generation was replaced, and TLC found the path where the host no longer knows that a generation existed.

## Runtime view

### A helper asks in Spanish about a case written in German

```mermaid
sequenceDiagram
  actor H as Helper
  participant D as Door
  participant I as Search index (ready)
  participant M as Embedding model (outside)
  participant R as Records
  H->>D: search "la prensa pierde aceite"
  D->>I: the question, with the helper as reader
  I->>M: the question, contact details taken out
  alt the model answers in time
    M-->>I: a vector
  else no answer in two seconds
    Note over I: go on with words alone
  end
  I->>I: compare every passage the helper's types allow, join the two lists
  loop best first, until the limit
    I->>R: get(case, 118) as the helper
    R-->>I: live, unchanged, readable (case/118: resolved)
  end
  I-->>H: case 118, its text as it is now, found by meaning, read through line 1040 of 1040
```

| Step | Node and state | What can go wrong | What happens then |
|---|---|---|---|
| ask | the index: ready | the helper may not read cases | cases are not compared at all |
| read the question | the index: ready | the model does not answer | words alone, and `meaning` says "no answer" |
| read again | `case/118`: resolved | the record changed a moment ago | the hit is left out, and the index is behind until the new passage is in |
| read again | `case/97`: closed to the helper | the helper may not read it | it is left out, and nothing says so |

End state: the helper reads the record itself, never a copy, and nothing was written.

### A record changes, and its passage follows

1. Line 1041 changes the resolution of `case/118` and is shipped. The index is behind.
2. The index cuts the field again and stores the new words. The old vector goes. The case is found by its words from here on.
3. The passage's text, with contact details and staff names taken out, goes to the model.
4. The vector comes back. The record is unchanged, so the vector is kept (rule 3). The index is ready.

Failure: the model is down for a day. The passage waits and is asked for again. End state: search by words is whole, `through` says how far meaning has read, and no act was held up.

### Failure scenario: a person is erased while their text is with the model (TLC bug path of models/search-index)

A passage of `customer/31` is with the model. The person asks to be erased, the owner signs, and line 1042 is on the timeline. The index is erasing and copies what is left into a new generation. Then the vector comes back. Without rule 3 it is written into the new generation, under a key that stays (`latewrite.cfg`, 5 states). With it, `Records` answers `Erased` and the vector is dropped. End state: the index is ready, and no key that is left opens a passage about the person.

### Failure scenario: a host is put back after an erasure (TLC bug path of models/search-index)

The host's database is saved, the person is erased, and an operator puts the database back. The host takes back its shipped lines, the erasure among them. A host that only remembered "erasing" in its own rows has forgotten it (`forgeterase.cfg`, 6 states). In the design the erasure line is later than the serving generation, so the index reads as erasing and cleans itself again. If the old key was already deleted, the saved rows cannot be opened, and the index is built again. End state: the same as if the host had never been put back.

### Failure scenario: a forgotten generation (TLC bug path of models/search-index)

A rebuild starts under key 2 and takes in a passage about a person. The host is put back to before the rebuild, so its rows name only key 1. The person is then erased. Key 1 is replaced, and key 2, which no row names, still opens the rebuild's rows in the database's history (`keyleft.cfg`, 8 states). No line was written in between, so the timeline alone cannot show that anything is missing. With rule 8 the host sees key 2 in the entry as it wakes, and writes the entry again with key 1 alone. End state: every key that exists is one the index is using.

## What erasure reaches, and what it does not

- **From the erasure line on**, no search shows the person's text, because every hit is read again.
- **Within the hour, in practice in about a second**, no copy of the index opens, old copies of the host's database included. Copying 51,200 passages took 0.4 seconds ([measured](../../D13-hosted-platform/beside-the-readme.md#where-a-search-index-is-kept)).
- **The index follows `Records` and goes no further.** A person's name inside someone else's record is under that other key, so it stays, in the record and in the index alike. That is a limit of [erasing one person's data](../../D13-hosted-platform/keys-and-erasure.md#what-an-erasure-does-not-reach), not of search. The index is one step of [the whole walk](../../D13-hosted-platform/keys-and-erasure.md#3-erasing-a-person), and the person is told only when every step is done.
- **Text already sent to the model cannot be called back.** What a model's host keeps is one of the things a person weighs when allowing it.

## How we know it finds the right thing

- **A test set per language pair.** An invented business, with 200 questions whose answers are known. Each question is asked in nine languages (Arabic, Chinese, English, French, German, Hindi, Japanese, Portuguese, Spanish), and each answer is written in one of them. It holds no customer's text.
- **The measure** is how often the right record is in the first ten, for each pair of languages, beside the same measure for words alone.
- **The rule.** A model, a way to cut or a way to round the numbers goes into use only when no language pair does worse than today's. A person sets the line for the first one.
- **The model is watched.** Five fixed sentences are read by the model at each build and once a day. When their vectors move, the provider has changed the model under the same name, and the index is rebuilt.
- **The index is checked.** `checkSearch`, like `checkState`, cuts 200 passages again from the records and reports each one whose digest differs.
- The text of a question is kept in no log and no trace. What is counted is how many searches ran, how many found nothing and how many ran without meaning.

None of this has been run. The choice of the first model rests on its published languages and price, not on our own test.

## The eight aspects

| Aspect | Choice |
|---|---|
| Structure | One index for each executable model, inside its own host. Blocks of 256 passages, in one or two generations. No new record type and no node kind. |
| Behavior | Five states, worked out on read. The rules are the table above, checked by [models/search-index](../models/search-index/README.md). |
| Function | `search(ask, reader)` gives hits, how far the index has read, and whether meaning was used. |
| Effects | The model is called through Effect's `EmbeddingModel`. The index's blocks and its key entry are the only things written. |
| Derivation | Every passage is worked out from a record, and the whole index can be deleted at any time. |
| Authority | A reader sees what `Records` lets that reader see. Only a person allows text to go to a model, and only a person erases. |
| Observation | `through` and `head` on every answer, `checkSearch`, the five fixed sentences, and the test set. |
| Purpose | Anyone in the business finds what it already knows, in their own language, and nobody finds what they may not read. |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Its definition changes while it is in use: a new model or a new way to cut is a second generation, and the old one serves until the new one lacks nothing ([rules](#the-rules) 9 and 10) |
| 2 | answered | Something it read changes: the passage's digest no longer matches, so the hit is left out and cut again ([how an answer is made](#how-an-answer-is-made)) |
| 3 | answered | What starts it: a shipped line that changes a searched field, a person who allows a model, or an alarm for a passage that waits. A search starts nothing |
| 4 | answered | An input is missing: with no permission or no model, search is by words. With no key, the index is built again |
| 5 | answered | An outside party answers late or never: a late vector is checked before it is kept (rule 3), and a passage with no vector is found by its words |
| 6 | answered | The same event arrives twice: a passage is stored by its place, so a second vector for it replaces the first |
| 7 | answered | An answer is wrong, and how that is caught: `checkSearch` for the index, the test set for the model, the fixed sentences for a model changed in silence ([how we know](#how-we-know-it-finds-the-right-thing)) |
| 8 | answered | What bounds its cost and time: every search compares every passage, 0.27 seconds at 51,200, and a finding is raised at 50,000 ([measured](../../D13-hosted-platform/beside-the-readme.md#where-a-search-index-is-kept)) |
| 9 | answered | What leaves and cannot be undone: the text of passages and questions that goes to the model, under a person's yes and after the text is cleaned ([Models and AI](../../D3-models-and-ai/README.md#2d-text-that-leaves-to-be-searched-by-meaning)) |
| 10 | answered | Two of it run at once: the host is one actor. A search, a rebuild and an erasure take turns between blocks, and a generation takes over in one storage transaction |
| 11 | answered | It is ended part way: a rebuild or a copy cut short is a generation that never served, and it is dropped or continued on waking (rules 5 to 8) |
| 12 | answered | Who may act on it: a person allows the model and signs an erasure. Nobody writes a passage by hand |

## Open work

- The declaration, the index, the service and `checkSearch` (not built).
- Duplicate companies and people at an import. [The outside boundary](../../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) says an embedding model proposes them and points to Models and AI for how, and nothing there says how. The same model could serve it; it is not designed here.
- The test set, and a run of it on the candidate models before one is chosen for good (not built).
