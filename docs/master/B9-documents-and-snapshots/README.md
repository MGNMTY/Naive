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
| Serves | FD5 (documents are compiled views of records), FD3 (only a person commits the business in public) |

## Two kinds of document, one kind of view

Every document is a rendered view, with a layout, a template and loading states. It holds no state of its own. It renders records, and an export to PDF, Word or slides is a snapshot of it. In the web app a document is a React view built with Next.js and shadcn, decided for stage 1. That realization belongs to a binding view.

| | Master document | Key document |
|---|---|---|
| Where | one per process group (level 2) | declared by a function at level 1, or by the view that owns the node kind it is bound to (EE-380), any number |
| Title | the head noun of the level 2 name ("1.1 Define the business concept and long-term vision" gives "Business concept and long-term vision") | its own (business plan, pitch deck, SWOT, board update) |
| Sections | one per level 3 process; a level 4 activity is a subsection only when it produces a record; tasks and steps never show | its own outline |
| Reads | its process group's own records, including its master record ([B7](../B7-ownership-and-master-records/README.md)) | records from anywhere, compiled |
| Purpose | the state of that process group | an instrument activities use (a mechanism in ICOM), for one or more audiences |

A view that owns a node kind may declare a document kind bound to it, as the Decisions view declares the disputed-question article and the FAQ entry for a decision (EE-380); its artifact is owned by that view's owning element. A key document is a compiled output ([B4](../B4-output-types-and-derivation/README.md)). It cites records and adds no facts. It obeys the boundary rule of [B1](../B1-levels-0-to-6/README.md), so it reads only what its function receives at level 1. A business plan in Strategy makes Strategy declare Finance's budget and Products' roadmap as inputs. Its audiences come from the audience catalog, and a key document may have several, such as the co-founders, the team and investors. One key document may serve activities in several functions.

A section whose record is missing renders its RecordMissing chain ([B8](../B8-inputs-import-fail-request/README.md)): what is blocked, who owns it, what it would take. Master documents and key documents are views beside the web app's other views, such as a CRM board, a table and a calendar.

Each of the 57 document kinds in today's catalog maps to a master document or a key document. Nobody has written that mapping yet.

## Working copies

A working copy is a copy of a rendered document that a person keeps working on inside the box, mainly to design it. A person may apply a template, rearrange the layout, restyle it, and reorder or drop sections. A working copy is not a snapshot, which is a frozen copy that leaves the box. Every bound passage in a working copy keeps its source: the record, the field, and the hash of the words it was copied from, called its base.

### Three permissions per bound passage

| Permission | Covers | Default |
|---|---|---|
| Design | template, layout, styling, reordering, removing a passage | open to anyone who may open the working copy |
| Wording | changing the passage's words in this working copy only | per field; can be locked (the vision to the founder, even in a presentation) |
| Record | changing the record itself | today's decision rights and person-only writes |

A lock covers wording, never presence. A person with design permission may drop the vision slide but may not reword it. Applying a template touches design only, so it never changes a word or a fact.

The three permissions live in the permission configuration, one per role (EE-308), beside its write reach and decision rights. Key people grant them to others through delegation. A grant never exceeds the grantor's own, and every chain of grants reaches the founder.

### Edit, ask, update

When someone rewords a bound passage, the working copy marks it "edited from the record" and asks: "Update the record to match?"

