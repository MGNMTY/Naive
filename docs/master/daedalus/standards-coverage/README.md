# Standards coverage: every element of the standards Daedalus rests on has a home

Up: [Daedalus](../README.md)

Naive holds APQC's framework to one rule: every element has exactly one home, and a check fails on a gap ([EE-337](../../../decisions/EE-337.json)). Daedalus holds its own standards to the same rule. This view says which standards, what one element record holds, how the index is built without the paid texts, the element's lifecycle, and the two checks. Settled on 2026-12-17 ([EE-403](../../../decisions/EE-403.json)): Torian agreed to treat Daedalus's standards as Naive treats APQC's framework and not to buy the texts yet; the backbone, tailored conformance and citation by id were settled on the thread's recommendation while he was away, and wait for his review.

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel, Daedalus's standard |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform and of the Naive platform |
| Stage (ISO/IEC/IEEE 15288) | architecture definition |
| Verification method | analysis: [model/Coverage.tla](./model/Coverage.tla), TLC 1.7.4 |
| Evidence | [model](./model/Coverage.tla), [chart](./model/chart.mmd) |
| Encoded as schema | no |
| Implemented | partly: catalog records, the cited-references test, the citation check, the 15288 process index and the coverage check are built; the 42010 concept index and the element-coverage node kind are not built |
| Sources | Daedalus standards design, 2026-12-17 |

## Stakeholders and concerns

- Torian: nothing counts as covered until a person has read the standard and signed it off.
- An agent writing a view: where a reference goes, and which check tells it the reference is placed.
- A reader of the public repository: no copyrighted standard text is stored here.

## Design

### Which standards, and in which role

| Role | Standard | Why |
|---|---|---|
| Backbone: every process indexed and homed | ISO/IEC/IEEE 15288:2023 | Its processes are the work Daedalus does. Its organizational project-enabling processes are the groundwork: life cycle model management, infrastructure management, portfolio management, human resource management, quality management and knowledge management. |
| Metamodel: every concept indexed and homed | ISO/IEC/IEEE 42010:2022 | What an architecture description holds. Daedalus is an architecture description framework in its terms. |
| Cited, mapped where they overlap the backbone | 12207, 42020, 42030, 15289, 24748-1, 29148, 25010, ArchiMate 3.2, SysML v2 and KerML | Each overlap with 15288 gets one home and a map line, not a second index. A cited standard gets its own index only when a view first needs one of its elements. |
| Vocabulary | ISO/IEC/IEEE 24765 (SEVOCAB, free) | Term checks read it before a term is coined (EE-014). |

Daedalus claims tailored conformance to 15288, as its tailoring annex allows: every process is either performed or set aside with a reason from a fixed list.

### One element record

```json
{
  "id": "iso15288:2023/6.2.1",
  "level": "process",
  "title": "Life cycle model management process",
  "definition": "Our own sentence for what the process is for, never the standard's wording.",
  "home": { "kind": "view", "ref": "daedalus/build-method-program" },
  "sources": ["sebok", "nasa-se-handbook"],
  "agreement": "confirmed",
  "text": "not-held"
}
```

- `level` is process, outcome, activity or task for 15288, and concept for 42010.
- `home` is a view folder, a Daedalus element, or `{ "kind": "not-applicable", "reason": <class> }`. The classes are out of scope for the system of interest, performed by an outside party, and merged into another process. A reason outside the list fails.
- An element we add is numbered under its parent, such as `iso15288:2023/6.2.1.N1`.
- `agreement` is `confirmed` when two or more free sources give the same id and title, and `single-source` otherwise.
- `text` is `not-held` until a person checks the element against the standard's text, then `checked` with the date.

### Building the index without the texts

Torian is not buying the texts until the company has capital (2026-12-17 10:17Z). The index holds ids, titles, counts and our own definitions, which are facts, from free sources: the ISO Online Browsing Platform previews (contents, clause titles, terms and definitions), SEBoK, the NASA Systems Engineering Handbook, the DoD Systems Engineering Guidebook and SEVOCAB. A script builds the index, and a person reviews it before it lands. Nobody downloads a text through someone else's institutional access. Each standard's catalog record says "coverage unproven" while any of its elements says `not-held`.

## Partition

- The catalog record of each standard stays in Naive's standards catalog, [`packages/naive/src/terms/standards/`](../../../../packages/naive/src/terms/standards/README.md). It is the one identity of the standard.
- The coverage index lives in Daedalus, at [`packages/daedalus/src/standard/coverage/<standard>.json`](../../../../packages/daedalus/src/standard/coverage/iso-iec-ieee-15288.json), because Daedalus owns the standard for a complete architecture ([EE-392](../../../decisions/EE-392.json)). Each index file names its catalog record's id.
- Single sources (papers, books, laws) stay reference records in `packages/naive/src/records/layers/knowledge/references/references.json`.

## Interfaces

- A view cites a record by a link whose target is `ref:<record id>`, such as `[Gallai 1967](ref:gallai-1967-transitiv-orientierbare-graphen)`.
- A standard record names the views that cite it in `used_by.views`. A reference record names them as `view:<folder>` in `informs`.

## Records and kinds

The element record above, and the catalog's standard and reference records. An element becomes a node of an `element-coverage` kind once the graph holds Daedalus's standard: not built.

## Lifecycle (model checked)

One element of the index, checked by TLC over every order of steps:

```mermaid
stateDiagram-v2
  s0: Not indexed
  s1: Indexed, no home
  s2: Homed, coverage unproven
  s3: Homed, text read
  s4: Signed off
  [*] --> s0
  s0 --> s1: a free source lists it
  s1 --> s2: we give it a home or a tailoring reason
  s2 --> s3: a person reads the text
  s3 --> s4: a person signs off
```

