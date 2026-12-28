# Working copies, document rungs, and design notes (of the Documents and snapshots view)

Up: [the Documents and snapshots view](README.md)

This file holds the full prose for two kinds of document, working copies, document rungs, copy elements, publications, design tools, waits and endings, interfaces, and design from [the Documents and snapshots view](README.md), split out of its README by section to keep that README within its size budget (EE-416). No accepted design was removed.

## Two kinds of document, one kind of view

Every document is a rendered view, with a layout, a template and loading states. It holds no state of its own. It renders records; an export to PDF, Word or slides is a snapshot of it. In the web app a document is a React view built with Next.js and shadcn, decided for stage 1. That realization belongs to a binding view.

| | Document of a process group's set | Key document |
|---|---|---|
| Where | in the set of its process group (level 2), produced by an activity (level 4); steps and tasks produce its parts ([EE-566](../../decisions/EE-566.json)) | declared by a function at level 1, or by the view that owns the node kind it is bound to (EE-380), any number |
| Title | its own; the cover of the set takes the head noun of the level 2 name ("1.1 Define the business concept and long-term vision" gives "Business concept and long-term vision") | its own (business plan, pitch deck, SWOT, board update) |
| Sections | its own parts; an activity that makes only a part of a document owns that named part | its own outline |
| Reads | the records its process group owns ([B7](../B7-ownership-and-master-records/README.md)) | records from anywhere, compiled |
| Owner | its own, with its own approver, retention and lifecycle | the function or view that declares it |
| Purpose | what its activity has to show | an instrument activities use (a mechanism in ICOM), for one or more audiences |

Each process group keeps a cover of one page. It lists the documents of the set and the state of each, and holds none of their contents. The set replaces the one master document per process group, which nobody approved, versioned or handed over as a whole.

A view that owns a node kind may declare a document kind bound to it, as the Decisions view declares the disputed-question article and the FAQ entry for a decision (EE-380); that view's owning element owns its artifact. A key document is a compiled output ([B4](../B4-output-types-and-derivation/README.md)). It cites records and adds no facts. It obeys the boundary rule of [B1](../B1-levels-0-to-6/README.md), so it reads only what its function receives at level 1. A business plan in Strategy makes Strategy declare Finance's budget and Products' roadmap as inputs. Its audiences come from the audience catalog; a key document may have several, such as the co-founders, the team and investors. One key document may serve activities in several functions.

A section whose record is missing renders its RecordMissing chain ([B8](../B8-inputs-import-fail-request/README.md)): what is blocked, who owns it, what it would take. The documents of a set, their cover and key documents are views beside the web app's other views, such as a CRM board, a table and a calendar.

Each of the 57 document kinds in today's catalog maps to a document of a set or to a key document. Nobody has written that mapping yet.

## Working copies

A working copy is a rendered document a person keeps working on inside the box, mainly to design it. A person may apply a template, rearrange the layout, restyle it, reorder or drop sections. A working copy is not a snapshot, a frozen copy that leaves the box. Every bound passage in a working copy keeps its source: the record, the field, and the hash of the words it was copied from, its base.

### Three permissions per bound passage

| Permission | Covers | Default |
|---|---|---|
| Design | template, layout, styling, reordering, removing a passage | open to anyone who may open the working copy |
| Wording | changing the passage's words in this working copy only | per field; can be locked (the vision to the founder, even in a presentation) |
| Record | changing the record itself | today's decision rights and person-only writes |

A lock covers wording, never presence. A person with design permission may drop the vision slide but may not reword it. Applying a template touches design only, so it never changes a word or a fact.

The three permissions live in the permission configuration, one per role (EE-308), beside its write reach and decision rights. Key people grant them to others through delegation. A grant never exceeds the grantor's own; every chain of grants reaches the founder.

### Edit, ask, update

When someone rewords a bound passage, the working copy marks it "edited from the record" and asks: "Update the record to match?"

