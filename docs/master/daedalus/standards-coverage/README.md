# Standards coverage: every element of the standards Daedalus rests on has a home

Up: [Daedalus](../README.md)

Naive holds APQC's framework to one rule: every element has exactly one home, and a check fails on a gap ([EE-337](../../../decisions/EE-337.json)). Daedalus holds its own standards to the same rule. This view defines which standards Daedalus rests on, what one element record holds, how the free-source index is built without copyrighted texts, the element-coverage lifecycle, and the coverage and citation checks ([EE-403](../../../decisions/EE-403.json)).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel, Daedalus's standard |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform and of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [model/Coverage.tla](./model/Coverage.tla), TLC 1.7.4 |
| Evidence | [model](./model/Coverage.tla), [chart](./model/chart.mmd), tests `packages/daedalus/src/standard/coverage-test.ts`, `packages/daedalus/src/citations-test.ts`, `packages/naive/src/terms/standards/cited-references-test.ts` |
| Encoded as schema | no |
| Implemented | partly: catalog records, the cited-references test, the citation check, the 15288 process index and the coverage check are built; the 42010 concept index and the element-coverage node kind are not built |
| Sources | Daedalus standards design, 2026-12-17 ([EE-403](../../../decisions/EE-403.json)), [EE-337](../../../decisions/EE-337.json), [EE-392](../../../decisions/EE-392.json), [EE-457](../../../decisions/EE-457.json), [EE-458](../../../decisions/EE-458.json); Torian approved this view's recommendations on 2026-12-19 at 11:32Z, recorded as EE-457 and EE-458 |
| Serves | Every Daedalus and Naive design view that cites an outside standard or reference, and every release that will claim tailored conformance to [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) once the text is bought and read |
| Binds | [The architecture standard](../architecture-standard/README.md), [Aspects and registry](../aspects-and-registry/README.md), [Purpose and context](../purpose-and-context/README.md), [Build readiness](../../D11-build-readiness/README.md) |

## Stakeholders and concerns

- **Torian (founder and owner of the standard):** Nothing counts as covered until a person has read the actual standard text and signed it off. No money is spent on paid standards texts until the company has capital.
- **An agent or engineer writing a design view:** Needs one unambiguous place to put a standard or paper reference, one citation syntax (`ref:<id>`), and deterministic checks that tell them immediately if a citation or standard element is unplaced.
- **A reviewer or auditor:** Needs coverage of [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) to be machine-checked and shown as unproven until the texts are read, with every tailoring exclusion restricted to an explicit reason class.
- **A reader of the public repository:** Needs assurance that no copyrighted standard text is stored, copied, or ingested through institutional credentials.

## Context

Standards coverage sits at the metamodel boundary of Daedalus. Every design view in `docs/master/` cites standards and literature from Naive's catalog (`packages/naive/src/terms/standards/` and `packages/naive/src/records/layers/knowledge/references/references.json`), while Daedalus owns the coverage indexes (`packages/daedalus/src/standard/coverage/<standard>.json`) and the two enforcement checks (`coverage.ts` and `citations.ts`) that run on every test pass.

```mermaid
flowchart LR
  Views["Design views (docs/master/**/README.md)"] -->|ref:id links| Citations["citations.ts (C1-C4)"]
  Catalog["Standards catalog (packages/naive/src/terms/standards/*.json)"] --> Citations
  Refs["Reference records (references.json)"] --> Citations
  Index["Coverage indexes (packages/daedalus/src/standard/coverage/*.json)"] --> Coverage["coverage.ts (K1-K4)"]
  Catalog --> Coverage
  Views --> Coverage
  Person["Human reviewer"] -->|reads text and signs off| Index
```

### Which standards, and in which role

