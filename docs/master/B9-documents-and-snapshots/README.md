# B9 Documents and snapshots

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition; Phase A send log implemented |
| Verification method | test (Phase A, evidence to link) |
| Evidence | none yet |
| Encoded as schema | no |
| Implemented | see stage |
| Sources | 18 1. Two kinds of document, one kind of view; 18 2. Snapshots; 18 3. Runtime view: a team member restyles the pitch deck; 18 4. Design tools (decided 13:52Z to 13:56Z); 18 6. Open |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## Two kinds of document, one kind of view

Every document is a rendered view: layout, template and loading states. It holds no state of its own. It renders records, and an export (PDF, Word, slides) is a snapshot of it. (In the web app it is a React view, Next.js and shadcn, decided for stage 1; that realization belongs to the binding layer.)

| | Master document | Key document |
|---|---|---|
| Where | one per process group (level 2) | declared by a function at level 1, any number |
| Title | the head noun of the level 2 name ("1.1 Define the business concept and long-term vision" gives "Business concept and long-term vision") | its own (business plan, pitch deck, SWOT, board update) |
| Sections | one per level 3 process; a level 4 activity is a subsection only when it produces a record; tasks and steps never show | its own outline |
| Reads | its process group's own records, including its master record ([B7](../B7-ownership-and-master-records/README.md)) | records from anywhere, compiled |
| Purpose | the state of that process group | an instrument activities use (a mechanism in ICOM), for one or more audiences |

A key document is compiled: it cites records and adds no facts (a compiled output, [B4](../B4-output-types-and-derivation/README.md)). It obeys the boundary rule of [B1](../B1-levels-0-to-6/README.md), so it reads only what its function receives at level 1; a business plan in Strategy makes Strategy declare Finance's budget and Products' roadmap as inputs. Its audiences come from the audience catalog and may be several (co-founders and team as well as investors). One key document may serve activities in several functions.

A section whose record is missing renders its RecordMissing chain ([B8](../B8-inputs-import-fail-request/README.md)): what is blocked, who owns it, what it would take. Master documents and key documents are views beside the others the web app has (a CRM board, a table, a calendar).

The 57 document kinds in today's catalog each map to a master document or a key document (not done).

## Working copies

A working copy is a copy of a rendered document that a person keeps working on, kept inside the box (it is not a snapshot: a snapshot is a frozen copy that leaves the box), mainly to design it: apply a template, rearrange the layout, restyle it, reorder or drop sections. Every bound passage in it keeps its source: record, field, and the hash of the words it was copied from (its base).

### Three permissions per bound passage

| Permission | Covers | Default |
|---|---|---|
| Design | template, layout, styling, reordering, removing a passage | open to anyone who may open the working copy |
| Wording | changing the passage's words in this working copy only | per field; can be locked (the vision to the founder, even in a presentation) |
| Record | changing the record itself | today's decision rights and person-only writes |

A lock covers wording, never presence: a person with design permission may drop the vision slide, not reword it. Applying a template touches design only, so it can never change a word or a fact.

These live in the permission configuration (one per role, EE-308) beside its write reach and decision rights. Key people grant them to others through delegation: a grant never exceeds the grantor's own, and every chain reaches the founder.

### Edit, ask, update

When someone rewords a bound passage, the working copy marks it "edited from the record" and asks: "Update the record to match?"