- Yes, from someone with authority over the record, and the record has not moved since the base: the record is written in their name, through the router, with provenance.
- Yes, from someone without that authority, or when the record moved since the base: a proposal is filed to the owner, who decides (a person's decision). Nothing is overwritten.
- No: the new words stay in this working copy only, marked as edited, so no one takes them for the official wording.

### Model check

[Snapshot.tla](models/snapshot/Snapshot.tla), TLC with `-deadlock`.

| Config | Result | Rule it guards |
|---|---|---|
| [Design.cfg](models/snapshot/Design.cfg) (staff granted wording) | no error, 180 distinct states | all four below |
| [DesignLocked.cfg](models/snapshot/DesignLocked.cfg) (wording locked to the founder) | no error, 126 distinct states | all four below |
| [NoWordingPerm.cfg](models/snapshot/NoWordingPerm.cfg) | NoLockedReword violated | someone without wording permission rewords a locked passage |
| [NoRecordAuth.cfg](models/snapshot/NoRecordAuth.cfg) | NoUnauthorizedWrite violated | a yes from someone without authority writes the record |
| [NoBase.cfg](models/snapshot/NoBase.cfg) | NoLostUpdate violated | the record moved after the copy and a yes overwrote the newer words |
| [NoMark.cfg](models/snapshot/NoMark.cfg) | EditedIsMarked violated | reworded words shown as if they were the record's |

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

## Rungs, copy elements and publications

A document holds no state of its own, but three things around it do. Each is a node kind on the one graph, with a build contract in this view.

- A document rung is one form of one document kind, such as the reading copy of the site copy.
- A copy element is one passage of the public site's words, such as the tagline, settled by its own decision.
- A publication is one channel's live copy, such as the website. It is the snapshot that leaves the box for the public. A snapshot sent to one party is a disclosure instead ([B4](../B4-output-types-and-derivation/README.md) rule 2).

### Document rungs

A document kind climbs a ladder of rungs: the reading copy, then an interactive form (slides or a page), then the live page. Each rung of each kind is its own node, `document/<kind>#<rung>`, with five states:

- **Missing.** Nothing is rendered.
- **Drafted.** Code rendered the rung from the records, once the rung below was approved.
- **Approved.** A person read the rung and approved it.
- **Stale.** A record the rung binds moved after the rung was built. Every rung above it goes stale too.
- **Published.** A person published the rung under a decided public-commitment decision.

Code renders a rung. Only a person approves one; an agent's approval is held for a person. Only a person publishes; an agent's publish is refused. Only code marks a rung stale, when a write to a record the rung binds lands. Two rules hold: a rung above the first is drafted only on an approved rung below (`LadderHolds`), and a rung is published only with a decided public-commitment decision (`PublishedNeedsDecision`).

```mermaid
stateDiagram-v2
  [*] --> missing
  missing --> drafted: code renders it (the rung below is approved)
  stale --> drafted: code renders it again (the rung below is approved)
  drafted --> approved: a person approves
  approved --> published: a person publishes (public-commitment decided)
  drafted --> stale: a bound record moves
  approved --> stale: a bound record moves
  published --> stale: a bound record moves
```

The build contract is [document](kinds/document.json).


### Copy elements

Each passage of the public site's words is one marketing message record, settled by its own decision. Each passage is its own node, `copy-element/<element>`, with six states:

- **Missing.** It has no record, and no question is asked.
- **Held.** An agent's draft of its record waits for a person at the gate.
- **Undecided.** Its decision is open or deferred.
- **Decided.** A person chose the words, and the merge has not written the record.
- **Withdrawn.** A person took the question off the table.
- **Live.** Its record exists. Only a live element passes the copy gate.

The drafter, code, files the decision with options. A model writes the options, and they reach the graph only through the drafter's schema and citation checks. A person merges the chosen words. The decision kind holds who decides, withdraws and reopens, and the element only hears those acts, as reactions code fires.

Three rules come from the model check. A decided element is never drafted over: the gate names the merge, the step that writes the record (`AdviceWorks`). A withdrawn element is asked again only when a person names it, under a fresh decision. The build writes its record only when the copy gate still says what it said when the build started (`RecordTrue`).

A copy element and a document rung do not overlap. When an element's record goes live or changes, the rungs that bind it hear `bound-record-changed`.

The build contract is [copy-element](kinds/copy-element.json).


### Publications

Each channel of a business has one node, `publication/<channel>`, with six states:

- **Unpublished.** Nothing was asked yet.
- **Requested.** A person asked to publish these exact bytes, and the public-commitment decision for them waits on a person.
- **Deploying.** The publisher started the deploy of the decided bytes.
- **Live.** The check read back from the host the decided bytes.
- **Stale.** The page is live, and the records it was built from moved.
- **Failed.** The check read back other bytes, or nothing.

Only a person requests a publication or rolls one back, and an agent is refused, because each is a public commitment made under the business's name. The publisher, code, deploys only the decided bytes. Only the check that reads the host's bytes back says a deploy is live or failed. Two rules hold: nothing goes live without a person's decision for exactly those bytes (`LiveWasDecided`), and what the manifest calls live is what the host serves (`LiveIsServed`).

```mermaid
stateDiagram-v2
  [*] --> unpublished
  unpublished --> requested: a person asks (new bytes)
  requested --> deploying: the publisher deploys (decision decided)
  deploying --> live: the check reads back the decided bytes
  deploying --> failed: the check reads back other bytes
  live --> stale: code rebuilds from changed records
  requested --> unpublished: code rebuilds (nothing was live), or the decision is refused
  requested --> stale: code rebuilds (a version was live)
  stale --> requested: a person asks again or rolls back
  failed --> requested: a person asks again or rolls back
  live --> requested: a person asks for new bytes or rolls back
```

The build contract is [publication](kinds/publication.json).


### Model check: rungs, copy elements and publications

Checked on TLC 1.8.0 on 2026-12-16. A step is one action of the model.

| Config | Result |
|---|---|
| [Document.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/Document.cfg) (every guard on) | holds, 20 distinct states |
| [DocumentNoLadder.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.cfg) (the live page with no ladder guard) | `LadderHolds` breaks in 1 step: the live page is drafted while the reading copy is missing |
| [CopyFixed.cfg](models/copy/CopyFixed.cfg) (the gate and the build as designed) | holds, 4,004 distinct states |
| [Copy.cfg](models/copy/Copy.cfg) (the gate and the build before the fix) | `AdviceWorks` breaks in 2 steps: a person decides an element's words, and the gate names a draft that cannot move it |
| [CopyRecord.cfg](models/copy/CopyRecord.cfg) (`RecordTrue` alone, before the fix) | `RecordTrue` breaks in 4 steps: the one-shot choice is taken back while the pages build, and the record says one-shot |
| [Publish.cfg](models/publish/Publish.cfg) (with the read-back check) | holds, 44 distinct states |
| [PublishNoVerify.cfg](models/publish/PublishNoVerify.cfg) (live when the deploy returns) | `LiveIsServed` breaks in 4 steps: a person asks and decides, the deploy starts, and the manifest says live with nothing read back from the host |

[DocumentNoLadder.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.tla) is [Document.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/Document.tla) with the ladder guard taken off and nothing else changed.

## Design tools

The outside design tools a document can be exported to or edited in are in [D8](../D8-outside-design-tools/README.md).

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, with its local fixes.

1. A proposal filed to a record's owner is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). Meanwhile the passage stays edited in the working copy, so nothing is blocked.
2. A proposal outlives its working copy as its own decision until the owner answers or the proposer withdraws it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)). A discarded working copy is abandoned. A revoked wording permission keeps existing edits marked and refuses new ones.
3. When a bound record changes under a passage the person edited, the working copy shows the drift and offers an update. It never rewrites an edited passage on its own.

