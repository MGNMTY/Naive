# Vocabulary

Up: [The shared kernel](../README.md)

The vocabulary is the set of words an executable model's kinds may use: stages, standing, causes, edge kinds, actors and refusal reasons. A word belongs to the kernel only when every product needs it with the same meaning. Any other word belongs to the product that needs it and carries its prefix (`naive:period-closed`, `daedalus:realizes`). Agreed by Torian on 2026-12-22 at 04:02Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv87mrzjwX2QGZsQHhqM9Kyik`). One open, checked vocabulary per executable model takes the place of the closed unions `machine.ts` had.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel of the machine's words |
| Layer (MOF) | M2 for the kernel's words; M1 for each product's words |
| Platform (MDA, relative) | Independent of every product and every store; white box specific to the Effect platform (`Schema`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition; the words are in operation |
| Verification method | inspection by Torian (the rule, 04:02Z); analysis: [models/vocabulary-merge](../models/vocabulary-merge/VocabularyMerge.tla) (design holds in 340 distinct states, `nostore.cfg` and `noprefix.cfg` break) |
| Evidence | `packages/kernel/src/vocabulary/kernel-words.ts`, `packages/naive/src/platform/graph/naive-words.ts` and `packages/daedalus/src/words.ts` |
| Encoded as schema | `Vocabulary` in `packages/kernel/src/vocabulary/vocabulary.ts` and `Word` in `word.ts` beside it, Effect Schema |
| Implemented | the kernel's words, the schema, the merge, Naive's and Daedalus's words, and the rule that holds a kind to them |
| Sources | [EE-300](../../../decisions/EE-300.json), [EE-353](../../../decisions/EE-353.json) (extension ids `<extension>:<id>`), [EE-491](../../../decisions/EE-491.json); Torian 2026-12-22 04:02Z |
| Fold pass | new view of 2026-12-22, verified by Torian 2026-12-23 05:14Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv839kRLfZJy8YZiFP2JgBr9S`), who said yes to the question whether he verifies it with the five rules of [EE-525](../../../decisions/EE-525.json) in, and did not say he read it line by line |
| Serves | FD1 (stateful objects on one graph) |

## Stakeholders and concerns

- **Torian.** No product's word leaks into the kernel, and no product edits the kernel to add a word.
- **Product authors.** Declare a word once, with its meaning and, for an edge, its propagation rule, and use it in their kinds.
- **The door and replay.** Never meet a word the executable model does not know.
- **Verifiers.** The Lean model reads causes and edges as data, so a new product word needs no new proof.

## Context

```mermaid
flowchart TD
  KV[Kernel words] --> BV[The executable model's vocabulary]
  NV[naive: words] --> BV
  DV[daedalus: words] --> BV
  PV[polity: words, later] --> BV
  BV --> REG[Kind registry: a kind may use only the executable model's words]
  BV --> PROP[Propagation: edge rules come with edge words]
  BV --> DOOR[Door: actor and refusal words]
```

## Black box

### Purpose

Provided: every product can say what it means without a second interpreter. Required: each product states, per word, the meaning and why no kernel word already says it.

### Function

Provided: one operation, merge the kernel's words with the words of each product the executable model enables, refusing a clash. Input: word declarations. Control: the prefix rule. Output: the executable model's vocabulary. Mechanism: Effect `Schema`.

### Authority

Provided: a product's words enter an executable model only when that product is enabled in the executable model, which is a person's act (the extension gate of EE-353). Required: nothing else; a word itself decides nothing.

### Behavior

Provided: a word, once in an executable model, is never removed while a timeline line uses it; it is retired instead and stays readable. Required: none. A word's life is active, deprecated, retired (`packages/kernel/src/vocabulary/word.ts`); retired is the last state.

### Structure

The kernel's words (agreed 04:02Z):

| Group | Kernel words | Moves to a product |
|---|---|---|
| Stages | absent, proposed, open, done, gone | none |
| Standing and weights | sound, note, impaired, down | none |
| Refusal reasons, why an agent may not fire an event | door-elsewhere, person-originates, grants-reach, wrong-party | none |
| Refusal rules, what a receipt says when a line does not move | no-event, no-row, guard, authority, frozen, append-only, never-widens, no-end, extension-off, draft-answered, rejected, withdrawn, id-reused, subject-moved, unknown-kind, unsigned, key-inactive, word-retired, too-large, erased, unknown-person, rate-limited, replay-differs-same-version | the rules of a product's own records, such as `naive:target-acceptance` |
| Principals | person, agent, system | the `worker` actor's role moves to `naive:` |
| Causes | upstream, blocked, result-missing, stale, expired, overdue, orphaned, hole, deprecated, unsupported, anomaly, held, suspect, run-failed | `naive:period-closed`, `naive:unowned`, `naive:undecided` |
| Edge kinds | contains, instance-of, requires, promises, derives, supersedes, on, relates, inheres-in, member-of, started, participates-in | `naive:feeds`, `naive:cites`, `naive:binds`, `naive:decides`, `naive:follows`, `naive:accountable`, `naive:affects`, `daedalus:realizes`, `daedalus:uses` |
| System actors | clock, door, projector, sync, cleanup, runner, release | `naive:judge`, `naive:evaluator`, `naive:monitor`, `naive:evidence`; Daedalus declares `daedalus:healer` and `daedalus:learner` |

Four of these words (`suspect`, `run-failed`, `runner`, `release`) joined the agreed list on 2026-12-23 ([EE-525](../../../decisions/EE-525.json)), because the kernel's own views use them. The kernel runs side effects and relays messages itself, and each run is a node ([durable work](../durable-work/README.md#side-effects)), so `runner` fires a run's events and `run-failed` is what a failed run brings. `suspect` marks the lines a stolen connector key signed ([the door](../door-and-entry-classes/README.md#connector-keys)). `release` is the host's release check, which moves a pin with no person when nothing replays differently ([EE-518](../../../decisions/EE-518.json)).

A word shared by two products stays with the product that declared it first, and the other imports it by name. It moves into the kernel only by a decision once every product needs it (`undecided` is the likely first, when Polity's decisions arrive).

### Derivation

Provided: the executable model's vocabulary is derived from the kernel plus the enabled products. Each distinct vocabulary it has had is stored once in the executable model, keyed by its hash, the first time a line carries that hash, so replay can read a line with the words it had; the current one is never stored apart from that. Required: none.

### Effects

Provided: building a vocabulary fails with a tagged error (`VocabularyClash`, `UnknownWord`), never a throw. Required: none.

### Observation

Provided: the executable model's vocabulary hash goes into every timeline line's envelope with the table version, so a reader knows which words a line was written with. Required: none.

## White box

### Purpose

`none: a word carries no goal`.

### Function

Bound to `packages/kernel/src/vocabulary/vocabulary.ts` (`merge`).

### Authority

Bound to `packages/naive/src/platform/graph/admit.ts` (the `extension-off` gate of EE-353, which already refuses an event of a kind whose extension the executable model has not enabled).

### Behavior

A word is a node with a life: `active -> deprecated (names its successor) -> retired` (`packages/kernel/src/vocabulary/word.ts`, tested in `vocabulary-test.ts` beside it). The door admits a new line with an active word, admits one with a deprecated word with a cause, and refuses one with a retired word. A line is never rewritten: an old line with a deprecated or retired word reads through its successor, forever. An executable model pins one kernel version, and enabling a product whose kernel range excludes it is refused ([the kernel version an executable model pins](../releases-and-consumers/README.md#the-kernel-version-an-executable-model-pins)).

#### Node

A node is a stateful thing's position in the graph. [What a node is](./what-a-node-is.md) gives the test, the five forms that are not nodes, the four categories of a kind, the three edge words that came with them, and how code finds a stateful thing nobody declared ([EE-519](../../../decisions/EE-519.json)).

#### The kernel's class term

What the kernel runs is an executable model: a model of one system of interest whose nodes, events, edges and authority read the same way in every product ([EE-512](../../../decisions/EE-512.json)). "Box" is Naive's proper name for the executable model of one business it hosts, a Naive word, never a kernel word.

#### Moving a word into the kernel

A product word that every product needs moves into the kernel by one kernel release: the kernel declares the bare word, and the product's word is deprecated with the kernel word as its successor. Old lines that say `naive:undecided` read as `undecided`; new lines are written with the bare word.

#### Generated forms

From one vocabulary the kernel generates, per executable model (the kernel's words and its enabled products' words): the Lean inductive types the model reads (`CauseKind`, `EdgeKind` and the rest) into the generated Lean folder, so the model's causes are never a closed list written by hand; and a JSON Schema of every word, published with each kernel release, which a product in another language validates against.

### Structure

Bound to `packages/kernel/src/machine/words.ts` (`SystemId`, `CauseKind` and `EdgeKind`, the kernel's words and those each product adds to `WordTypes`), `packages/kernel/src/machine/machine.ts` (`RefuseRule`, `Stage`, `Weight`) and `packages/kernel/src/machine/propagate.ts` (`edgeRules`: an edge word brings its rule). The schema is `Vocabulary` in `packages/kernel/src/vocabulary/vocabulary.ts`, and the kernel's words with their meanings and edge rules are `KERNEL_WORDS` in `kernel-words.ts` beside it. Naive declares its words in `packages/naive/src/platform/graph/naive-words.ts`, and Daedalus in `packages/daedalus/src/words.ts`.

### Derivation

Bound to `packages/naive/src/platform/extensions/extension.ts` (`qualify`, the prefix rule that already exists for extension kinds).

### Effects

Bound to `packages/kernel/src/vocabulary/vocabulary.ts`, which declares both errors beside the merge that raises them.

### Observation

Each line carries the vocabulary hash and kernel version it was written under ([the timeline](../timeline/README.md#structure)), so replay reads it with the words it had.

## Relationships

- **part-of:** [the shared kernel](../README.md).
- **refines:** the Structure face of [Purpose and context](../purpose-and-context/README.md).
- **uses:** the extension gate and `qualify` of EE-353.
- **verify:** `kindProblems` in `machine.ts` holds each kind to its vocabulary: the systems that fire its events, its refusal reasons and the edges it reads. A cause a kind raises is held by its type (`CauseKind`).

## Runtime view

### Daedalus adds its healer

```mermaid
sequenceDiagram
  actor Torian
  participant D as Daedalus package
  participant V as Vocabulary merge (kernel)
  participant R as Kind registry (kernel)
  D->>V: declares daedalus:healer (system actor), daedalus:check-failing (cause)
  Torian->>R: enables Daedalus in the executable model (signed act)
  R->>V: merge kernel words with naive: and daedalus: words
  V-->>R: the executable model's vocabulary, hash v
  R->>R: register daedalus kinds; kindProblems checks each uses only words in v
  R-->>Torian: registered
```

### Failure scenario: a clash (TLC bug path of models/vocabulary-merge, noprefix)

Daedalus declares `naive:held`. Without the prefix rule (`noprefix.cfg`, 6 states) both products write lines with that word, and it means two things. The merge (`packages/kernel/src/vocabulary/vocabulary.ts`, `merge`) refuses it with `VocabularyClash` because the prefix is not Daedalus's own, and no kind of Daedalus registers. End state: the executable model's vocabulary unchanged.

### Failure scenario: a disabled product's lines (TLC bug path of models/vocabulary-merge, nostore)

Naive is enabled, a line uses `naive:held`, and Naive is disabled. If replay read the line with today's vocabulary (`nostore.cfg`, 9 states), the word would be unknown. The vocabulary was stored under its hash when the line first carried it (`storeOnce`), so replay reads the line with its own words (`wordsFor`). End state: every line readable.

### Failure scenarios: a stateful thing the graph misses or miscounts (TLC bug paths of models/node-test)

1. A field named `level` changes twice. A check that finds conditions by field name lets it merge unseen (`nameonly.cfg`, 4 states). The history pass finds it by its two facts.
2. One listed exception gets a kind and a new one takes its place on the list (`countonly.cfg`, 3 states). The list is compared by name.
3. A party becomes a customer by changing its kind, and its history stays under the old id (`kindchange.cfg`, 3 states). A kind is for life, and the customer role is its own node.
4. A person leaves and their role stays live (`noinhere.cfg`, 2 states). `inheres-in` ends the role with its bearer.
5. A record is exported and the copy becomes a second node (`pathid.cfg`, 2 states). Identity is the key.
6. The last reader goes and the node ends with nobody retiring it (`unreadends.cfg`, 2 states). Only a person's retire act ends it.

## Models

| Model | Rule | Holds | Breaks |
|---|---|---|---|
| [models/node-test](../models/node-test/NodeTest.tla) | every stateful thing is found, keeps one id, and ends only with its bearer or a person's act | `design.cfg`, 11,664 states | `nameonly.cfg`, `countonly.cfg`, `kindchange.cfg`, `noinhere.cfg`, `pathid.cfg`, `unreadends.cfg` |
| [models/vocabulary-merge](../models/vocabulary-merge/VocabularyMerge.tla) | no word means two things; every line reads with the words it was written with | `design.cfg`, 340 states | `nostore.cfg`, `noprefix.cfg` |

## Quality

Maintainability after [ISO/IEC 25010](ref:iso-iec-25010): adding a product word changes only that product's package, measured by the files a word's pull request touches (target: none under the kernel).

## Standards

The prefix follows the extension ids of EE-353. Words follow EE-014: an established term with its standard meaning first, checked through the EE-095 term engine. The categories of a kind come from [Basic Formal Ontology](ref:bfo). A person who disagrees with a word's meaning raises it in the product's pull request that declares the word, not at run time.

## Decisions

| Decision | Enforcer |
|---|---|
| [EE-498](../../../decisions/EE-498.json) the vocabulary rule (Torian 04:02Z) | the merge's `VocabularyClash`, and the `kindProblems` rule |
| [EE-525](../../../decisions/EE-525.json) four more kernel words: suspect, run-failed, runner, release | the kernel's own views use them |
| [EE-519](../../../decisions/EE-519.json) what a node is, the category of a kind, three edge words | [models/node-test](../models/node-test/NodeTest.tla) |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: a word deprecated while lines use it is admitted on a new line with a cause, a retired word is refused on a new line, and an old line reads through the successor; a vocabulary that changes when a product is enabled or disabled never changes how an old line reads, because each line is read with the vocabulary stored under its hash ([VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 2 | answered | Something it read changes: a product is disabled after its words were written; replay reads each line with the vocabulary stored under the line's hash, never today's, so every line stays readable ([VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 3 | answered | What starts it, and can it start itself: the merge runs when a person enables or disables a product in the executable model, a signed act; no word enters by itself ([VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [extension-install-test.ts](../../../../packages/naive/src/engine/kinds/extension-install-test.ts)) |
| 4 | answered | An input is missing: an event of a kind whose product the executable model has not enabled is refused at the door with `extension-off`, so no line carries a word the executable model lacks ([extension-install-test.ts](../../../../packages/naive/src/engine/kinds/extension-install-test.ts)) |
| 5 | answered | A person or outside party answers late or never: nothing in the merge waits on a person; until a person enables a product, its words are not in the executable model's vocabulary and the door refuses its kinds' events ([extension-install-test.ts](../../../../packages/naive/src/engine/kinds/extension-install-test.ts)) |
| 6 | answered | The same event arrives twice: the same products give the same vocabulary hash in any order, and storing a vocabulary twice is storing it once ([vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: a product that declares a word outside its own prefix is refused by the merge with `VocabularyClash`, so no word means two things ([VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 8 | answered | What bounds its cost and time: the merge reads each declared word once and runs only when a product is enabled or disabled, and each distinct vocabulary is stored once under its hash, so storage grows with the vocabularies an executable model has had, not with its lines ([vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: a line written with a word, which carries its vocabulary hash into every export; so a word is never removed, only retired, and an old line reads through its successor forever ([vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 10 | answered | Two of it run at once on the same thing: two products enabled together merge to the same vocabulary in either order, and neither can declare a word under the other's prefix ([VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 11 | answered | It is ended, cancelled or retired part way: a product disabled while lines use its words leaves those lines readable, and a retired word is final, refused on new lines and read on old ones ([VocabularyMerge.tla](../models/vocabulary-merge/VocabularyMerge.tla), [vocabulary-test.ts](../../../../packages/kernel/src/vocabulary/vocabulary-test.ts)) |
| 12 | answered | Who may act on it, and who decides: only a person enables, upgrades, disables or retires a product, and with it the product's words; a word moves into the kernel only by a decision once every product needs it ([extension-install-test.ts](../../../../packages/naive/src/engine/kinds/extension-install-test.ts)) |

## Open work

- Move the `worker` actor out of the machine's `Actor` and into Naive (not built).
- Hold a kind to the vocabulary of the executable model that registers it, not to Naive's (not built).
- Generate the Lean types and the published JSON Schema from the vocabulary (not built).