| Role | Standard | Why |
|---|---|---|
| Backbone: every process indexed and homed | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) (2023) | Its processes are the work Daedalus does. Its organizational project-enabling processes are the groundwork: life cycle model management, infrastructure management, portfolio management, human resource management, quality management and knowledge management. |
| Metamodel: every concept indexed and homed | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) (2022) | Defines what an architecture description holds. Daedalus is an architecture description framework in its terms. |
| Cited, mapped where they overlap the backbone | 12207, 42020, 42030, 15289, 24748-1, 29148, 25010, ArchiMate 3.2, SysML v2 and KerML | Each overlap with 15288 gets one home and a map line, not a second index. A cited standard gets its own index only when a view first needs one of its elements. |
| Progress of work | OMG Essence 1.2 | Decided in [EE-727](../../../decisions/EE-727.json): named beside 15288 as the standard for how work progresses. No formal Essence conformance level is claimed. |
| Vocabulary | [ISO/IEC/IEEE 24765](ref:iso-iec-ieee-24765) (SEVOCAB, free) | Term checks read it before a term is coined (EE-014). |

Daedalus claims no conformance to 15288 or 42010. Both are cited sources, indexed from free material, with coverage unproven ([EE-733](../../../decisions/EE-733.json)). Tailored conformance to 15288 stays the aim: every process is either performed or set aside with a reason from a fixed list. It may be claimed only after the company has bought the text, a person has checked every indexed element against it, and the index is signed off.

## Black box

### Purpose

Guarantee that every element of the standards Daedalus rests on has one explicit home or an allowed tailoring exclusion, that every standard or paper cited by a design view resolves bi-directionally to a catalog record, and that no standard is ever marked as proven covered until a person reads its text and signs it off.

### Function

Provided capabilities:

- **Element coverage indexing:** Map each standard element (process, outcome, activity, task, or concept) to one home (a view folder, a Daedalus element, or a fixed not-applicable reason class) with free-source provenance and agreement level.
- **Coverage verification (K1 to K4):** Validate unique element ids and parent chains (K1), home or allowed tailoring reason or shrink-only baseline entry (K2), valid home view paths and catalog linkage (K3), and the prohibition against dropping "Coverage unproven" until every element is checked against the text and signed off by a person (K4).
- **Citation verification (C1 to C4):** Validate that every `ref:<id>` link in `docs/master/` resolves to a catalog standard or reference record (C1), that the record names the citing view (C2), that every view named by a record actually links it back (C3), and that no new unlinked standard or author-year citations enter outside the shrink-only baseline (C4).

Required capabilities:

- **Standards catalog:** Canonical identity records for each standard (`packages/naive/src/terms/standards/`).
- **Knowledge references store:** Canonical records for papers, books and laws (`packages/naive/src/records/layers/knowledge/references/references.json`).
- **View tree:** Design views under `docs/master/` that declare homes and emit `ref:<id>` links.

### Authority

Only a person may mark an element as checked against the standard text (`text: "checked"`), sign off an index (`signed_off`), or adopt a new standard or reference record. Agents may draft free-source index entries, propose homes or tailoring reasons, add `ref:<id>` links, and lower shrink-only baselines with `--fix`. Nobody may store copyrighted standard text or download texts through another party's institutional access.

### Behavior

Every indexed element follows a monotonic five-state lifecycle verified by [Coverage.tla](./model/Coverage.tla):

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

Three invariants hold across every transition: a signed-off element has a home (`SignedMeansHomed`), a signed-off element has had its text read by a person (`SignedMeansTextRead`), and assigning a home or tailoring reason requires at least one source (`HomeNeedsEvidence`).

### Structure

One element record carries:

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

- `level` is `process`, `outcome`, `activity`, or `task` for 15288, and `concept` for 42010.
- `home` is a view folder (`{ "kind": "view", "ref": "<view>" }`), a Daedalus element, or `{ "kind": "not-applicable", "reason": "<class>" }` where `<class>` is one of `out-of-scope`, `outside-party`, or `merged`.
- An element we add is numbered under its parent, such as `iso15288:2023/6.2.1.N1`.
- `agreement` is `confirmed` when two or more free sources give the same id and title, and `single-source` otherwise.
- `text` is `not-held` until a person checks the element against the paid standard text and sets it to `checked`.

When the architecture graph holds Daedalus's standard, each element becomes a node of an `element-coverage` kind: not built.

#### Realization: a view claims the elements it carries out ([EE-492](../../../decisions/EE-492.json))