- Yes, from someone with authority over the record, and the record has not moved since the base: the record is written in their name, through the router, with provenance.
- Yes, from someone without that authority, or when the record moved since the base: a proposal is filed to the owner, who decides (a person's decision). Nothing is overwritten.
- No: the new words stay in this working copy only, marked as edited, so no one mistakes them for the official wording.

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

## Runtime view: a team member restyles the pitch deck

Trigger: a team member opens the pitch deck key document, takes a working copy and applies a new template. The team member then changes the vision wording, which is locked to the founder, and the mission wording, which the team member is granted.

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
  alt no wording permission check (NoWordingPerm.cfg)
    T->>W: reword vision
    Note over W: vision passage: bound to edited, by someone the lock excludes
  end
  alt no record authority check (NoRecordAuth.cfg)
    W->>R: write strategy/business-strategy#mission in the team member's name
    Note over W: mission passage: edited to bound, written by someone with no authority
  end
  alt no edited mark (NoMark.cfg)
    T->>W: reword mission
    Note over W: mission passage: stays bound, so the new words pass as the record's
  end
```

Failure paths. Each bug config is one way the design could go wrong, and TLC breaks each one.

- [NoBase.cfg](models/snapshot/NoBase.cfg) breaks `NoLostUpdate` in 3 steps. The founder rewords the mission in a working copy, the mission record moves under it, and a yes overwrites the newer words. The design compares the record with the base on write, so the decision is refiled with both versions.
- [NoWordingPerm.cfg](models/snapshot/NoWordingPerm.cfg) breaks `NoLockedReword` in 1 step. A team member rewords the vision, which is locked to the founder. The design checks wording permission before the reword, so the reword is refused, as the runtime view shows.
- [NoRecordAuth.cfg](models/snapshot/NoRecordAuth.cfg) breaks `NoUnauthorizedWrite` in 2 steps. A team member rewords the mission and answers yes, and the mission record is written in the team member's name. The design checks record authority on the yes, so the yes files a proposal to the founder instead.
- [NoMark.cfg](models/snapshot/NoMark.cfg) breaks `EditedIsMarked` in 1 step. A person rewords the mission and the passage stays marked bound. The design marks every reworded passage as edited.

Built or not: the router, gate, decisions, delegation, permission configuration and read-back of edits are built. Master and key document views, working copies, per-passage permissions and drift detection are not built.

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

Code renders a rung. Only a person approves one, and an agent's approval is held for a person. Only a person publishes, and an agent's publish is refused. Only code marks a rung stale, when a write to a record the rung binds lands. Two rules hold: a rung above the first is drafted only on an approved rung below (`LadderHolds`), and a rung is published only with a decided public-commitment decision (`PublishedNeedsDecision`).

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

Not built (owner F-master): code as the one sender of a draft, because the code still lets anyone draft; the door admitting an artifact write through the rung, so the ladder is still checked at rest; and a superseded state for a rung that a newer document replaces.

### Copy elements

Each passage of the public site's words is one marketing message record, settled by its own decision. Each passage is its own node, `copy-element/<element>`, with six states:

- **Missing.** It has no record, and no question is asked.
- **Held.** An agent's draft of its record waits for a person at the gate.
- **Undecided.** Its decision is open or deferred.
- **Decided.** A person chose the words, and the merge has not written the record.
- **Withdrawn.** A person took the question off the table.
- **Live.** Its record exists. Only a live element passes the copy gate.

The drafter, which is code, files the decision with options. A model writes the options, and they reach the graph only through the drafter's checks of schema and citations. A person merges the chosen words. The decision kind holds who decides, withdraws and reopens, and the element only hears those acts, as reactions code fires.

Three rules come from the model check. A decided element is never drafted over: the gate names the merge, the step that writes the record (`AdviceWorks`). A withdrawn element is asked again only when a person names it, under a fresh decision. The build writes its record only when the copy gate still says what it said when the build started (`RecordTrue`).

A copy element and a document rung do not overlap. When an element's record goes live or changes, the rungs that bind it hear `bound-record-changed`.

The build contract is [copy-element](kinds/copy-element.json).

Not built (owner F-master): the drafter as the one sender of a draft and a person as the one sender of a merge, because the code still lets anyone fire both; element events on the timeline, because the state is read back from the business folder on each call; and the door admitting a message record's write through the element.

### Publications

Each channel of a business has one node, `publication/<channel>`, with six states:

- **Unpublished.** Nothing was asked yet.
- **Requested.** A person asked to publish these exact bytes, and the public-commitment decision for them waits on a person.
- **Deploying.** The publisher started the deploy of the decided bytes.
- **Live.** The check read back from the host the bytes that were decided.
- **Stale.** The page is live, and the records it was built from moved.
- **Failed.** The check read back other bytes, or nothing.

Only a person requests a publication or rolls one back, and an agent is refused, because each is a public commitment made under the business's name. The publisher, which is code, deploys only the decided bytes. Only the check that reads the host's bytes back says a deploy is live or failed. Two rules hold: nothing goes live without a person's decision for exactly those bytes (`LiveWasDecided`), and what the manifest calls live is what the host serves (`LiveIsServed`).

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

Not built (owner F-master): a rule for two publishes of one channel at once, because both write the manifest and nothing serializes them; and a deploy host hook for a hosted run.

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

[DocumentNoLadder.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.tla) is [Document.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/Document.tla) with the ladder guard taken off, and nothing else changed.

## Runtime view: the site's words go from a draft to a build

Trigger: the site map plans the tagline, and no tagline record exists. The copy gate names a draft.

```mermaid
sequenceDiagram
  box Naive (laptop)
    participant D as drafter
    participant M as model
    participant G as copy gate
    participant B as publish build
  end
  box Graph
    participant E as copy-element/tagline
  end
  box Outside
    participant P as person
  end
  G->>D: tagline is missing: draft it
  D->>M: drafting prompt with the records the words may cite
  M-->>D: three options
  Note over D: schema and citation checks pass
  D->>E: draft (decision copy-tagline filed)
  Note over E: missing to undecided
  P->>E: decide copy-tagline (on the decision's door, heard as decided)
  Note over E: undecided to decided
  P->>E: merge the chosen words
  Note over E: decided to live
  B->>G: stage 0, the gate
  G-->>B: passes, per element
  B->>G: stage 5, the gate again
  G-->>B: same mode, same unapproved elements
  Note over B: the build record is written
  alt the gate names a draft for a decided element (Copy.cfg)
    G->>D: tagline is missing: draft it
    Note over E: stays decided, and the draft cannot move it
  end
  alt the build writes what stage 0 saw (CopyRecord.cfg)
    P->>G: take the one-shot choice back while the pages build
    B->>B: stage 5 writes a one-shot record
    Note over B: the record says one-shot after the person said no
  end
```

End state: `copy-element/tagline` is live, and the build record says what the gate said when it was written.

Failure paths. [Copy.cfg](models/copy/Copy.cfg) breaks `AdviceWorks`: the element is decided and the gate names a draft, which cannot move it. The design refuses that path, because a decided element has no draft move and the gate names the merge instead. [CopyRecord.cfg](models/copy/CopyRecord.cfg) breaks `RecordTrue`: the person takes the one-shot choice back while the pages build, and stage 5 writes what stage 0 saw. The design refuses that path, because stage 5 runs the gate again and refuses the build when the gate changed.

## Runtime view: the site goes from records to a live page

Trigger: every passage of the site copy is live. A person asks for the website to be published.

```mermaid
sequenceDiagram
  box Naive (laptop)
    participant R as renderer
    participant X as publisher
    participant V as read-back check
  end
  box Graph
    participant RC as document/site-copy#reading-copy
    participant LV as document/site-copy#live
    participant PB as publication/website
  end
  box Outside
    participant P as person
    participant H as host
  end
  R->>RC: draft from the message records
  Note over RC: missing to drafted
  P->>RC: approve
  Note over RC: drafted to approved
  R->>LV: draft (the rung below is approved)
  Note over LV: missing to drafted
  P->>LV: approve
  Note over LV: drafted to approved
  P->>PB: request these bytes
  Note over PB: unpublished to requested
  P->>PB: decide the public-commitment decision
  X->>H: deploy the decided bytes
  Note over PB: requested to deploying
  X->>V: read back
  V->>H: what do you serve?
  H-->>V: the decided bytes
  V->>PB: verified
  Note over PB: deploying to live
  P->>LV: publish (decision decided)
  Note over LV: approved to published
  alt no ladder guard (DocumentNoLadder.cfg)
    R->>LV: draft while the reading copy is missing
    Note over LV: drafted on a rung nobody approved
  end
  alt live when the deploy returns (PublishNoVerify.cfg)
    H-->>X: deploy accepted, and the host serves nothing new
    X->>PB: live, with nothing read back
    Note over PB: live while the host does not serve the decided bytes
  end
```

End state: `publication/website` is live, the host serves the decided bytes, and `document/site-copy#live` is published.

Failure paths. [DocumentNoLadder.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.cfg) breaks `LadderHolds`: the live page is drafted while the reading copy is missing. The design refuses that path, because the draft's ladder guard fails until the rung below is approved, for a person too. [PublishNoVerify.cfg](models/publish/PublishNoVerify.cfg) breaks `LiveIsServed`: the deploy returns, nothing reads the host back, and the manifest says live while the host does not serve the decided bytes. The design refuses that path, because only the read-back check moves a publication to live, and only when the host serves the decided bytes.

## AI publication controls

Each business decides how much of what it publishes an agent may write, and code counts it exactly (EE-400).
The controls run only on a `publication`. Internal documents, working copies and disclosures to one party have no limit.

### The AI share

The AI share of a publication is derived from the timeline for exactly the bytes a person asks to publish. It is never stored. The decision record cites the bytes' sha256 and the policy version, so the share can be computed again.
Each character of the visible text gets one origin from the entry that wrote it (the three entry classes, [B12](../B12-authority-and-threat-model/README.md) section 3.1):

1. **Agent.** Text a draft wrote. Accepting a draft never changes who wrote it: acceptance is review, not writing.
2. **Person.** Text a person typed in an act from the business's own client.
3. **Outside.** Text a person pasted or uploaded, text in an act a harness relayed (origin grade relayed, [C5](../C5-channels-activities-conversations-identity-and-con/README.md)), and text in an observation. The door cannot see who wrote it (EE-401).
4. **Template.** Text the document's template adds, a label included. It is outside the share.

When a person edits a field, the words they keep keep their author, and the words they insert take the act's origin. The diff runs by word, so a rewritten sentence does not leave scattered letters attributed to the agent, and a run of four or more words that a person moves keeps its author. A character is a Unicode grapheme cluster of the visible text after NFC normalization, so an accented letter or an emoji counts once. The share is agent characters over agent, person and outside characters.

### The policy

The publication policy (`publication-policy.schema.json`, EE-025) is the control. Each channel rule may carry four fields:

| Field | Meaning | Default |
|---|---|---|
| `ai.cap` | the most agent characters one publication on this channel may carry; a request above it is refused | none |
| `ai.second_above` | above this many agent characters, the public-commitment decision needs two distinct persons from the rule's approvers | none |
| `ai.label` | `none`, `document` (one line naming the AI share) or `passage` (each agent passage marked); the label is template text inside the decided bytes | `none` |
| `ai.detector` | the outside service or local model that scores outside text, with its clearance ([B12](../B12-authority-and-threat-model/README.md) section 9) | absent |

A new business has no AI fields, so it has no cap, and the AI share still shows on every publish card.
Only a person changes the policy, by an act.

### Rules

- **Code enforces at publish.** The share is checked at the `request` and again at the `deploy`. A deploy whose policy or bytes changed since the request goes back to requested for a new decision. This is the copy gate's pattern (`RecordTrue`): check twice.
- **The detector never decides.** It scores only outside text, as a judge step through the model port ([D3](../D3-models-and-ai/README.md)). Its score is on the publish card and in the trace, and no guard reads it, so no policy can route on it.
- **Approvers are a set.** The same person deciding twice counts once.
- **A person's voice needs that person (EE-401).** When a channel rule's `role` names a person and an agent wrote any of the text, that person is one of the deciders. AI never speaks for a human.

### Model check

[AiShare.tla](models/ai-share/AiShare.tla), checked on TLC 1.7.4 with two persons, up to two agent characters and three versions of the bytes and of the policy.

| Config | Result |
|---|---|
| [AiShare.cfg](models/ai-share/AiShare.cfg) | holds, 16,640 distinct states |
| [AiShareNoRecount.cfg](models/ai-share/AiShareNoRecount.cfg) (no drop when the bytes change) | holds, 33,656 distinct states: the deploy recheck alone guards both rules, and dropping a request on new bytes is `LiveWasDecided`'s job |
| [AiShareNoRecheck.cfg](models/ai-share/AiShareNoRecheck.cfg) (no deploy recheck) | `EnoughApprovers` breaks in 5 steps |
| [AiShareNoRecheckCap.cfg](models/ai-share/AiShareNoRecheckCap.cfg) (no deploy recheck) | `LiveWithinCap` breaks in 6 steps |
| [AiShareSamePerson.cfg](models/ai-share/AiShareSamePerson.cfg) (approvals counted as a number) | `EnoughApprovers` breaks in 6 steps |
| [AiShareChart.cfg](models/ai-share/AiShareChart.cfg) (one byte and policy version) | holds, 496 states; draws the chart below |

`LiveWithinCap`: nothing live has more agent characters than the cap in force when it deployed. `EnoughApprovers`: above the second-approver line, two distinct persons decided the live bytes.

```mermaid
stateDiagram-v2
  s0: Unpublished
  s1: Requested, waiting on approvers
  s2: Decided, deploying
  s3: Live
  s4: Live, records moved
  [*] --> s0
  s0 --> s1: a person asks to publish these bytes [within the cap]
  s1 --> s0: an agent's draft is accepted into a bound record
  s1 --> s2: a person decides the public-commitment decision
  s2 --> s0: an agent's draft is accepted into a bound record
  s2 --> s3: the publisher deploys and reads back
  s2 --> s1: the policy or bytes changed since the request, decide again
  s3 --> s1: a person asks to publish these bytes [within the cap]
  s1 --> s4: an agent's draft is accepted into a bound record
  s2 --> s4: an agent's draft is accepted into a bound record
  s4 --> s1: a person asks to publish these bytes [within the cap]
```

### Runtime view: a blog post an agent mostly wrote

Trigger: the marketing agent drafts a 3,000-character post for the blog channel. The blog rule says `ai.cap` 2,500, `ai.second_above` 1,500, `ai.label` `document`, and a detector cleared for the public audience. People: the founder and a co-founder.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant C as Co-founder
    participant X as Detector service
    participant H as Host
  end
  box Naive platform
    participant D as Door
    participant S as AI share (code)
  end
  box Graph
    participant P as publication/blog
    participant Q as decision publications.blog-stamp
  end
  Note over D: the agent's draft enters as a draft entry, 3,000 agent characters
  F->>D: act: rewrites 600 characters, pastes a 300-character quote
  F->>P: request these bytes
  P->>S: AI share of the sha256 under policy v4
  S-->>P: agent 2,400, person 600, outside 300, share 0.73
  S->>X: the 300 outside characters only
  X-->>S: score 0.8, shown and never read by a guard
  Note over P: within the cap and above 1,500, so two approvers. unpublished to requested
  F->>Q: decide
  C->>Q: decide
  Note over Q: two distinct persons, decided
  P->>P: deploy recheck: same bytes, policy v4, two deciders
  Note over P: requested to deploying
  P->>H: deploy the decided bytes with the label line
  H-->>P: read back the decided bytes
  Note over P: deploying to live
  alt no deploy recheck (AiShareNoRecheckCap.cfg)
    F->>D: signs policy v5 with ai.cap 2,000 while deploying
    Note over P: deploying to live with 2,400 agent characters, over the cap
  end
  alt approvals counted as a number (AiShareSamePerson.cfg)
    F->>Q: decide again
    Note over P: the same person counts as two approvers
  end
```

End state: `publication/blog` is live. The decision cites the sha256 and policy v4. The trace holds two `publication.ai-share` spans, one per check. The label line was inside the decided bytes.

Failure paths. [AiShareNoRecheckCap.cfg](models/ai-share/AiShareNoRecheckCap.cfg) breaks `LiveWithinCap`: the founder signs a cap of 2,000 while the post deploys, and the post goes live over it. The design refuses that path, because the deploy recheck finds policy v5, sends the publication back to requested, and the new request is refused as over the cap. [AiShareNoRecheck.cfg](models/ai-share/AiShareNoRecheck.cfg) breaks `EnoughApprovers` the same way with a second-approver line. [AiShareSamePerson.cfg](models/ai-share/AiShareSamePerson.cfg) breaks `EnoughApprovers` when one person decides twice. The design refuses that path, because the deciders are a set.

### The EU labelling rule

Article 50(4) of Regulation (EU) 2024/1689 makes a deployer disclose AI-generated text published to inform the public on matters of public interest, except where the text "has undergone a process of human review or editorial control" and a natural or legal person holds editorial responsibility. Deep fakes are disclosed in every case. Article 50(2) puts machine-readable marking on the provider of the generating model. Every publication here has a person's decision on its exact bytes and a business that holds editorial responsibility, so a text label is the business's choice, and `ai.label` may use the Commission's EU icon. Images, audio and video are out of scope: if a publication ever carries agent-generated media, code must label a deep fake, not the policy.

### Requests and what is built

Requests filed by this section: AP1 to the Decisions view ([B6](../B6-decisions/README.md), a decision decided by N distinct persons) and AP2 to the web app view ([D10](../D10-the-web-app/README.md), each inserted run carries its input origin, typed, pasted or uploaded).

The AI policy fields, the AI share, the request guard, the deploy recheck, the publish card's share line and the detector step are not built.
The publication policy has no node kind, so which version is in force and which is superseded is not built as a statechart; until it is, a policy version is the latest person's act on the record.

## Design tools

The outside design tools a document can be exported to or edited in are in [D8](../D8-outside-design-tools/README.md).

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A proposal filed to a record's owner is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). Meanwhile the passage stays edited in the working copy, so nothing is blocked.
2. A proposal outlives its working copy as its own decision until the owner answers or the proposer withdraws it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)). A discarded working copy is abandoned. A revoked wording permission keeps existing edits marked and refuses new ones.
3. When a bound record changes under a passage the person edited, the working copy shows the drift and offers an update. It never rewrites an edited passage on its own.

## Interfaces

The black-box view of this view, under Daedalus's standard for a complete architecture ([Interfaces](../daedalus/interfaces/README.md), EE-376, EE-379). Provided faces are derived from the kind contracts [document](./kinds/document.json) (version 8ded0b95656f), [publication](./kinds/publication.json) (53ba0f1a1344) and [copy-element](./kinds/copy-element.json) (fe1ba8eb7757). Required faces and the requests filed against this view are below. Each row is realized by the same aspect's row in [Design](#design).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | the AI share of every publication, shown on every publish card ([AI publication controls](#ai-publication-controls), EE-400) | the audience of each document (authority view, prose); the publication policy's AI fields (venture control, off graph) |
| Function | master documents per process group and key documents, each declared by a function or by the view that owns its bound kind (EE-380) | records from anywhere, compiled; the output types view's `Compiled` and disclosures (off graph) |
| Authority | anyone drafts a rung (an agent's draft is held); a person approves, publishes, requests a publication and rolls back; above a policy's second-approver line two distinct persons decide (EE-400) | the Decisions view's `decision`: a publication needs a decided public-commitment decision, decided by N distinct persons (request AP1); the authority view's entry classes (EE-387); the visibility ladder and the door's read filter (authority view, off graph) |
| Behavior | rungs missing, drafted, approved, stale, published; publications unpublished, requested, deploying, live, stale, failed; copy elements missing, held, undecided, decided, withdrawn, live | the Decisions view's `decide`, `withdraw` and `reopen` (a copy element moves on them) |
| Structure | artifact records, the publications manifest, marketing message records | the ownership view's `route`; the master record (ownership view prose, off graph) |
| Derivation | rung state, unmet section requirements, publication state, copy element state, whether the copy gate is shut; the AI share and its clearance (not built) | the sha256 of each bound record; the input origin of each inserted run (request AP2 to the web app view) |
| Effects | render a rung; deploy and read back (fails `DeployFailed`); roll back; merge chosen words | `VentureFs`, `NaiveProcess`, `Deployer`, `PublishLock` |
| Observation | spans `document.render`, `publish`, `Deployer.deploy`, `publish.rollback`, `copy-element.*` | the timeline and the clock |
| Rules | `LadderHolds`, `PublishedNeedsDecision`, `LiveWasDecided`, `LiveIsServed`, `AdviceWorks`, `RecordTrue`, `LiveWithinCap`, `EnoughApprovers` | none |


Uses, each pinned to the hash of the member it names (the `interface.json` file that will hold them is not built, so they are listed here until it is):

- `B6:decision.event.decide` pinned `830101ff9479` (behavior): a copy element moves on a decision's decide.
- `B6:decision.event.withdraw` pinned `830101ff9479` (behavior): a copy element moves on a decision's withdraw.
- `B6:decision.event.reopen` pinned `830101ff9479` (behavior): a copy element moves on a decision's reopen.
- `B6:decision` pinned `830101ff9479` (authority): a publication needs a decided public-commitment decision.

Off the graph, on the shrink-only list:

- B12, the audience of each document, the visibility ladder and the door's read filter (authority): authority view prose.
- B4, Compiled and disclosures (function): output types view, no kind.
- B7, the route and the master record (structure): ownership view prose.

Requests filed against this view:

- R1, raised by the argument graph design in the Decisions view: a disputed-question article and an FAQ entry per decision. Status approved, answered by cmsg_01TRojivaFzywKqAKrsycdv8D1DxYKk3Jfth6fetho3b6U: a view may declare a document kind bound to one of its own node kinds (EE-380).
- R4, raised by the argument graph design in the Decisions view: may a published FAQ show a model-drafted argument. Status approved, answered by cmsg_01TRojivaFzywKqAKrsycdv8QA13MwTkQ1CmNPDEzAJH6t: covered by LiveWasDecided: the public-commitment decision covers exactly the published bytes, no new interface (EE-381).

Requests raised by this view and still open: AP1 to the Decisions view and AP2 to the web app view ([AI publication controls](#ai-publication-controls)).

## Design

The white-box view: how each face above is met, taken from the same kind contracts.

| Aspect | How it is met |
|---|---|
| Purpose | the publication policy's AI fields, signed by a person; the AI share derived from the timeline's entry classes ([AI publication controls](#ai-publication-controls)) |
| Function | the two kinds of document in [Two kinds of document, one kind of view](#two-kinds-of-document-one-kind-of-view), rendered from records |
| Authority | the door refuses `publish` and `rollback` unless a person originates them, and every system event from the wrong party |
| Behavior | the move tables: document 7 moves, publication 14, copy element 21 |
| Structure | artifact owned by the function that declares the document kind (level 1), or by the view that owns the bound kind; the publications manifest and marketing messages owned by Marketing and sales |
| Derivation | rung state (5 worked examples), unmet section requirements (2), publication state (3), element state (6), whether the copy gate is shut (2) |
| Effects | a refused publish raises a request; `DeployFailed` raises a request; an `IoError` retries; `VentureFs`, `NaiveProcess` run, `Deployer` deploy and served, `PublishLock` |
| Observation | ordering by the sha256 of each bound record against `built_from`, the target sha256 and the manifest's earlier versions, and the order copy elements are read |

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | A working copy keeps its bound passages when the document's definition (outline, template) or a bound field's schema changes, and nothing says how it is rebound, or what a passage bound to a field that no longer exists shows. The fix is not built: it follows rule R5 of the gap triage of 2026-12-15 (everything versioned is pinned, and changes migrate), written by its own pull request. |
| 2 | answered | [Waits and endings](#waits-and-endings) rule 3 |
| 3 | answered | ["Working copies"](#working-copies) (a person takes a copy); ["Edit, ask, update"](#edit-ask-update) (a reword asks "Update the record to match?"); runtime view trigger. Nothing starts itself. |
| 4 | answered | ["Two kinds of document"](#two-kinds-of-document-one-kind-of-view), paragraph 3 (a section whose record is missing renders its `RecordMissing` chain, [B8](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | Every write and proposal is an act through the door, admitted once by act id ([B12](../B12-authority-and-threat-model/README.md) section 3 check 1). |
| 7 | answered | ["Edit, ask, update"](#edit-ask-update) and model [Snapshot](models/snapshot/Snapshot.tla) (`EditedIsMarked`: reworded words never pass as the record's; `NoUnauthorizedWrite`; `NoLockedReword`). |
| 8 | not applicable | A document is a compiled view run by code with no model call ([B4](../B4-output-types-and-derivation/README.md) output types); its cost is rendering. |
| 9 | answered | ["Two kinds of document"](#two-kinds-of-document-one-kind-of-view), paragraph 1 (an export is a snapshot); [B4](../B4-output-types-and-derivation/README.md) rule 2 (the copy sent is Stored in the disclosure log); [D8](../D8-outside-design-tools/README.md) for outside design tools; sending is a communicate step a person approves ([B1](../B1-levels-0-to-6/README.md) level 6). |
| 10 | answered | Chart "proposed to proposed: record moved since the base (refiled showing both versions)"; model [Snapshot](models/snapshot/Snapshot.tla) (`NoBase.cfg`, `NoLostUpdate`); runtime view failure path. |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | ["Three permissions per bound passage"](#three-permissions-per-bound-passage) (design, wording, record; a lock covers wording, never presence); grants never exceed the grantor's and every chain reaches the founder (EE-308); the owner decides a proposal. |

## Folded out of this view
- Torian's ask of 2026-12-17 09:22Z and his 10:26Z instruction to take recommendations (EE-400, EE-401): AI publication controls added as their own section.
- 2026-12-17: added the Interfaces and Design sections (EE-376, EE-379); a key document may be declared by the view that owns its bound node kind as well as by a function (EE-380).
- Torian's yes 2026-12-15 13:45Z (pstack review renames): the editable design copy is a "working copy". "Snapshot" now means only the frozen copy that leaves the box ([B4](../B4-output-types-and-derivation/README.md) rule 2). The model file keeps its name.
- pstack review 2026-12-15: the runtime view writes the mission at strategy/business-strategy#mission ("foundation" was retired); the chart gains accept, decline and refile; the open questions were dropped.
- "React view in the web app (Next.js and shadcn)" now reads "rendered view", with the React and Next.js realization noted as binding, so the metamodel names no web framework.
- Master document reads now name the process group's master record (section 20, decided 15:15Z to 15:23Z, after section 18). (confirmed by Torian 04:18Z) that a master document is the rendering of its process group's master record.
- Key documents are marked as compiled outputs (section 22's output types, Compiled), linking [B4](../B4-output-types-and-derivation/README.md).
- References to sections 14, 16 and 17 now link [C5](../C5-channels-activities-conversations-identity-and-con/README.md), [B8](../B8-inputs-import-fail-request/README.md) and [B1](../B1-levels-0-to-6/README.md); internal section numbers removed; the runtime view's hosted box now names the Naive platform.
- Phase A (per-audience rendering and the send log, the fifth step of section 18) is built and its disclosure lifecycle is designed in [C2.11](../C2-11-risk-and-compliance-apqc-11-0/README.md); this view's stage line still says the send log is implemented, evidence to link.
- (confirmed by Torian 04:18Z) "Design tools" names specific outside tools (Google Slides, PPTX, Canva, Gamma, Figma): it is specific to those tools, so it may belong in a binding view rather than the metamodel.