## Interfaces

The black-box view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contracts [document](./kinds/document.json) (version 8ded0b95656f), [publication](./kinds/publication.json) (53ba0f1a1344) and [copy-element](./kinds/copy-element.json) (fe1ba8eb7757). Required faces and the requests filed against this view are below. Each row is realized by the same aspect's row in [Design](#design).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | the AI share of every publication, shown on every publish card ([AI publication controls](#ai-publication-controls), EE-400) | the audience of each document (authority view, prose); the publication policy's AI fields (venture control, off graph) |
| Function | a set of documents per process group, and key documents, each declared by a function or by the view that owns its bound kind (EE-380) | records from anywhere, compiled; the output types view's `Compiled` and disclosures (off graph) |
| Authority | anyone drafts a rung (an agent's draft is held); a person approves, publishes, requests a publication and rolls back; above a policy's second-approver line two distinct persons decide (EE-400) | the Decisions view's `decision`: a publication needs a decided public-commitment decision, decided by N distinct persons (request AP1); the authority view's entry classes (EE-387); the visibility ladder and the door's read filter (authority view, off graph) |
| Behavior | rungs missing, drafted, approved, stale, published; publications unpublished, requested, deploying, live, stale, failed; copy elements missing, held, undecided, decided, withdrawn, live | the Decisions view's `decide`, `withdraw` and `reopen` (a copy element moves on them) |
| Structure | artifact records, the publications manifest, marketing message records | the ownership view's `route` |
| Effects | render a rung; deploy and read back (fails `DeployFailed`); roll back; merge chosen words | `VentureFs`, `NaiveProcess`, `Deployer`, `PublishLock` |
| Observation | spans `document.render`, `publish`, `Deployer.deploy`, `publish.rollback`, `copy-element.*` | the timeline and the clock |
| Rules | `LadderHolds`, `PublishedNeedsDecision`, `LiveWasDecided`, `LiveIsServed`, `AdviceWorks`, `RecordTrue`, `LiveWithinCap`, `EnoughApprovers` | none |


Uses, each pinned to the hash of the member it names (now declared in [interface.json](interface.json); this earlier list is kept as written):

- `B6:decision.event.decide` pinned `830101ff9479` (behavior): a copy element moves on a decision's decide.
- `B6:decision.event.withdraw` pinned `830101ff9479` (behavior): a copy element moves on a decision's withdraw.
- `B6:decision.event.reopen` pinned `830101ff9479` (behavior): a copy element moves on a decision's reopen.
- `B6:decision` pinned `830101ff9479` (authority): a publication needs a decided public-commitment decision.

Off the graph, on the shrink-only list:

- B12, the audience of each document, the visibility ladder and the door's read filter (authority): authority view prose.
- B4, Compiled and disclosures (function): output types view, no kind.
- B7, the route (structure): ownership view prose.

Requests filed against this view:

- R1, raised by the argument graph design in the Decisions view: a disputed-question article and an FAQ entry per decision. Status approved, answered by cmsg_01TRojivaFzywKqAKrsycdv8D1DxYKk3Jfth6fetho3b6U: a view may declare a document kind bound to one of its own node kinds (EE-380).
- R4, raised by the argument graph design in the Decisions view: may a published FAQ show a model-drafted argument. Status approved, answered by cmsg_01TRojivaFzywKqAKrsycdv8QA13MwTkQ1CmNPDEzAJH6t: covered by LiveWasDecided: the public-commitment decision covers exactly the published bytes, no new interface (EE-381).

Requests raised by this view and still open: AP1 to the Decisions view and AP2 to the web app view ([AI publication controls](#ai-publication-controls)).

## Design

The white-box view: how each face above is met, from the same kind contracts.

| Aspect | How it is met |
|---|---|
| Purpose | the publication policy's AI fields, signed by a person; the AI share derived from the timeline's entry classes ([AI publication controls](#ai-publication-controls)) |
| Function | the two kinds of document in [Two kinds of document, one kind of view](#two-kinds-of-document-one-kind-of-view), rendered from records |
| Authority | the door refuses `publish` and `rollback` unless a person originates them, and every system event from the wrong party |
| Behavior | the move tables: document 7 moves, publication 14, copy element 21 |
| Structure | artifact owned by the function declaring the document kind (level 1), or by the view that owns the bound kind; the publications manifest and marketing messages owned by Marketing and sales |
| Derivation | rung state (5 worked examples), unmet section requirements (2), publication state (3), element state (6), whether the copy gate is shut (2) |
| Effects | a refused publish raises a request; `DeployFailed` raises a request; an `IoError` retries; `VentureFs`, `NaiveProcess` run, `Deployer` deploy and served, `PublishLock` |
| Observation | ordering by the sha256 of each bound record against `built_from`, the target sha256 and the manifest's earlier versions, and the order copy elements are read |


## Proposed decisions moved out of the README

Neither is decided.
They moved word for word out of [the README](README.md#folded-out-of-this-view) to keep the view README under 32 KB.

- **Proposed EE: Promote the publication policy to a first-class node kind.** Give policy versions a statechart (`in-force` to `superseded`) so deploy rechecks pin policy version ids cleanly.
- **Proposed EE: Serialize concurrent publishes per channel.** Add a channel publish lock so two publishes to one channel cannot race on the publications manifest.

## Decisions on copies, publishing, exports and design tools

- **Working copy versus snapshot (2026-12-15 13:45Z):** editable in-box design copy is a working copy; snapshot means only the frozen copy leaving the box ([B4](../B4-output-types-and-derivation/README.md) rule 2).
- **AI publication controls (EE-400, EE-401, 2026-12-17):** AI share is computed from timeline entry classes, enforced at request and deploy recheck, with distinct-person approver sets.
- **Renderings, document kind parts, issuance and exports (2026-12-15 07:07Z to 07:41Z, Torian):** defined in [document-kinds.md](document-kinds.md). The box lives only on the Naive platform, so every export is a snapshot (card, 07:33Z).
- **Platform-independent separation:** React/Next.js rendering and outside design tools (Google Slides, PPTX, Canva, Gamma, Figma) belong in binding views ([D8](../D8-outside-design-tools/README.md)).

## Open work

1. **The documents of a set, key document views, working copies, and drift detection:** implement compiled views, per-passage permissions, drift detection, and R5 rebinding when a document definition or bound field schema changes (row 1).
2. **Door admission for rungs and copy elements:** enforce code-only draft senders, drafter/person senders on copy elements, timeline element events, and superseded rung state.
3. **Channel publish serialization and hosted deploy hook:** serialize concurrent publishes per channel and wire the hosted deploy host hook.
4. **AI publication controls and publication policy kind (EE-400, EE-401):** implement AI policy fields as a node kind, AI-share derivation, request guard, deploy recheck, publish card share line, and detector step, plus close outgoing requests AP1 and AP2.

## Built and not built

Built or not: the router, gate, decisions, delegation, permission configuration and read-back of edits are built. The documents of a set and their cover, key document views, working copies, per-passage permissions and drift detection are not built.

Not built (owner F-master): code as the one sender of a draft, because the code still lets anyone draft; the door asking a rung's two rules at a write, so the ladder is still checked at rest; and a superseded state for a rung that a newer document replaces.

Not built (owner F-master): the drafter as the one sender of a draft and a person as the one sender of a merge, because the code still lets anyone fire both; element events on the timeline, because the state is read back from the business folder on each call; and the door admitting a message record's write through the element.

Not built (owner F-master): a rule for two publishes of one channel at once, because both write the manifest and nothing serializes them; and a deploy host hook for a hosted run.

The publication policy has no node kind, so which version is in force and which is superseded is not built as a statechart; until it is, a policy version is the latest person's act on the record.

The AI policy fields, the AI share, the request guard, the deploy recheck, the publish card's share line and the detector step are not built.

## Fold notes moved out of the README

These notes moved word for word out of [the README](README.md#folded-out-of-this-view) to keep the view README under 32 KB.

- Torian's ask of 2026-12-17 09:22Z and his 10:26Z instruction to take recommendations (EE-400, EE-401): AI publication controls added as their own section.
- 2026-12-17: added the Interfaces and Design sections (EE-376, EE-379); a key document may be declared by the view that owns its bound node kind as well as by a function (EE-380).
- Torian's yes 2026-12-15 13:45Z (pstack review renames): the editable design copy is a "working copy". "Snapshot" now means only the frozen copy that leaves the box ([B4](../B4-output-types-and-derivation/README.md) rule 2). The model file keeps its name.
- pstack review 2026-12-15: the runtime view writes the mission at strategy/business-strategy#mission ("foundation" was retired); the chart gains accept, decline and refile; the open questions were dropped.
- "React view in the web app (Next.js and shadcn)" now reads "rendered view", with the React and Next.js realization noted as binding, so the metamodel names no web framework.
- 2026-12-26: the one master document per process group, with a section per process, left this view; a set of documents with a cover replaces it ([EE-566](../../decisions/EE-566.json)).
- Master document reads now name the process group's master record (section 20, decided 15:15Z to 15:23Z, after section 18). (confirmed by Torian 04:18Z) that a master document is the rendering of its process group's master record.
- Key documents are marked as compiled outputs (section 22's output types, Compiled), linking [B4](../B4-output-types-and-derivation/README.md).
- References to sections 14, 16 and 17 now link [C5](../C5-channels-activities-conversations-identity-and-con/README.md), [B8](../B8-inputs-import-fail-request/README.md) and [B1](../B1-levels-0-to-6/README.md); internal section numbers removed; the runtime view's hosted box now names the Naive platform.
- Phase A (per-audience rendering and the send log, the fifth step of section 18) is built and its disclosure lifecycle is designed in [C2.11](../C2-11-risk-and-compliance-apqc-11-0/README.md); this view's stage line still says the send log is implemented, evidence to link.
- (confirmed by Torian 04:18Z) "Design tools" names specific outside tools (Google Slides, PPTX, Canva, Gamma, Figma): it is specific to those tools, so it may belong in a binding view rather than the metamodel.