Daedalus is an enabling system in [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)'s sense, explained as the sum of its parts: its views are its parts, and each part carries out one or more 15288 processes. So the claim that a part carries out an element moves from the index to the part:

- A view lists the elements it realizes in its `interface.json`, as `"realizes": ["iso15288:2023/6.3.5"]`, the way a module's `module.json` names the views it realizes ([EE-354](../../../decisions/EE-354.json)). Any number of views may realize one element, and a view outside Daedalus's partition may realize one for Daedalus (Decisions realizes decision management).
- The index keeps each element and its tailoring reason and loses `home`: an element's homes are derived from the claims.
- On the graph, the claim is a declared `realizes` edge from the view's node to the element's node, the edge [the realizes model](../models/realizes/README.md) already governs.
- The element's realization is derived on every read: `tailored` (a reason sets it aside), `unrealized` (no live view claims it), `realized` (a designed or verified view claims it) or `built` (a built or done view claims it). It sits beside the text-read and sign-off lifecycle above, which does not change.
- A node for Daedalus as an enabling system contains every view in `docs/master/daedalus/`, and Daedalus's description is generated from the walk from that node to its views to the elements they realize.

The claims, the derived realization and the generated description are not built; today the index's `home` field is the only record.

The coverage check gains four rules when this is built:

| Rule | Fails when |
|---|---|
| R1 | A view claims an element no index holds |
| R2 | An element is both set aside and realized |
| R3 | An element is unrealized, not set aside and not on the shrink-only list in `coverage.json` |
| R4 | A view in Daedalus's partition realizes no element and gives no reason |

[element-realization](../models/element-realization/README.md) shows why the claim lives with the view and why R2 is needed.

### Derivation

Coverage status and citation findings are derived purely from the repository files on each check run, never cached as separate truth:

- The 15288 index currently holds clause 6, its four groups and its 30 processes (35 elements total): 26 have a home (22 in views, 4 set aside as `out-of-scope` or `outside-party`) and 9 remain unhomed in the shrink-only baseline.
- Whether a standard's catalog record may drop "Coverage unproven" is derived directly from every element's `text` field and the index's `signed_off` field.
- Both shrink-only baselines (`coverage.json` and `citations.json`) derive their lowered state deterministically via `lowered()`, removing resolved entries and never adding new ones.

### Effects

- Reading views, catalog records, reference records, and coverage indexes is read-only during normal check runs.
- Running either check with `--fix` writes only the corresponding shrink-only baseline JSON file, and only when the new baseline is strictly a subset of the existing one.
- No network calls are made during coverage or citation checks; free-source indexing is an explicit offline script step reviewed by a person before merge.

### Observation

- `coverage.ts` exits 0 on pass, 1 on any K1 to K4 finding or stale baseline entry, and 2 on an unreadable file, with optional `--json` machine output and `--complete` mode that ignores the shrink-only baseline.
- `citations.ts` exits 0 on pass, 1 on any C1 to C4 finding or stale baseline entry, and 2 on an unreadable file, with optional `--json` output.
- Each standard catalog record surfaces "Coverage unproven" in its `note` field until K4 is satisfied.

## White box

### Purpose

