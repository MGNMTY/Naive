# Master design 18: master documents, key documents and snapshots (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [B9](views/B9-documents-and-snapshots.md), [plans](outside-the-design/plans.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only. Decided with Torian 13:35Z to 13:49Z in thread "Fold APQC scaffold into graph machine". Builds on section 17 (level contract) and the decision that documents are rendered views, not records.

## 1. Two kinds of document, one kind of view

Every document is a React view in the web app (Next.js and shadcn, decided for stage 1): layout, template and loading states. It holds no state of its own. It renders records, and an export (PDF, Word, slides) is a snapshot of it.

| | Master document | Key document |
|---|---|---|
| Where | one per process group (level 2) | declared by a function at level 1, any number |
| Title | the head noun of the level 2 name ("1.1 Define the business concept and long-term vision" gives "Business concept and long-term vision") | its own (business plan, pitch deck, SWOT, board update) |
| Sections | one per level 3 process; a level 4 activity is a subsection only when it produces a record; tasks and steps never show | its own outline |
| Reads | its process group's own records | records from anywhere, compiled |
| Purpose | the state of that process group | an instrument activities use (a mechanism in ICOM), for one or more audiences |

A key document is compiled: it cites records and adds no facts. It obeys the boundary rule of section 17, so it reads only what its function receives at level 1; a business plan in Strategy makes Strategy declare Finance's budget and Products' roadmap as inputs. Its audiences come from the audience catalog and may be several (co-founders and team as well as investors). One key document may serve activities in several functions.

A section whose record is missing renders its RecordMissing chain (section 16): what is blocked, who owns it, what it would take. Master documents and key documents are views beside the others the web app has (a CRM board, a table, a calendar).

The 57 document kinds in today's catalog each map to a master document or a key document (not done).

## 2. Snapshots

A snapshot is a frozen copy of a rendered document that a person keeps working on, mainly to design it: apply a template, rearrange the layout, restyle it, reorder or drop sections. Every bound passage in it keeps its source: record, field, and the hash of the words it was copied from (its base).

### 2.1 Three permissions per bound passage

| Permission | Covers | Default |
|---|---|---|
| Design | template, layout, styling, reordering, removing a passage | open to anyone who may open the snapshot |
| Wording | changing the passage's words in this snapshot only | per field; can be locked (the vision to the founder, even in a presentation) |
| Record | changing the record itself | today's decision rights and person-only writes |

A lock covers wording, never presence: a person with design permission may drop the vision slide, not reword it. Applying a template touches design only, so it can never change a word or a fact.

These live in the permission configuration (one per role, EE-308) beside its write reach and decision rights. Key people grant them to others through delegation: a grant never exceeds the grantor's own, and every chain reaches the founder.

### 2.2 Edit, ask, update

When someone rewords a bound passage, the snapshot marks it "edited from the record" and asks: "Update the record to match?"