- Yes, from someone with authority over the record, and the record has not moved since the base: the record is written in their name, through the router, with provenance.
- Yes, from someone without that authority, or when the record moved since the base: a proposal is filed to the owner, who decides (a person's decision). Nothing is overwritten.
- No: the new words stay in this working copy only, marked as edited, so no one mistakes them for the official wording.

### Model check

`models/snapshot/Snapshot.tla`, TLC with `-deadlock`.

| Config | Result | Rule it guards |
|---|---|---|
| `Design.cfg` (staff granted wording) | no error, 180 distinct states | all four below |
| `DesignLocked.cfg` (wording locked to the founder) | no error, 126 distinct states | all four below |
| `NoWordingPerm.cfg` | NoLockedReword violated | someone without wording permission rewords a locked passage |
| `NoRecordAuth.cfg` | NoUnauthorizedWrite violated | a yes from someone without authority writes the record |
| `NoBase.cfg` | NoLostUpdate violated | the record moved after the copy and a yes overwrote the newer words |
| `NoMark.cfg` | EditedIsMarked violated | reworded words shown as if they were the record's |

```mermaid
stateDiagram-v2
  [*] --> bound
  bound --> edited: reword (needs wording permission)
  edited --> asking: "update the record?"
  asking --> bound: yes, has authority, record unmoved (record written)
  asking --> proposed: yes, no authority or record moved
  asking --> edited: no (working copy only)
  proposed --> bound: owner accepts, record unmoved (record written)
  proposed --> edited: owner declines
  proposed --> proposed: record moved since the base (refiled showing both versions)
```

## Runtime view: a team member restyles the pitch deck

Trigger: a team member opens the pitch deck key document, takes a working copy and applies a new template; they then change the vision wording, which is locked to the founder, and the mission wording, which they are granted.

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant W as web app (working copy)
    participant R as router and gate
    participant D as decision queue
  end
  box Outside
    participant T as team member
    participant F as founder
  end
  T->>W: working copy pitch deck, apply template
  Note over W: design layer only; every bound passage keeps base
  T->>W: reword vision
  W-->>T: refused (wording locked to founder)
  T->>W: reword mission
  Note over W: mission passage: bound to edited
  W->>T: update the mission record to match?
  T->>W: yes
  W->>R: propose write strategy/business-strategy#mission (team member has no record authority)
  R->>D: proposal filed to founder
  Note over D: decision: open
  F->>D: decide
  alt founder accepts and record unmoved
    D->>R: write strategy/business-strategy#mission (founder's name, provenance)
    Note over W: passage: edited to bound
  else founder declines
    Note over W: passage stays edited in this working copy only
  end
```

Failure path (from `NoBase.cfg`): the founder edits the mission record directly while the proposal is open; accepting the stale proposal would overwrite it, so the write compares with the base and the decision is refiled showing both versions.

Built or not: the router, gate, decisions, delegation, permission configuration and read-back of edits are built. Master and key document views, working copies, per-passage permissions and drift detection are not built.

## Design tools

The outside design tools a document can be exported to or edited in are in [D8](../D8-outside-design-tools/README.md).

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A proposal filed to a record's owner is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla)). Meanwhile the passage stays edited in the working copy, so nothing is blocked.
2. A proposal outlives its working copy as its own decision until the owner answers or the proposer withdraws it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla)). A discarded working copy is abandoned. A revoked wording permission keeps existing edits marked and refuses new ones.
3. When a bound record changes under a passage the person edited, the working copy shows the drift and offers an update. It never rewrites an edited passage on its own.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | A working copy keeps its bound passages when the document's definition (outline, template) or a bound field's schema changes, and nothing says how it is rebound, or what a passage bound to a field that no longer exists shows. The fix is not built: it follows rule R5 of the gap triage of 2026-12-15 (everything versioned is pinned, and changes migrate), written by its own pull request. |
| 2 | answered | [Waits and endings](#waits-and-endings) rule 3 |
| 3 | answered | ["Working copies"](#working-copies) (a person takes a copy); ["Edit, ask, update"](#edit-ask-update) (a reword asks "Update the record to match?"); runtime view trigger. Nothing starts itself. |
| 4 | answered | ["Two kinds of document"](#two-kinds-of-document-one-kind-of-view), paragraph 3 (a section whose record is missing renders its `RecordMissing` chain, [B8](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla) |
| 6 | answered | Every write and proposal is an act through the door, admitted once by act id ([B12](../B12-authority-and-threat-model/README.md) section 3 check 1). |
| 7 | answered | ["Edit, ask, update"](#edit-ask-update) and model [Snapshot](../models/snapshot/Snapshot.tla) (`EditedIsMarked`: reworded words never pass as the record's; `NoUnauthorizedWrite`; `NoLockedReword`). |
| 8 | not applicable | A document is a compiled view run by code with no model call ([B4](../B4-output-types-and-derivation/README.md) output types); its cost is rendering. |
| 9 | answered | ["Two kinds of document"](#two-kinds-of-document-one-kind-of-view), paragraph 1 (an export is a snapshot); [B4](../B4-output-types-and-derivation/README.md) rule 2 (the copy sent is Stored in the disclosure log); [D8](../D8-outside-design-tools/README.md) for outside design tools; sending is a communicate step a person approves ([B1](../B1-levels-0-to-6/README.md) level 6). |
| 10 | answered | Chart "proposed to proposed: record moved since the base (refiled showing both versions)"; model [Snapshot](../models/snapshot/Snapshot.tla) (`NoBase.cfg`, `NoLostUpdate`); runtime view failure path. |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla) |
| 12 | answered | ["Three permissions per bound passage"](#three-permissions-per-bound-passage) (design, wording, record; a lock covers wording, never presence); grants never exceed the grantor's and every chain reaches the founder (EE-308); the owner decides a proposal. |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review renames): the editable design copy is a "working copy". "Snapshot" now means only the frozen copy that leaves the box ([B4](../B4-output-types-and-derivation/README.md) rule 2). The model file keeps its name.
- pstack review 2026-12-15: the runtime view writes the mission at strategy/business-strategy#mission ("foundation" was retired); the chart gains accept, decline and refile; the open questions were dropped.
- "React view in the web app (Next.js and shadcn)" now reads "rendered view", with the React and Next.js realization noted as binding, so the metamodel names no web platform.
- Master document reads now name the process group's master record (section 20, decided 15:15Z to 15:23Z, after section 18). (confirmed by Torian 04:18Z) that a master document is the rendering of its process group's master record.
- Key documents are marked as compiled outputs (section 22's output types, Compiled), linking [B4](../B4-output-types-and-derivation/README.md).
- References to sections 14, 16 and 17 now link [C5](../C5-channels-activities-conversations-identity-and-con/README.md), [B8](../B8-inputs-import-fail-request/README.md) and [B1](../B1-levels-0-to-6/README.md); internal section numbers removed; "Hosted (platform)" now reads "Hosted (Naive platform)".
- Phase A (per-audience rendering and the send log, section 18 s5) already moved to plans; this view's stage line still says the send log is implemented, evidence to link.
- (confirmed by Torian 04:18Z) "Design tools" names specific outside tools (Google Slides, PPTX, Canva, Gamma, Figma): it is specific to those platforms, so it may belong in a binding view rather than the metamodel.