Separate canonical standard identity (kept in Naive's catalog so both products share one identity per standard) from Daedalus's coverage indexes and pure Effect checks so coverage and citation invariants run identically in local tests and CI. Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/citations.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

### Function

- `packages/daedalus/src/standard/coverage.ts` exports pure functions `parentOf`, `findings`, and `lowered`, plus Effect programs `readInput` and `checkCoverage` enforcing K1 to K4.
- `packages/daedalus/src/citations.ts` exports pure functions `viewOf`, `detect`, `findings`, and `lowered`, plus Effect programs `readInput` and `checkCitations` enforcing C1 to C4.
- `packages/naive/src/terms/standards/check-adopted.ts` exports `PATTERNS`, `ALIASES`, `scan`, `refused`, and `checkAdopted`, whose regex patterns `citations.ts` reuses for unlinked citation detection.
- `packages/naive/src/terms/standards/cited-references-test.ts` verifies C2 and view existence for the catalogued references.
- When encoded as a graph node kind, `element-coverage` will define an Effect `Schema` contract and statechart transition table in `packages/daedalus/src/standard/` (not built). Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/citations.ts`, `packages/naive/src/terms/standards/check-adopted.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`.

### Authority

- K4 in `packages/daedalus/src/standard/coverage.ts` inspects the index's `signed_off` field and every element's `text` field before permitting a catalog record to drop "Coverage unproven"; no automated script may write `signed_off` or `text: "checked"`.
- Pull request review by a person enforces that free-source index updates carry no copied copyrighted prose and that new standard/reference records reflect a human stance. Binding: `packages/daedalus/src/standard/coverage.ts`, `docs/decisions/EE-403.json`.

### Behavior

- `coverage.ts` runs `readInput` via `Effect.fn("daedalus.coverage.readInput")` to load all JSON files under `packages/daedalus/src/standard/coverage/`, all catalog records under `packages/naive/src/terms/standards/`, the set of view folders under `docs/master/`, and `coverage.json`, then passes the immutable `Input` to pure `findings(input)`.
- `citations.ts` runs `readInput` via `Effect.fn("daedalus.citations.readInput")` to scan every `.md` file under `docs/master/` outside fenced code blocks and inline code spans, builds the view map via `viewOf`, runs `detect` for unlinked citations, and passes the immutable `Input` to pure `findings(input)`.
- State transitions for `element-coverage` follow `Coverage.tla` (`SourceAgrees`, `GiveHome`, `Tailor`, `ReadText`, `SignOff`, `Done`) and will be enforced as typed Effect state transitions once the node kind is built (not built). Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/citations.ts`, `docs/master/daedalus/standards-coverage/model/Coverage.tla`, `tools/repos/effect/packages/effect/src/Effect.ts`.

### Structure

| Artifact | Path | Owner | Built |
|---|---|---|---|
| Standards catalog records | `packages/naive/src/terms/standards/*.json` | Naive (shared identity) | yes |
| Reference records | `packages/naive/src/records/layers/knowledge/references/references.json` | Naive knowledge layer | yes |
| 15288 process coverage index | `packages/daedalus/src/standard/coverage/iso-iec-ieee-15288.json` | Daedalus | yes |
| 42010 concept coverage index | `packages/daedalus/src/standard/coverage/iso-iec-ieee-42010.json` | Daedalus | not built |
| Coverage check and shrink-only baseline | `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/standard/coverage.json` | Daedalus | yes |
| Citation check and shrink-only baseline | `packages/daedalus/src/citations.ts`, `packages/daedalus/src/citations/` | Daedalus | yes |
| `element-coverage` node kind contract | `packages/daedalus/src/standard/element-coverage.ts` (proposed) | Daedalus | not built |

The TypeScript interfaces `Element`, `Index`, `Baseline`, and `Input` in `coverage.ts` and `Doc`, `Baseline`, and `Input` in `citations.ts` will migrate to Effect `Schema` structs when the `element-coverage` node kind is built (not built). Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/standard/coverage/iso-iec-ieee-15288.json`, `packages/daedalus/src/citations.ts`, `tools/repos/effect/packages/effect/src/Schema.ts`.

### Derivation

- `parentOf(id)` in `coverage.ts` derives each element's parent id by stripping its final dot-delimited segment so K1 verifies tree integrity without storing explicit parent pointers.
- `lowered(listed, indexes)` in `coverage.ts` and `lowered(listed, found)` in `citations.ts` compute the exact reduced shrink-only baseline purely from current inputs.
- `foundIn(docs)` in `citations.ts` derives all unlinked citations per file by running `detect(doc.text)` over every markdown document under `docs/master/`. Binding: `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/citations.ts`.

### Effects

- File system reads and `--fix` writes execute through Naive's `VentureFs` Effect service (`packages/naive/src/core/effect/fs.ts`), injected via Effect `Layer` and `Context.Tag` so unit tests in `coverage-test.ts` and `citations-test.ts` run purely in memory without touching disk.
- Errors surface as typed Effect failures (`CannotRun` in `packages/naive/src/core/effect/errors.ts`, modeled on `Data.TaggedError`). Binding: `packages/naive/src/core/effect/fs.ts`, `packages/naive/src/core/effect/errors.ts`, `tools/repos/effect/packages/effect/src/Context.ts`, `tools/repos/effect/packages/effect/src/Layer.ts`, `tools/repos/effect/packages/effect/src/Data.ts`.

### Observation

- Both checks run through `runMain` (`packages/naive/src/core/effect/run.ts`) with `Effect.fn` spans (`"daedalus.checkCoverage"`, `"daedalus.citations.readInput"`, `"daedalus.checkCitations"`) and deterministic exit codes (0, 1, 2).
- `node test.ts` executes both checks on every local and CI run, and `--json` emits structured findings for tooling and preflight reporting. Binding: `packages/naive/src/core/effect/run.ts`, `packages/daedalus/src/standard/coverage.ts`, `packages/daedalus/src/citations.ts`, `tools/repos/effect/packages/effect/src/Effect.ts`.

## Relationships

- **Standards catalog (`packages/naive/src/terms/standards/`):** Owns the canonical identity record of every adopted and considered standard; this view links to those records by `id` and enforces the symmetry (C2, C3) between a view's ref links and its shard in `packages/naive/src/terms/standards/views/` and the "Coverage unproven" guard (K4).
- **Knowledge references (`packages/naive/src/records/layers/knowledge/references/references.json`):** Owns single-source papers, books and laws; this view enforces `ref:<id>` resolution (C1) and `view:<folder>` symmetry in `informs` (C2, C3).
- **[The architecture standard](../architecture-standard/README.md):** Defines the 13-section view shape (EE-406) whose Standards section and header rows are the primary consumers of `ref:<id>` links.
- **[Aspects and registry](../aspects-and-registry/README.md):** Maps standards and [ISO 25010](ref:iso-iec-25010) quality characteristics onto vendor facts and aspect slots; relies on this view's catalog ids.
- **[Build readiness](../../D11-build-readiness/README.md):** Runs `coverage.ts` and `citations.ts` inside `node test.ts` and enforces that `coverage.json` and `citations.json` only shrink on pull requests.
- **verify, [whole-system verification](../whole-system-verification/record.md):** checked by WSV-3, the static cross-view contract check.

## Runtime view

### Flow 1: a view cites a new paper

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

Failure path: an agent adds the citation to `citations.json` instead of writing a record. The baseline only shrinks, so C4 and preflight fail the growth. End state: the view links the record, the record names the view, and the baseline is no larger.

### Flow 2: an element moves from free-source index to signed-off coverage

1. A script extracts element ids and titles from free sources (ISO Online Browsing Platform previews, SEBoK, NASA Systems Engineering Handbook, DoD Systems Engineering Guidebook, SEVOCAB) and writes them to `packages/daedalus/src/standard/coverage/<standard>.json` with `text: "not-held"` and `agreement` set to `confirmed` (2+ sources) or `single-source`.
2. A design pull request assigns each element a `home` (a view folder or Daedalus element) or a tailoring exclusion (`out-of-scope`, `outside-party`, or `merged`), and runs `coverage.ts --fix` to lower `coverage.json`.
3. Once capital allows buying the standard text, a person reads the clause, verifies our definition and home against the actual text, sets `text: "checked"`, and records `signed_off` on the index.
4. Only after every element reads `text: "checked"` and `signed_off` is present does K4 allow removing "Coverage unproven" from the standard's catalog record.

Failure path (from [skipread.cfg](./model/skipread.cfg)): if sign-off does not wait for the text read, TLC breaks `SignedMeansTextRead` in three steps: a free source lists the element (`SourceAgrees`), we give it a home (`GiveHome`), and a person signs it off (`SignOff`) while `text = FALSE`. K4 in `coverage.ts` is the code guard that blocks this path.

### Flow 3: a view claims an element, and Daedalus's description follows (EE-492, not built)

```mermaid
sequenceDiagram
  actor Agent as Agent (a design thread)
  participant IF as docs/master/<view>/interface.json
  participant Graph as architecture graph (daedalus:view, element-coverage nodes)
  participant Check as coverage.ts (R1 to R4)
  participant Gen as generated block in Daedalus's README
  actor Torian
  Agent->>IF: adds "realizes": ["iso15288:2023/6.2.2"]
  Agent->>Check: quick-check runs
  Check->>Graph: reads the claims as realizes edges
  Graph-->>Check: element 6.2.2 is realized (the view is designed)
  Check-->>Agent: R1 to R4 pass; --fix drops 6.2.2 from coverage.json
  Agent->>Gen: regenerates the description (view, elements)
  Agent->>Torian: pull request
  Torian-->>Agent: verifies the view; the element stays realized until the view is built
```

1. The agent adds the claim to the view's interface file. The element node `element-coverage/iso15288:2023/6.2.2` reads `unrealized`, and the view node reads `designed`.
2. The check reads the claims as `realizes` edges. The element now reads `realized`. R1 passes because the index holds the element, R2 because no reason sets it aside.
3. `coverage.ts --fix` lowers `coverage.json`, and the generated description of Daedalus gains the line for the view.
4. When the view's builds land and it reads `built`, the element reads `built`. No file changes for that: it is derived.

Failure path (from [index.cfg](../models/element-realization/index.cfg)): if the claim stayed in the index, a person sets the element aside, a view then claims it, and nobody edits the index. TLC breaks `Truthful` in three steps: the check passes on an element both set aside and realized. With the claim on the view and R2 in place ([design.cfg](../models/element-realization/design.cfg)), the check fails at step three. Without R2 ([bothrule.cfg](../models/element-realization/bothrule.cfg)) the same path passes. End state: every element is set aside, realized by a live view, or a listed gap.

## Models

- [model/Coverage.tla](./model/Coverage.tla) with [design.cfg](./model/design.cfg) (holds, 17 states: `SignedMeansHomed`, `SignedMeansTextRead`, `HomeNeedsEvidence`) and [skipread.cfg](./model/skipread.cfg) (breaks `SignedMeansTextRead` in 3 steps). Visualized in [model/chart.mmd](./model/chart.mmd).
- [element-realization](../models/element-realization/ElementRealization.tla) with [design.cfg](../models/element-realization/design.cfg) (holds, 400 states: `Truthful`), [index.cfg](../models/element-realization/index.cfg) and [bothrule.cfg](../models/element-realization/bothrule.cfg) (each breaks `Truthful` in 3 steps).

## Quality

- **Purity and testability:** Both `coverage.ts` and `citations.ts` separate IO (`readInput`) from pure checking (`findings`, `lowered`), so unit tests (`coverage-test.ts`, `citations-test.ts`) break each K1 to K4 and C1 to C4 rule on in-memory inputs with zero disk or network state.
- **Monotonicity:** Both baselines (`coverage.json` and `citations.json`) only shrink, and `--fix` strictly lowers them.
- **Copyright hygiene:** Free-source indexes store only ids, titles, counts, and our own paraphrase definitions, never copied standard prose.
- **Zero false conformance:** "Coverage unproven" cannot be cleared until every indexed element is checked against the real text and signed off by a person.

## Standards

- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288):2023 (backbone and its tailoring annex).
- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010):2022 (metamodel for architecture descriptions, views, viewpoints, stakeholders and concerns).
- [ISO/IEC/IEEE 24765](ref:iso-iec-ieee-24765) (SEVOCAB vocabulary, read by term checks before coining a term).
- OMG Essence 1.2 (how work progresses, named beside the 15288 backbone).
- Cited overlapping standards mapped onto the 15288 backbone: 12207, 42020, 42030, 15289, 24748-1, 29148, 25010, ArchiMate 3.2, SysML v2 and KerML.

## Decisions

| Decision | What it settles for this view | Enforcer |
|---|---|---|
| [EE-403](../../../decisions/EE-403.json) | The 15288 backbone, 42010 metamodel index, tailored conformance as the aim, citation by `ref:<id>`, and deferring paid standard texts until the company has capital | `packages/daedalus/src/citations.ts` |
| [EE-733](../../../decisions/EE-733.json) | Daedalus claims no conformance to 15288 or 42010 until their texts are bought; both stay cited sources with coverage unproven. It narrows EE-403 | `needs-judgment` |
| [EE-337](../../../decisions/EE-337.json) | The APQC element-coverage rule that this view mirrors for Daedalus's own standards | `packages/naive/src/checks/check-pcf-elements.ts` |
| [EE-392](../../../decisions/EE-392.json) | Daedalus owns the standard for a complete architecture, so coverage indexes live in `packages/daedalus/src/standard/coverage/` | `needs-judgment` |
| [EE-457](../../../decisions/EE-457.json) | Changing a coverage index's standard edition resets every element's `text` to `not-held` and clears `signed_off` until a person checks the new edition | `needs-judgment` until the edition-bump invalidation is built |
| [EE-492](../../../decisions/EE-492.json) | Daedalus is an enabling system explained by its parts; a view claims the 15288 elements it realizes, the index keeps only the element and its tailoring, and Daedalus's description is generated from the claims | `needs-judgment` until the claims and R1 to R4 are built |
| [EE-458](../../../decisions/EE-458.json) | A standard element removed or split across editions stays append-only as `retired` with a `superseded_by` link, never deleted | `needs-judgment` until the `element-coverage` node kind is built |

Torian approved these two decisions on 2026-12-19 at 11:32Z, on the recommendations in pull request #992.

## Gap table

Lifecycle audit for the proposed `element-coverage` node kind (not built):

| # | Status | Answer or gap |
|---|---|---|
| 1 | answered | Created when a free-source indexing pass adds an element id from a standard preview or handbook into `packages/daedalus/src/standard/coverage/<standard>.json` (`SourceAgrees`) |
| 2 | answered | Owned by Daedalus (`packages/daedalus/src/standard/`); identity of the parent standard stays in Naive's catalog (`packages/naive/src/terms/standards/`) |
| 3 | answered | Transitions monotonically through `not-indexed -> indexed -> homed -> text-read -> signed-off` per [Coverage.tla](./model/Coverage.tla) |
| 4 | answered | Validated on every `node test.ts` run by K1 to K4 in `coverage.ts` and C1 to C4 in `citations.ts` |
| 5 | answered | Human sign-off (`text: "checked"` and `signed_off`) is strictly required before "Coverage unproven" is dropped (K4) |
| 6 | answered | Tailoring exclusions are restricted to the fixed set `out-of-scope`, `outside-party`, or `merged`; free-form reasons fail K2 |
| 7 | gap | Re-indexing when a standard publishes a new edition (for example 15288:2023 to a future revision) and invalidating prior `signed_off` states is not yet modeled or built (proposed EE decision in open work) |
| 8 | answered | Missing homes are tracked in the shrink-only baseline `packages/daedalus/src/standard/coverage.json`; `--complete` fails on any unhomed element |
| 9 | answered | Deleting or renaming a view referenced by a home fails K3 immediately on the next check run |
| 10 | answered | Multiple standards can be indexed concurrently because each standard owns its own JSON file under `packages/daedalus/src/standard/coverage/<standard>.json` |
| 11 | answered | Failed or partial check runs never mutate repository files; `--fix` only writes a strictly smaller baseline |
| 12 | gap | Archiving or superseding a retired standard element once `element-coverage` becomes a live graph node is not yet specified (not built) |

## Open work

- **Home the nine remaining 15288 processes and index 42010:2022 concepts:** Roadmap item `daedalus-standards-coverage`. The nine unhomed 15288 processes are risk management, configuration management, information management, measurement, system analysis, validation, operation, maintenance, and disposal.
- **Realization on the graph:** Roadmap item `process-realization` (EE-492): the `realizes` claims, R1 to R4 and the generated description of Daedalus. Items `daedalus-views-move`, `monorepo-management-view` and `process-gaps` follow it.
- **Encode `element-coverage` as a graph node kind with Effect Schema:** Build the `element-coverage` kind contract, migrate `coverage.ts` and `citations.ts` types to Effect `Schema`, and model edition-bump sign-off invalidation (not built).
- **Buy the core standard texts (15288, 42010, 15289, 12207, 29148, 42020):** Roadmap item `standard-texts`, waiting on capital.