The design config, [design.cfg](./model/design.cfg), holds the three rules: a signed-off element has a home (`SignedMeansHomed`), its text was read (`SignedMeansTextRead`), and a home needs at least one source (`HomeNeedsEvidence`). TLC reached 17 states.

## Runtime view: a view cites a new paper

```mermaid
sequenceDiagram
  actor Agent as Agent (a design thread)
  participant View as docs/master/<view>/README.md
  participant Rec as references.json (knowledge layer)
  participant Check as citations.ts (node test.ts)
  actor Torian
  Agent->>View: writes "Gallai (1967)" with no ref link
  Agent->>Check: quick-check runs
  Check-->>Agent: C4 fails: a detected citation with no link
  Agent->>Rec: drafts a record (reference-placement skill), informs view:<view>
  Agent->>View: links ref:gallai-1967-transitiv-orientierbare-graphen
  Agent->>Check: reruns
  Check-->>Agent: C1, C2 and C3 pass
  Agent->>Torian: pull request with the record's stance
  Torian-->>Agent: adopts or rejects
```

Failure path: an agent adds the citation to the baseline instead of writing a record. The baseline only shrinks, so C4 fails the growth. End state: the view links the record, the record names the view, and the baseline is no longer.

A second failure path is the model's bug config, [skipread.cfg](./model/skipread.cfg), where sign-off does not wait for the text. TLC breaks `SignedMeansTextRead` in three steps: a free source lists the element, we give it a home, and a person signs it off. K4 below is the guard.

## Models

- [model/Coverage.tla](./model/Coverage.tla) with [design.cfg](./model/design.cfg) (holds) and [skipread.cfg](./model/skipread.cfg) (breaks `SignedMeansTextRead`).

## Quality

- Each check is pure over the files it reads, so its test breaks each rule on an in-memory copy.
- Both baselines only shrink, and `--fix` only lowers them.

## Standards

ISO/IEC/IEEE 15288:2023 (backbone and its tailoring annex), ISO/IEC/IEEE 42010:2022 (metamodel), ISO/IEC/IEEE 24765 (vocabulary). Their records are in the standards catalog.

## Decisions

- [EE-403](../../../decisions/EE-403.json): the backbone, the index, tailored conformance, citation by id, and the purchase waiting on capital.
- [EE-337](../../../decisions/EE-337.json): the same rule for APQC's framework, which this view follows.

## The checks

### The coverage check

[`coverage.ts`](../../../../packages/daedalus/src/standard/coverage.ts), modeled on `check-pcf-elements.ts` and run by `node test.ts` (`node packages/daedalus/src/standard/coverage.ts [--root <dir>] [--complete] [--json] [--fix]`):

- K1 an element id is unique and its parent (the id less its last number) is in the index;
- K2 every element has a home, a not-applicable reason from the fixed classes (`out-of-scope`, `outside-party`, `merged`), or a line in the baseline;
- K3 a home names a view folder that exists, and the index names a catalog record;
- K4 a standard's record drops "Coverage unproven" only when every element says `checked` and the index carries a person's `signed_off`.

`--complete` fails on every element with no home, whatever the baseline says. Today's gaps are in [`coverage.json`](../../../../packages/daedalus/src/standard/coverage.json), a baseline that only shrinks, and `--fix` lowers it. The check runs on the free-source index now and tightens as texts are read: nothing in it changes.

### The 15288 index today

[`iso-iec-ieee-15288.json`](../../../../packages/daedalus/src/standard/coverage/iso-iec-ieee-15288.json) holds clause 6, its four groups and its 30 processes (35 elements). The ids and titles come from the publisher's free preview of the 2023 contents and agree with a second source, except two titles the second source gives in their 2015 wording (human resource management, system architecture definition), which are marked `single-source`. 26 elements have a home: 22 in a view and 4 set aside (the agreement group and its two processes are out of scope; human resource management is done by an outside party). Nine processes have no home yet: risk management, configuration management, information management, measurement, system analysis, validation, operation, maintenance and disposal. Every element says `not-held`, so the 15288 record keeps "Coverage unproven".

### The citation check

[`citations.ts`](../../../../packages/daedalus/src/citations.ts), run by `node test.ts` (`node packages/daedalus/src/citations.ts [--root <dir>] [--json] [--fix]`). A view is the nearest folder under `docs/master` that holds a README.md, and the check reads every `.md` file under `docs/master`, outside fenced blocks and code spans:

- C1 every `ref:` link resolves to a standard record or a reference record;
- C2 that record names the citing view (`used_by.views` for a standard, `view:<folder>` in `informs` for a reference);
- C3 a record that names a view is linked from that view, and the view exists;
- C4 a citation the detector finds with no link fails unless it is in [`citations.json`](../../../../packages/daedalus/src/citations.json), which only shrinks; a listed one no longer found is stale, and `--fix` lowers the list. The detector uses `check-adopted.ts`'s patterns (ISO, IEC and IEEE numbers, WCAG, OWASP, RFC) in every sentence, and adds author-year citations such as `Simon (1962)` and `Kunz and Rittel, 1970`.

The views link all 42 record-view pairs the catalog names today. The list starts at 147 unlinked citations, most of them the 42010 and 15288 names in view headers.

[`cited-references-test.ts`](../../../../packages/naive/src/terms/standards/cited-references-test.ts) already checks C2 and the view's existence for the 56 references cited on 2026-12-17.

## Gap table

Not applicable: this view adds no node kind yet. The `element-coverage` kind gets its gap table when it is designed.

## Open work

- Give the nine unhomed 15288 processes a home or a reason, and index 42010:2022's concepts: roadmap item `daedalus-standards-coverage`.
- Buy the core texts (15288, 42010, 15289, 12207, 29148, 42020): roadmap item `standard-texts`, which waits on capital.
