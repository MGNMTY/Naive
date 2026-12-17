# B18. The business folder

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2 (the folder's conventions), with one M0 instance named in section 7 (our own folder) |
| Platform (MDA, relative) | independent of the Naive platform's realization: a folder needs no part of the Naive platform |
| Serves | FD1 (one live model: the folder's states become facts only through a box's machine), FD3 (person-only records wait for a signature) |
| Stage (ISO/IEC/IEEE 15288) | concept, being considered: agreed in the fold thread 2026-12-16 17:19Z to 17:26Z (messages cmsg_01TRojivaFzywKqAKrsycdv8CunC2P89SaYHzqkG3HqQsF, cmsg_01TRojivaFzywKqAKrsycdv8RiSK8x2mEyUbjsHr8beKTi) |
| Verification method | analysis: TLA+ model [`models/box-lifecycle`](../D13-hosted-platform/models/box-lifecycle/FolderImport.tla), section 8 |
| Encoded as schema | no |
| Evidence | tests [check-folder-test.ts](../../../packages/naive/src/checks/check-folder-test.ts) (each checker rule breaks on a copy; a copy of the relay example passes once it names its conventions) |
| Implemented | partly: the offline checker (`naive folder check`, [`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts)) and its personal-data warning, the conventions and acts file formats it reads, and the deletion of `sync-copy` (EE-350). The import, the box kind and the scaffold of the conventions file by `naive new` are not built |
| Fold pass | new 2026-12-16, verified by Torian 17:29Z (message cmsg_01TRojivaFzywKqAKrsycdv8YRXR6QfBch22SQPSDwbBh4) |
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

## 2. Layout

The layout is B7's, unchanged: one folder per function, each process group's master record as one JSON file, and transactional records one file per instance in a folder named after the record type. Folders and files are named, never numbered. Every file's path is its record's route.

Machinery stays out of sight, as the scaffold rule of 2026-12-06 asks. One hidden folder, `.naive/`, holds:

- `conventions.json`: the conventions version the folder was written against, and the business id.
- `acts.jsonl` (optional): an append-only log of acts, one per line: who acted, which event, on which record, when, and as what (person or agent). The log is a claim, as the records are.

## 3. A folder's records are claims

Nothing in a folder is a fact yet.

1. **States are claims.** A record that says `status: approved` was typed by someone. Import replays it through its kind's machine and refuses a state the kind cannot reach.
2. **Person-only records arrive unsigned.** A decision, a value or a commitment ([B6](../B6-decisions/README.md), [B12](../B12-authority-and-threat-model/README.md)) enters the box as a proposal. It becomes a fact only when the person signs it inside the box.
3. **History is a claim.** With an acts log, import replays the acts in order and keeps their dates as stated dates. Without one, every record enters dated at the upload.

## 4. The offline checker

One command checks a folder against the conventions with no part of the Naive platform and no network: `naive folder check <path>` ([`check-folder.ts`](../../../packages/naive/src/checks/check-folder.ts)). It is pure code and decides everything it reports:

- the conventions file names a conventions version this Naive knows (today only `"1"`: this Naive's data model, routes and node kinds) and the business id;
- the data model claims every file: a record type's path, or a file it allows beside records;
- every record decodes against its type's schema, the most specific path winning when two types match;
- every claimed state is reachable in its kind's machine from the kind's first state, guards left out, because a guard reads what the box holds when the act lands;
- the acts log, when present, replays through each record's kind without a refused move, in date order, and ends in the state the record claims. A line is `{ "at", "who", "as": "person" | "agent", "event", "record" }`, with `record` the record's path.

That every reference names a record in the folder is not checked (not built). The data model declares 522 references (`refs`), each a field and the record type it names, but not how a value names its target: by the target's `id`, its file name, an item of a list record, or an entry of a catalog the Naive platform ships. Reading every value as a folder record's `id` or file name gave false findings on all five examples.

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

## 11. Not built

Not built: the reference rule of the checker, the conventions file in `naive new`'s scaffold, the import route and the `box` kind. Owner F-master until a build record takes each.
