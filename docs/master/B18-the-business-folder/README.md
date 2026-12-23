# B18. The business folder

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2 (the folder's conventions), with one M0 instance named in section 7 (our own folder) |
| Platform (MDA, relative) | independent of the Naive platform's realization: a folder needs no part of the Naive platform |
| Serves | FD1 (one live model: the folder's states become facts only through a box's machine), FD3 (person-only records wait for a signature) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | concept, being considered: agreed in the fold thread 2026-12-16 17:19Z to 17:26Z (messages cmsg_01TRojivaFzywKqAKrsycdv8CunC2P89SaYHzqkG3HqQsF, cmsg_01TRojivaFzywKqAKrsycdv8RiSK8x2mEyUbjsHr8beKTi) |
| Verification method | analysis: TLA+ model [`models/box-lifecycle`](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla), section 8 |
| Encoded as schema | no |
| Evidence | tests [check-folder-test.ts](../../../packages/naive/src/checks/check-folder-test.ts) (each checker rule breaks on a copy; a copy of the relay example passes once it names its conventions) |
| Implemented | partly: the offline checker (`naive folder check`, [`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts)) and its personal-data warning, the conventions and acts file formats it reads, and the deletion of `sync-copy` (EE-350). The import, the box kind and the scaffold of the conventions file by `naive new` are not built |
| Fold pass | new 2026-12-16, verified by Torian 17:29Z (message cmsg_01TRojivaFzywKqAKrsycdv8YRXR6QfBch22SQPSDwbBh4); complete-spec shape added 2026-12-17, not yet verified |
| Sources | Fold thread, 2026-12-16 17:14Z to 17:26Z |

## 1. What this view covers

A business can keep its records before it has a box. It keeps them in a **business folder**: plain files that fit the record schemas of [B4](../B4-output-types-and-derivation/README.md) and the layout of [B7](../B7-ownership-and-master-records/README.md). A folder lives anywhere the business chooses, such as a private repository. It needs no part of the Naive platform.

The folder is the platform-independent model written down as data. The box is where the Naive platform runs it. They are two different things:

| | Business folder | Box |
|---|---|---|
| Where it lives | anywhere: a repository, a drive | only on the hosted Naive platform ([D13](../D13-hosted-platform/README.md)) |
| What runs on it | nothing; a checker reads it | the door, the graph machine, programs |
| A record's state | a claim someone typed | a fact the machine reached |
| Signatures | none | every act is signed |
| Timeline | optional acts log, unverified | the one timeline |

The folder is the business's working state until the founding person uploads it. After that the box is the source and the folder is a snapshot. Export from a box writes the same format ([D13 section 4](../D13-hosted-platform/README.md#4-export-close-and-delete)), so a folder can leave Naive and come back.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| A founder before the box exists | Keeping the business's records somewhere it chooses, in a shape that uploads cleanly later, without any part of the Naive platform. |
| The founding person at upload | That nothing they typed becomes a fact without the box's machine, and that their decisions wait for their signature. |
| Our own company | Our folder in the private Dogfood repository, and a safe path from it into our box (section 7). |
| Builders of Naive | One conventions version to hold the checker, the scaffold and export to; the checker is a preview of import, never a second judge. |
| Auditors | Stated dates kept apart from the box's own timeline, and personal data kept out of a repository's history. |

## Context

The entity of interest is one business folder. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder and their tools | Outside: a repository, a drive, an editor | Files written by hand or by an agent. |
| The offline checker | Naive's command line, on the founder's machine | Findings with file and line; never a write. |
| The scaffold (`naive new`) | Naive's command line | An empty folder that passes the checker (the conventions file is not built). |
| The hosted Naive platform | Outside the folder | The upload, the founding act and the replay into a box ([D13 section 10](../D13-hosted-platform/README.md#10-provisioning-from-a-business-folder-and-the-box-kind)). |
| A box | The hosted Naive platform | Export writes a folder of the same format back out. |

```mermaid
flowchart LR
  F[Founder and their tools] -- write files --> BF[Business folder: records at routes, .naive/conventions.json, acts.jsonl]
  NEW[naive new scaffold] -- empty folder --> BF
  BF -- read only --> CHK[naive folder check]
  CHK -- findings --> F
  BF -- upload, founding act --> PL[Hosted Naive platform]
  PL -- replay through each kind's machine --> BOX[Box]
  BOX -- export, same format --> BF2[Folder snapshot]
```

## Black box

What this view provides to the views written against it, and what it requires, one row per aspect. The required members are declared as `uses` edges in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | None: a folder holds the business's own goals as records and serves no purpose of its own. | None. |
| Function | The folder conventions (section 2) and the offline checker that previews import (section 4). | Every file's path is its record's route: `B7:route`. |
| Authority | Nothing in a folder is a fact; person-only records arrive unsigned and wait for the person's signature; only the founding person uploads (sections 3 and 5). | The founding act and every later signature enter at the door: `B12:permission`. A person-only record becomes a decision only when signed: `B6:decision`. |
| Behavior | Every claimed state is reachable in its kind's machine, and the acts log replays without a refused move (section 4). | The box's lifecycle from the founding act: `D13:box`. The scaffold step: `C1:start`. |
| Structure | The layout of the ownership view, plus one hidden folder holding the conventions file and the optional acts log (section 2). | None. |
| Derivation | None: the checker works out reachability from the kinds' machines and stores nothing. | None. |
| Effects | The checker reads files and nothing else: no network, no write (section 4). | None: the upload and the replay are the hosted Naive platform's. |
| Observation | An acts log, when present, is a claim kept as stated dates on replay (section 3). | None: the box's timeline begins at the founding act. |

## White box

How the folder meets each face, one row per aspect. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | Binding: none: no purpose of its own. |
| Function | The checker's rules, each broken on a copy by its test. Binding: [check-folder.ts](../../../packages/naive/src/checks/check-folder.ts). |
| Authority | Import enters a person-only state as a proposal; the model's `ApprovedIsSigned`. Binding: [the box contract](../D13-hosted-platform/kinds/box.json). |
| Behavior | Reachability and the acts replay use each kind's machine table. Binding: [check-folder.ts](../../../packages/naive/src/checks/check-folder.ts). |
| Structure | The data model claims every file of a folder. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Binding: none: nothing derived is stored. |
| Effects | The checker reads a folder once through the store's file service. Binding: [check-folder.ts](../../../packages/naive/src/checks/check-folder.ts). |
| Observation | Binding: none: an acts log is a claim, not an observation; the box's timeline is the store's. |

## 2. Layout

The layout is B7's, unchanged: one folder per function, each process group's master record as one JSON file, and transactional records one file per instance in a folder named after the record type. Folders and files are named, never numbered. Every file's path is its record's route, except a decision's.

A decision lives in one of two places (EE-054, [B6](../B6-decisions/README.md)): the top-level `decisions/` folder, or a `decisions/` folder beside what it decides, so beside the function that owns it. The decision about who the first customer is may sit in `strategy/decisions/` or in `decisions/`, and a folder holds it in one of the two. [`folder-files.ts`](../../../packages/naive/src/engine/folder-files.ts) lists the folder's records, decisions from both places included, in the order of their paths; that list is what an upload is to read.
The router's `decisions/[id]` route names only the top-level folder's files, so writing or reading a decision beside its function by that route is not built ([section 11](#11-open-work)).

Machinery stays out of sight, as the scaffold rule of 2026-12-06 asks. One hidden folder, `.naive/`, holds:

- `conventions.json`: the conventions version the folder was written against, and the business id.
- `acts.jsonl` (optional): an append-only log of acts, one per line: who acted, which event, on which record, when, and as what (person or agent). The log is a claim, as the records are.

## 3. A folder's records are claims

Nothing in a folder is a fact yet.

1. **States are claims.** A record that says `status: approved` was typed by someone. Import replays it through its kind's machine and refuses a state the kind cannot reach.
2. **Person-only records arrive unsigned.** A decision, a value or a commitment ([B6](../B6-decisions/README.md), [B12](../B12-authority-and-threat-model/README.md)) enters the box as a proposal. It becomes a fact only when the person signs it inside the box.
3. **History is a claim.** With an acts log, import replays the acts in order and keeps their dates as stated dates. Without one, every record enters dated at the upload.
4. **A draft may have gaps.** A record that claims a draft state may leave required fields empty, and a record that claims any other state may not ([EE-496](../../decisions/EE-496.json), [a record in draft](../B7-ownership-and-master-records/record-draft.md)).

### 3.1 A record with no status of its own

A mission, a founder and a customer hold no status, yet something reads whether there is one. So each is a node, and they share one lifecycle, `kept` ([its contract](kinds/kept.json)). Only a person writes one, changes its words or takes it out of use; what an agent writes waits for a person as a draft ([EE-525](../../decisions/EE-525.json)). Its state is on the timeline alone, so no such record gains a field.

```mermaid
stateDiagram-v2
  [*] --> kept: keep (a person)
  kept --> kept: revise (a person)
  kept --> retired: retire (a person)
  retired --> [*]
  note right of kept: an agent's keep, revise or retire is held for a person
```

Each record type is a kind of its own, because a kind is for life: when one gets a lifecycle of its own later, its history still reads. Every master record type with a schema and no lifecycle gets `kept` by a rule, so a new one cannot be missed. Two sorts do not get it. A type that has a status, such as a supplier, has a lifecycle of its own ([records with a status](records-with-a-status.md)). A transactional record, such as a metric reading, is reported by code as well, and here only a person writes. The proofs, the contract and the gap table are written once, for `kept`.

## 4. The offline checker

One command checks a folder against the conventions with no part of the Naive platform and no network: `naive folder check <path>` ([`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts)). It is pure code and decides everything it reports:

- the conventions file names a conventions version this Naive knows (today only `"1"`: this Naive's data model, routes and node kinds) and the business id;
- the data model claims every file: a record type's path, or a file it allows beside records;
- every record decodes against its type's schema, the most specific path winning when two types match;
- every claimed state is reachable in its kind's machine from the kind's first state, guards left out, because a guard reads what the box holds when the act lands;
- a decision under a function's folder decides something that function owns, when its `decides` names a record type or a path; a decision at the top level, in a folder that keeps the decided type itself, in a folder no function owns, or that names no owned type is held to nothing;
- one decision id has one file: the same id in a second place is a finding;
- a decision that claims decided names the person who decided it, in `provenance.approved_by` or the older `decided_by`, because only a person decides ([B6 section 5](../B6-decisions/README.md#5-the-decision-node-who-moves-a-decision)); the agent that drafted it is no person, and a signer marked `unverified` passes, because nothing in a folder is signed (section 3);
- the acts log, when present, replays through each record's kind without a refused move, in date order, and ends in the state the record claims. A line is `{ "at", "who", "as": "person" | "agent", "event", "record" }`, with `record` the record's path.

That every reference names a record in the folder is not checked (not built). The data model declares 519 references (`refs`), each a field and the record type it names, but not how a value names its target: by the target's `id`, its file name, an item of a list record, or an entry of a catalog the Naive platform ships. Reading every value as a folder record's `id` or file name gave false findings on all five examples.

It also warns, and never fails, when the folder sits in a git repository and a record outside `_private/` holds what looks like a person's contact details: an email address or a phone number. Where a business keeps its people is its own choice (EE-350), but a git repository keeps every committed line in its history, so the warning names the file and says to move the name and contact into `_private/` and keep `_private/` out of git. The patterns are text patterns, not a guarantee; a public business address warns too, and the person may leave it. Import keeps the box's own access rules either way ([B12](../B12-authority-and-threat-model/README.md)).

It prints each finding with its file and line and exits 1 on any; a warning never changes the exit code. The same rules run again inside import, so the checker is a preview of import, never a second judge.

`naive new` is to scaffold an empty folder that passes the checker; writing the conventions file is not built. The [`start`](../C1-the-venture-and-the-13-functions/kinds/start.json) kind keeps its lifecycle as that scaffold step: it claims an empty folder, writes it and finishes. It describes a folder, not a box.

## 5. Upload is the founding act

The founding person uploads the folder. [D13 section 10](../D13-hosted-platform/README.md#10-provisioning-from-a-business-folder-and-the-box-kind) says how the Naive platform provisions the box and replays the folder. In short:

- the box is born at the upload, which is the founding person's first signed act;
- the replay either takes every record or founds nothing;
- after it, the box is the source. A second upload is a fresh replay that the box refuses where the box has changed since, and it shows the person the differences instead.

## 6. What leaves the old code

By the default-delete rule of 2026-12-15:

- The `sync-copy` kind and the offline sync client were deleted (EE-350). The one-way folder replaces the laptop working copy, which [D13 section 9](../D13-hosted-platform/README.md#9-the-laptop-working-copy-deleted) found contradicts the hosted box.
- `check-ventures` shrinks to the offline checker's rules. What does not serve section 4 is deleted.
- `create-venture`, `init-venture` and the template stay as the scaffold for `naive new`, cut to the B7 layout.

## 7. Our own folder

Our company's folder lives in the private repository tchjhnsn/Dogfood (agreed 17:23Z), because the Naive repository is public. Its old `mentura/` workspace from 2026-11-20 goes through the five-step pass first: what fits the conventions moves into the folder, and the rest is deleted.

## 8. What TLC checked

The model [`FolderImport.tla`](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla) holds one record whose kind has a person-only state, a folder that can claim a state the kind lacks, and a box. Invariants: `ApprovedIsSigned`, `NoIllegalState`, `NoLostBoxWrite`, `NoRecordWithoutBox`.

| Config | Result |
|---|---|
| `FolderImport-design.cfg` (sign gate, legal-state check, one way) | holds, 36 distinct states |
| `FolderImport-nosign.cfg` (person-only states enter as facts) | `ApprovedIsSigned` breaks in 4 steps: the folder claims approved, upload, replay enters it approved, unsigned |
| `FolderImport-nocheck.cfg` (replay takes any claimed state) | `NoIllegalState` breaks in 4 steps: the folder claims a state the kind lacks, upload, replay enters it |
| `FolderImport-twoway.cfg` (a re-upload overwrites the box) | `NoLostBoxWrite` breaks in 5 steps: upload, replay, work in the box, re-upload, the box's work is gone |

## 9. Runtime view: a founder uploads a folder

```mermaid
sequenceDiagram
  box Local
    participant P as founding person
    participant F as business folder
    participant C as naive folder check
  end
  box Hosted (the Naive platform)
    participant D as door
    participant B as box kind
    participant M as graph machine
  end
  P->>F: writes records (any editor, any agent)
  P->>C: naive folder check
  C-->>P: findings, or clean
  P->>D: upload (signed founding act)
  D->>B: provision
  Note over B: box: none to importing
  loop each record, in acts-log order or route order
    D->>M: replay the claimed state through its kind
    Note over M: record kind: absent to claimed state, or to proposed for a person-only state
  end
  alt a record claims a state its kind cannot reach (nocheck)
    D-->>P: refused, with the file and the state
    Note over B: box: importing to none (nothing founded)
  else every record replays
    Note over B: box: importing to active
    D-->>P: proposals waiting for your signature
    P->>D: signs each proposal
    Note over M: record: proposed to approved
  end
  Note over D,M: not built: box kind, import route, replay
```

Failure paths, one per bug config of the model:

- `FolderImport-nocheck.cfg`: the folder claims a state its kind cannot reach, and a replay that took any claimed state would found a box holding it. The design refuses the import and founds nothing.
- `FolderImport-nosign.cfg`: the folder claims a decision approved, and a replay that took person-only states as facts would hold an approval nobody signed. The design enters it as a proposal until the person signs.
- `FolderImport-twoway.cfg`: the founder uploads, works in the box for a week, then uploads the folder again. If a re-upload overwrote the box, the week's work would be gone. The design refuses the re-upload where the box has changed and shows the differences; the person carries over what they want as new acts.

## Relationships

| View | Relationship |
|---|---|
| The ownership view | The layout: one folder per function, master records and per-instance folders, every path a route. |
| The output types view | The record schemas each file decodes against. |
| The hosted Naive platform view | Upload, the founding act, the replay and export (its section 10). |
| The authority view | Person-only records wait for a signature inside the box. |
| The Decisions view | A decision typed in a folder enters as a proposal. |
| The venture view | The `start` kind, the scaffold step. |

## Models

The model is section 8's: [FolderImport.tla](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla). FolderImport-design holds; FolderImport-nosign, FolderImport-nocheck and FolderImport-twoway each break one rule, and the runtime view of section 9 walks them.

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Independence | A folder is checked with no part of the Naive platform and no network. | `naive folder check` (built). |
| Fidelity | The checker never passes a folder import would refuse, for the rules it checks. | The same rules run in import (import not built). |
| Privacy | Contact details in a git repository are warned about before they are committed. | The checker's warning (built). |
| Round trip | Export writes a folder that checks clean. | Not built: export is the hosted Naive platform's. |

## Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): a metamodel view of the master design.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): lifecycle framing for a business folder at the concept stage before a box is provisioned.
- [MDA](ref:mda): the folder is the platform-independent model written down as data.
- [JSON Schema](ref:json-schema): each record decodes against its type's schema.
- [TLA+](ref:tla-plus): the import model; [arc42](ref:arc42) section 6: the runtime view.

## Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-350 | A business folder is one way; uploading it is the founding act. | `check-folder` and its test |
| EE-351 | The strategy function's records live in a folder's strategy folder. | the route table |
| EE-384 | A box's history is its own timeline, not a git repository. | not built |
| EE-398 | Importing a folder: the founder signs the manifest, and the door checks every record in a dry run. | bug paths FolderImport-nosign and FolderImport-nocheck |

## 10. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A folder names its conventions version; the Naive platform migrates from that version on upload, or refuses a version it does not know ([section 2](#2-layout)). |
| 2 | answered | After upload the folder is a snapshot; nothing reads it as current ([section 5](#5-upload-is-the-founding-act)). |
| 3 | answered | Only a person's upload starts an import; nothing watches a folder ([section 5](#5-upload-is-the-founding-act)). |
| 4 | answered | An illegal state is refused before anything is founded ([section 3](#3-a-folders-records-are-claims), [model](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla)). |
| 5 | open | Undoing a founded import is not built: the proposal is to close the box with D13's grace period and upload again, not decided. |
| 6 | answered | A second upload is a fresh replay, refused where the box changed ([section 5](#5-upload-is-the-founding-act), [model](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla)). |
| 7 | answered | Every record decodes against its schema twice: in the checker and in the replay ([section 4](#4-the-offline-checker)). |
| 8 | open | Limits per upload are not built: the proposal is the per-box limits of [D13 section 5](../D13-hosted-platform/README.md#5-limits-and-cost). |
| 9 | answered | The folder is the business's own; Naive never reads it before upload, and export writes the same format ([section 1](#1-what-this-view-covers)). |
| 10 | answered | One upload at a time per business id, because the box object is named by it ([D13 section 1](../D13-hosted-platform/README.md#1-tenancy-one-durable-object-per-box-pstack-architect)). |
| 11 | answered | The replay founds all or nothing ([section 5](#5-upload-is-the-founding-act), [model](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla)). |
| 12 | answered | Only the founding person uploads; person-only records wait for that person's signature ([section 3](#3-a-folders-records-are-claims), [model](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla)). |

## Gap table for the `kept` kind

The lifecycle of [section 3.1](#31-a-record-with-no-status-of-its-own), which every record type with no status shares.

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each line names the table it was judged under, and a type that gets a lifecycle of its own lists `kept` as its earlier table ([Releases and consumers](../kernel/releases-and-consumers/README.md), [EarlierTable.tla](../kernel/models/earlier-table/EarlierTable.tla)) |
| 2 | answered | Something it read changes: an act names the sequence its signer read, so a change to a record that moved since is refused ([SeenBySigner.tla](../kernel/models/seen-by-signer/SeenBySigner.tla)) |
| 3 | answered | What starts it, and can it start itself: a write starts it, and it has no timer and no reaction ([record-events-test.ts](../../../packages/naive/src/engine/kinds/record-events-test.ts)) |
| 4 | answered | An input is missing: a record that holds no id is refused until its writer names which one it is ([record-events-test.ts](../../../packages/naive/src/engine/kinds/record-events-test.ts)) |
| 5 | answered | A person or outside party answers late or never: what an agent writes waits as a draft that never expires, and the record stands as it was until a person answers ([ContentChange.tla](../kernel/models/content-change/ContentChange.tla)) |
| 6 | answered | The same event arrives twice: the same signed act is answered as it was, and lands once ([door-test.ts](../../../packages/kernel/src/door/door-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: an agent's wrong words are held, so a person reads them before they stand ([ContentChange.tla](../kernel/models/content-change/ContentChange.tla), `keepstate.cfg`) |
| 8 | answered | What bounds its cost and time: the door limits the size of an act and how often one signer writes ([limits-test.ts](../../../packages/kernel/src/door/limits-test.ts)) |
| 9 | not applicable | Nothing leaves the box: the lifecycle calls nothing outside |
| 10 | answered | Two of it run at once on the same thing: the second act was signed against a sequence that moved, so it is refused and read again ([SeenBySigner.tla](../kernel/models/seen-by-signer/SeenBySigner.tla)) |
| 11 | answered | It is ended, cancelled or retired part way: a person retires it, nothing changes it after, and its history stays ([record-events-test.ts](../../../packages/naive/src/engine/kinds/record-events-test.ts)) |
| 12 | answered | Who may act on it, and who decides: only a person keeps, revises or retires, and an agent's try is held ([ContentChange.tla](../kernel/models/content-change/ContentChange.tla)) |

## 11. Open work

Not built: the reference rule of the checker, the conventions file in `naive new`'s scaffold, the import route, the router's reads and writes of a decision beside its function, and the `box` kind. Owner F-master until a build record takes each.