- Yes, from someone with authority over the record, and the record has not moved since the base: the record is written in their name, through the router, with provenance.
- Yes, from someone without that authority, or when the record moved since the base: a proposal is filed to the owner, who decides (a person's decision). Nothing is overwritten.
- No: the new words stay in this snapshot only, marked as edited, so no one mistakes them for the official wording.

### 2.3 Model check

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
  asking --> edited: no (snapshot only)
  proposed --> edited: owner decides (record may change)
```

## 3. Runtime view: a team member restyles the pitch deck

Trigger: a team member opens the pitch deck key document, takes a snapshot and applies a new template; they then change the vision wording, which is locked to the founder, and the mission wording, which they are granted.

```mermaid
sequenceDiagram
  box Hosted (platform)
    participant W as web app (snapshot)
    participant R as router and gate
    participant D as decision queue
  end
  box Outside
    participant T as team member
    participant F as founder
  end
  T->>W: snapshot pitch deck, apply template
  Note over W: design layer only; every bound passage keeps base
  T->>W: reword vision
  W-->>T: refused (wording locked to founder)
  T->>W: reword mission
  Note over W: mission passage: bound to edited
  W->>T: update the mission record to match?
  T->>W: yes
  W->>R: propose write foundation/mission (team member has no record authority)
  R->>D: proposal filed to founder
  Note over D: decision: open
  F->>D: decide
  alt founder accepts and record unmoved
    D->>R: write foundation/mission (founder's name, provenance)
    Note over W: passage: edited to bound
  else founder declines
    Note over W: passage stays edited in this snapshot only
  end
```

Failure path (from `NoBase.cfg`): the founder edits the mission record directly while the proposal is open; accepting the stale proposal would overwrite it, so the write compares with the base and the decision is refiled showing both versions.

Built or not: the router, gate, decisions, delegation, permission configuration and read-back of edits are built. Master and key document views, snapshots, per-passage permissions and drift detection are not built.

## 4. Design tools (decided 13:52Z to 13:56Z)

Design tools (Google Slides, PowerPoint, Canva, Gamma, Figma) are mechanisms outside the box, reached through a connection (Nango behind the connection port, section 14), with credentials outside the box. Our permissions do not reach inside them. What comes back passes a lint at the door, and the lint is where the permissions bite.

### 4.1 Three ways to connect

| Tier | Tools | Out | Back |
|---|---|---|---|
| Structured round trip | Google Slides (first); Canva where its API allows | each bound passage as a text element whose object id is the passage id, its base in our snapshot | read text by object id, run section 2.2's loop per passage |
| File round trip | PPTX and DOCX files (first; covers PowerPoint, whose API only moves files) | passage id in the shape name and alt text | parse the file, match by id; text with no id is "unmatched" |
| Generate only | Gamma | the compiled content as the prompt or template input | no ids survive; every sentence goes through the citation check |

What each tool allows (checked 2026-12-14): Google Slides reads and writes every element (`presentations.batchUpdate`, `replaceAllText`); Canva Connect creates designs and exports them, autofill from brand templates needs Enterprise, text read-back is unconfirmed; Figma's REST API is read-only and canvas writes run only through its remote MCP server in beta; Gamma generates, edits by instruction and exports PDF and PPTX on every plan; Microsoft Graph moves PowerPoint files and exposes no editing.

Each connection's capability manifest (section 14, declared, verified or broken) names its tier.

### 4.2 The lint at the door

Every return is a new snapshot version, linted before anything else:

| Rule | Code that exists today |
|---|---|
| Locked wording equals its record word for word | not built (per-passage permissions, section 2.1) |
| Every fact matches its record | citation check `stringCheck` (EE-260) |
| Brand, voice, headings, length | artifact lint design rules |
| Public words | publish lint |
| No private field to the wrong audience | `check-audience.ts`, `check-private.ts` |
| Reworded or unmatched passages | section 2.2 loop (ask, propose, or mark edited) |

A failing return is never dropped. It is kept as a snapshot version with its findings, and it cannot be approved or sent until each finding is fixed or a person with authority updates the record. So a vision reworded in Canva is possible, and never leaves the business until it matches the record again.

### 4.3 Runtime view: a deck goes to Google Slides and back

```mermaid
sequenceDiagram
  box Hosted (platform)
    participant W as web app (snapshot)
    participant C as connection (Google Slides)
    participant L as return lint
  end
  box Outside
    participant G as Google Slides
    participant T as team member
  end
  W->>C: export snapshot v1 (object id = passage id)
  C->>G: batchUpdate create
  T->>G: restyle, reword mission and vision
  G-->>C: change signal or person presses "bring back"
  C->>W: read elements by object id (snapshot v2)
  W->>L: lint v2
  alt vision locked and reworded
    L-->>W: finding: locked wording; v2 cannot be approved or sent
  else mission reworded, permitted
    L-->>W: passage edited; ask "update the record?" (section 2.2)
  end
  Note over W: v2 kept with findings; v1 unchanged
```

Failure path: an element whose object id the tool dropped or duplicated (copy and paste) is unmatched, so its text is checked as new words by the citation check and never matched to the wrong record. The edit loop itself is the one model-checked in 2.3.

Built or not: the citation check, artifact lint, publish lint and audience checks are built; the connection kind exists; the Slides and PPTX adapters, id tagging and the return lint are not built.

## 5. Phase A: per-audience rendering and the send log (decided 14:06Z, build)

Built on today's code; the web app and React views (phase B) reuse the same levels and records.

1. **Clearance.** Field visibility (`engine/visibility.ts`) gains a `partner` level between public and internal. Each audience in `functions/audiences.json` gets a clearance (public for the public; partner for investor, lender, advisor, counsel, partner, customer, supplier and regulator; internal for founder, team, employee and board; confidential only through a record's access list). Rendering for an audience is a pure filter: a field above the reader's clearance renders as "withheld" with its citation, never as a blank and never as its value.
2. **Disclosure record.** One record per send: the party, the audience, the document kind, the sha256 of the exact bytes, the channel, the person who approved it and when, logged and delivered times. Its status follows a generated node kind: drafted, approved (a person only), logged, delivered. "What does party X know" is a derived view over these records; "what changed since" renders the same document as of the send time (`readAsOf`) and diffs it with now.
3. **Classification.** An agent proposes a level for each field in batches (the sidecar's `proposed`), and a person approves, as public wording is approved today. Until then every field is internal.

### 5.1 Model check

`models/disclosure/Disclosure.tla`, TLC with `-deadlock`.

| Config | Result | Rule |
|---|---|---|
| `Design.cfg` | no error, 14 distinct states | all five below |
| `DeliverFirst.cfg` | NeverUnlogged violated | delivering before the log leaves a send nobody recorded |
| `AgentApproves.cfg` | OnlyPersonApproves violated | an agent approves what an outsider receives |
| `NoHashCheck.cfg` | SentIsApproved violated | a record changed after approval and the changed bytes went out |
| `NoFilter.cfg` | NothingWithheldLeaks violated | a field above the audience's clearance reaches the party |

A record that changes after approval holds the send at approved until a person approves the new bytes.

## 6. Open

- Canva, Gamma and Figma adapters after Slides and PPTX.
- Mapping the 57 catalog kinds to master and key documents.
