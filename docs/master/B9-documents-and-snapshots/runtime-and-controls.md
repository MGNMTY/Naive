# Documents and snapshots: runtime diagrams and AI publication controls

Companion to [B9 Documents and snapshots](README.md). Holds the full Mermaid sequence diagrams for the four runtime views, the detailed rungs, copy-element, and publication tables, AI publication policy controls, EU labelling rule, and outside design tools notes.

## Runtime view: a team member restyles the pitch deck

Trigger: a team member opens the pitch deck key document, takes a working copy and applies a new template. The team member then changes the vision wording, locked to the founder, and the mission wording, which the team member is granted.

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
- [NoWordingPerm.cfg](models/snapshot/NoWordingPerm.cfg) breaks `NoLockedReword` in 1 step. A team member rewords the vision, locked to the founder. The design checks wording permission before the reword, so the reword is refused, as the runtime view shows.
- [NoRecordAuth.cfg](models/snapshot/NoRecordAuth.cfg) breaks `NoUnauthorizedWrite` in 2 steps. A team member rewords the mission and answers yes, and the mission record is written in the team member's name. The design checks record authority on the yes, so the yes files a proposal to the founder instead.
- [NoMark.cfg](models/snapshot/NoMark.cfg) breaks `EditedIsMarked` in 1 step. A person rewords the mission and the passage stays marked bound. The design marks every reworded passage as edited.

Built or not: the router, gate, decisions, delegation, permission configuration and read-back of edits are built. The documents of a set and their cover, key document views, working copies, per-passage permissions and drift detection are not built.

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

Code renders a rung. Only a person approves one; an agent's approval is held for a person, and so is an agent's change to a rung a person approved. Only a person publishes; an agent's publish is refused. Only code marks a rung stale, when a write to a record the rung binds lands. Two rules hold: a rung above the first is drafted only on an approved rung below (`LadderHolds`), and a rung is published only with a decided public-commitment decision (`PublishedNeedsDecision`).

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

Not built (owner F-master): code as the one sender of a draft, because the code still lets anyone draft; the door asking a rung's two rules at a write, so the ladder is still checked at rest; and a superseded state for a rung that a newer document replaces.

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

Not built (owner F-master): the drafter as the one sender of a draft and a person as the one sender of a merge, because the code still lets anyone fire both; element events on the timeline, because the state is read back from the business folder on each call; and the door admitting a message record's write through the element.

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

[DocumentNoLadder.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.tla) is [Document.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/Document.tla) with the ladder guard taken off and nothing else changed.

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

Failure paths. [Copy.cfg](models/copy/Copy.cfg) breaks `AdviceWorks`: the element is decided and the gate names a draft that cannot move it. The design refuses that path, because a decided element has no draft move and the gate names the merge instead. [CopyRecord.cfg](models/copy/CopyRecord.cfg) breaks `RecordTrue`: the person takes the one-shot choice back while the pages build, and stage 5 writes what stage 0 saw. The design refuses that path, because stage 5 runs the gate again and refuses the build when the gate changed.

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

The AI share of a publication is derived from the timeline for exactly the bytes a person asks to publish. It is never stored. The decision record cites the bytes' sha256 and the policy version, so the share can be recomputed.
Each character of the visible text gets one origin from the entry that wrote it (the three entry classes, [B12](../B12-authority-and-threat-model/README.md) section 3.1):

1. **Agent.** Text a draft wrote. Accepting a draft never changes who wrote it: acceptance is review, not writing.
2. **Person.** Text a person typed in an act from the business's own client.
3. **Outside.** Text a person pasted or uploaded, text in an act a harness relayed (origin grade relayed, [C5](../C5-channels-activities-conversations-identity-and-con/README.md)), and text in an observation. The door cannot see who wrote it (EE-401).
4. **Template.** Text the document's template adds, a label included. Outside the share.

When a person edits a field, the words kept keep their author, and the words inserted take the act's origin. The diff runs by word, so a rewritten sentence leaves no scattered letters attributed to the agent, and a run of four or more words that a person moves keeps its author. A character is a Unicode grapheme cluster of the visible text after NFC normalization, so an accented letter or an emoji counts once. The share is agent characters over agent, person and outside characters.

### The policy

The publication policy (`publication-policy.schema.json`, EE-025) is the control. Each channel rule may carry four fields:

| Field | Meaning | Default |
|---|---|---|
| `ai.cap` | the most agent characters one publication on this channel may carry; a request above it is refused | none |
| `ai.second_above` | above this many agent characters, the public-commitment decision needs two distinct persons from the rule's approvers | none |
| `ai.label` | `none`, `document` (one line naming the AI share) or `passage` (each agent passage marked); the label is template text inside the decided bytes | `none` |
| `ai.detector` | the outside service or local model that scores outside text, with its clearance ([B12](../B12-authority-and-threat-model/README.md) section 9) | absent |

A new business has no AI fields, so no cap, and the AI share still shows on every publish card.
Only a person changes the policy, by an act.

### Rules

- **Code enforces at publish.** The share is checked at the `request` and again at the `deploy`. A deploy whose policy or bytes changed since the request goes back to requested for a new decision. As in the copy gate (`RecordTrue`): check twice.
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

End state: `publication/blog` is live. The decision cites the sha256 and policy v4. The trace holds two `publication.ai-share` spans, one per check. The label line was in the decided bytes.

Failure paths. [AiShareNoRecheckCap.cfg](models/ai-share/AiShareNoRecheckCap.cfg) breaks `LiveWithinCap`: the founder signs a cap of 2,000 while the post deploys, and the post goes live over it. The design refuses that path, because the deploy recheck finds policy v5, sends the publication back to requested, and the new request is refused as over the cap. [AiShareNoRecheck.cfg](models/ai-share/AiShareNoRecheck.cfg) breaks `EnoughApprovers` the same way with a second-approver line. [AiShareSamePerson.cfg](models/ai-share/AiShareSamePerson.cfg) breaks `EnoughApprovers` when one person decides twice. The design refuses that path, because the deciders are a set.

### The EU labelling rule

Article 50(4) of Regulation (EU) 2024/1689 makes a deployer disclose AI-generated text published to inform the public on matters of public interest, except where the text "has undergone a process of human review or editorial control" and a natural or legal person holds editorial responsibility. Deep fakes are disclosed in every case. Article 50(2) puts machine-readable marking on the provider of the generating model. Every publication here has a person's decision on its exact bytes and a business holding editorial responsibility, so a text label is the business's choice, and `ai.label` may use the Commission's EU icon. Images, audio and video are out of scope: if a publication ever carries agent-generated media, code must label a deep fake, not the policy.

### Requests and what is built

Requests filed by this section: AP1 to the Decisions view ([B6](../B6-decisions/README.md), a decision decided by N distinct persons) and AP2 to the web app view ([D10](../D10-the-web-app/README.md), each inserted run carries its input origin, typed, pasted or uploaded).

The AI policy fields, the AI share, the request guard, the deploy recheck, the publish card's share line and the detector step are not built.
The publication policy has no node kind, so which version is in force and which is superseded is not built as a statechart; until it is, a policy version is the latest person's act on the record.

## Design tools

The outside design tools a document can be exported to or edited in are in [D8](../D8-outside-design-tools/README.md).


## Runtime view: a competitors passage is filled, approved and computed

This fifth runtime view was written here with the component kind and never stood in the README. It walks [the document component](models/component/README.md), and its steps are the states TLC 1.7.4, the pinned runner, gives for the seven configs of `Component.tla`. Who may send each event is the second model there, and [its own section](#runtime-view-who-may-act-on-a-passage) below.

Trigger: the founder opens the master document of process group 1.1 before any competitor is recorded, then records one, then renames it. Two passages of that document come from activity 1.1.1.1. `component/1.1.1.1#competitors` is a filled component: the projector makes it from the records and somebody approves it. `component/1.1.1.1#competitor-count` is a computed component: the code counts the records and nobody approves it.

Actors: the founder, who signs each save and the approval. The projector, the code that reads the records: it fills the passage, computes the count and sends `bound-record-changed`. No outside system is called and nothing is paid for. The founder acts from their own machine, and every other step runs on the hosted Naive platform.

Authority: the founder holds write on the route `competitor`, which is open through the whole run. Only the projector may send `fill` and `compute`, only a person `approve` and `take-back`, and only Naive's door `approve-within-limit`. The guards then decide: `has-a-record` on `fill` and `compute`, `the-version-read` on `approve`, and `within-its-limit` on `approve-within-limit`. The business has set no limit for the competitors passage, so only a person's approval is accepted, which is `NaiveMay = FALSE` in the model.

The graph nodes are the two components, the record `competitor/rival` they bind and the route `competitor`. The model's `comp` is a component's state, `by` is who its `approval` names, and `fact` is the record's own state: `none` before it is written, `set` once written, `moved` once written again under a component built on it.

```mermaid
sequenceDiagram
  box Outside (the founder's machine)
    participant F as founder
  end
  box Hosted (Naive platform)
    participant D as door and record store
    participant J as projector
  end
  box Graph
    participant P as component/1.1.1.1#competitors
    participant K as component/1.1.1.1#competitor-count
  end
  Note over P,K: state 1. record competitor/rival: none. competitors: empty, by nobody. competitor-count: derived. route competitor: open
  F->>D: save competitor/rival
  Note over D: FactWritten. record competitor/rival: none to set, version 1
  J->>P: fill, built_from competitor/rival at its sha256
  Note over P: Fill, has-a-record passes. empty to waiting, by nobody
  J->>K: compute, built_from competitor/rival at its sha256
  Note over K: Derive, has-a-record passes. derived to held, by code
  F->>P: approve, naming version 1 as the one read
  Note over P: PersonApproves, the-version-read passes. waiting to held, by person
  F->>D: save competitor/rival again
  Note over D: FactMoves. record competitor/rival: set to moved, version 2
  D->>J: the record was written
  J->>P: bound-record-changed
  Note over P: not-stored passes. held to stale, by nobody
  J->>K: bound-record-changed
  Note over K: not-stored passes. held to stale, by nobody
  Note over D: FactSettles. record competitor/rival: moved to set
  J->>K: compute, built_from version 2
  Note over K: Derive. stale to held, by code
  J->>P: fill, built_from version 2
  Note over P: Fill. stale to waiting
  F->>P: approve, naming version 2 as the one read
  Note over P: PersonApproves. waiting to held, by person
  alt Naive approves whatever the business said (ComponentLoose.cfg)
    D->>P: approve-within-limit while it waits, where the business set no limit
    Note over P: state 4. waiting to held, by naive. NaiveOnlyWithinItsLimit is violated
  end
  alt a passage is filled with nothing behind it (ComponentFromNothing.cfg)
    J->>P: fill before any save, built_from nothing
    Note over P: state 2. empty to waiting, record still none
    F->>P: approve
    Note over P: state 3. waiting to held, by person, record none. HeldOnSomething is violated
  end
  alt a record moves and nothing goes stale (ComponentNoStale.cfg)
    F->>D: save competitor/rival again, and no bound-record-changed is sent
    Note over P: state 5. record moved, competitors still held, by person. NothingHeldOnAMovedFact is violated
  end
  alt a live count is left standing (ComponentPinnedGoesStale.cfg)
    F->>D: save competitor/rival again, and no bound-record-changed is sent
    Note over K: state 4. record moved, competitor-count still held, by code, not pinned. NothingHeldOnAMovedFact is violated
  end
```

Steps, each with what it reads and writes:

1. The model's initial state. Nothing is written. Record `competitor/rival`: `none`. `component/1.1.1.1#competitors`: `empty`, approved by nobody. `component/1.1.1.1#competitor-count`: `derived`. Route `competitor`: open. The document shows an empty passage, which is a state and not a blank.
2. `FactWritten`. The founder saves the competitor. The door reads the founder's rights on the route `competitor` and the record store writes version 1. Record `competitor/rival`: `none` to `set`. Both components stay as they were. Route `competitor`: open.
3. `Fill`. The projector reads the record and sends `fill` with `built_from` naming the record and its sha256. The guard `has-a-record` reads the payload and passes. `component/1.1.1.1#competitors`: `empty` to `waiting`, approved by nobody. The component prints a `naive:binds` edge to the record at that hash.
4. `Derive`. The projector reads the record and sends `compute` with the same `built_from`. `component/1.1.1.1#competitor-count`: `derived` to `held`, approved by `code`. Nobody approves it.
5. `PersonApproves`. The founder approves the passage, and the yes names the version they were shown. The guard `the-version-read` compares it with what the passage was built from and passes. `component/1.1.1.1#competitors`: `waiting` to `held`, approved by the founder.
6. `FactMoves`. The founder renames the competitor. The record store writes version 2 and the projector sends `bound-record-changed` to each component that binds the record. The guard `not-stored` reads each component's definition and passes. Record `competitor/rival`: `set` to `moved`. Both components: `held` to `stale`, approved by nobody, with the record added to `changed`.
7. `FactSettles`, then `Derive` and `Fill`. Version 2 is what the passages are rebuilt from. Record `competitor/rival`: `moved` to `set`. The projector computes the count again: `stale` to `held`, approved by `code`. It fills the passage again: `stale` to `waiting`.
8. `PersonApproves`. The founder reads the new passage and approves it: `waiting` to `held`, approved by the founder.

The three configs that hold cover this run. `Component.cfg` is the filled passage where the business lets Naive approve too: no error, 7 distinct states. `ComponentDerived.cfg` is the count: no error, 5 distinct states. `ComponentPinned.cfg` is a count whose figures are stored when it is computed, as a quarterly report's are: no error, 4 distinct states. Under it step 6 leaves the component `held`, because `not-stored` refuses the move and the record moves under the stored figures.

Failure paths are the four traces TLC gives:

- `ComponentLoose.cfg` breaks `NaiveOnlyWithinItsLimit` in four states: initial, `FactWritten`, `Fill`, then Naive approves where the business said it may not, and the passage is `held` and approved by `naive`. The design refuses it: `within-its-limit` finds no limit the passage cites, and the component stays `waiting` for a person.
- `ComponentFromNothing.cfg` breaks `HeldOnSomething` in three states: initial, a fill while the record is `none`, then `PersonApproves`, and the founder has approved a passage no record stands behind. The design refuses the second state: `has-a-record` refuses a `fill` whose `built_from` is empty.
- `ComponentNoStale.cfg` breaks `NothingHeldOnAMovedFact` in five states: initial, `FactWritten`, `Fill`, `PersonApproves`, then the record moves and the passage is still `held` and approved by the person. The founder's approval now stands under words the record no longer says. The design refuses it with the move from `waiting` and `held` to `stale` on `bound-record-changed`.
- `ComponentPinnedGoesStale.cfg` breaks `NothingHeldOnAMovedFact` in four states: initial, `FactWritten`, `Derive`, then the record moves and the count is still `held` and approved by `code`. Its constants say `Pinned = FALSE`, so this is a live count on the machine with no staleness, and it is the reason a count that is not pinned must take the same move to `stale`.

End state: record `competitor/rival` is at version 2 and `set`. `component/1.1.1.1#competitors` is `held`, approved by the founder, built from version 2. `component/1.1.1.1#competitor-count` is `held`, approved by `code`, built from version 2. The route `competitor` is open. Every document that references either passage shows the renamed competitor.

Built or waiting: the kind's table, its guards, its data and its `naive:binds` edges are built in [`component.ts`](../../../packages/naive/src/engine/kinds/component.ts), and [`component-test.ts`](../../../packages/naive/src/engine/kinds/component-test.ts) and [`component-who-test.ts`](../../../packages/naive/src/engine/kinds/component-who-test.ts) run every move above as a pure step. Saving the record through the door is built, and it is the records' own path.
Not built (owner F-master): the door admitting a component's events ([row 1 of the component kind's gap table](README.md#121-gap-table-for-the-component-kind) holds it), and a passage's definition reaching it from its document ([the kind's contract](kinds/component.json) lists it under `non_goals`); and the projector sending `bound-record-changed` to a component when a record it binds is written ([the model's README](models/component/README.md#the-code-that-follows-it) owns it). So no step above that moves a component runs in a business yet.

## Runtime view: who may act on a passage

The rules are EE-622: a person approves the version they read, Naive approves only within a limit the business set, and an agent's yes is kept as a draft. The second model of [the component](models/component/README.md), `ComponentWho.tla`, checks them over three versions of one record, a limit set and withdrawn at any moment, and a projector that dies at any moment.

| Event | Who may send it | What anyone else gets |
|---|---|---|
| `fill`, `compute`, `bound-record-changed` | the projector, Naive's code that reads the records | refused, wrong party |
| `approve` | a person, naming the version they read | an agent's yes is held as a draft for a person |
| `approve-within-limit` | Naive's door, where a limit in force covers the passage | refused, wrong party |
| `take-back` | a person | refused, a person starts it |

```mermaid
sequenceDiagram
  box Outside (the founder's machine)
    participant F as founder
    participant A as an agent
  end
  box Hosted (Naive platform)
    participant D as door
  end
  box Graph
    participant P as component/1.1.1.1#competitors
  end
  Note over P: waiting, built from version 1
  A->>D: approve, in the founder's name
  D-->>F: a draft: the agent's yes, with the passage as it reads
  Note over P: still waiting. No event carries a name
  alt a limit in force covers the passage
    D->>P: approve-within-limit
    Note over P: waiting to held, by naive, for version 1
  else no limit covers it, or the law leaves it to a person
    F->>D: approve, naming version 1 (signed)
    D->>P: approve
    Note over P: waiting to held, by person, for version 1
  end
  F->>D: take-back (signed)
  D->>P: take-back
  Note over P: held to waiting. Naive does not approve version 1 again
```

The four configs that hold: `ComponentWho.cfg` (602 distinct states), `ComponentWhoLaw.cfg`, a passage the law leaves to a person (340), `ComponentWhoComputed.cfg` (72) and `ComponentWhoPinned.cfg`, stored figures (58).

Each bug config takes one rule away, and TLC gives the shortest path to what goes wrong:

- `ComponentWhoOpenFill.cfg` breaks `OnlyCodeMakesIt` in three states: the record is written and an agent fills the passage. The table refuses `fill` from anyone but the projector.
- `ComponentWhoOpenCompute.cfg` breaks `OnlyCodeMakesIt` in three states: the same with a figure. The table refuses `compute` the same way.
- `ComponentWhoNameInMessage.cfg` breaks `TheNameIsTrue` in four states: written, filled, and an agent approves in a person's name. The passage is held in the name of somebody who never read it. `approve` is a person's event, so the agent's is held as a draft, and the event has no place for a name.
- `ComponentWhoLimitInMessage.cfg` breaks `TheNameIsTrue` in four states: the agent says that it is within the limit and the passage reads as approved by Naive. `within-its-limit` reads the graph, and `approve-within-limit` is the door's alone.
- `ComponentWhoComputeAnything.cfg` breaks `TheNameIsTrue` in six states: a filled passage goes stale and is then computed, so it is held with no yes. `is-computed` refuses it.
- `ComponentWhoAnyVersion.cfg` breaks `ApprovedWhatWasRead` in eight states: a person reads the first version, the record moves, the passage is made again, and the old yes approves words they never saw. `the-version-read` refuses it with "it was made again since you read it".
- `ComponentWhoLimitOverLaw.cfg` breaks `TheLawKeepsAPerson` in five states: Naive approves a passage the law leaves to a person, under a limit that is in force. `not-left-to-a-person` refuses it.
- `ComponentWhoApprovesAgain.cfg` breaks `TakenBackStaysWithAPerson` in seven states: Naive approves, a person takes the yes back, and Naive gives it again. `not-taken-back` refuses that version and allows the next.
- `ComponentWhoToldNotCompared.cfg` breaks `AMoveIsNoticed`: the record moves, the projector dies before it marks the passage, starts again and has forgotten, so the passage stays held on a value that moved. The design has it compare versions when it starts, which is not built: nothing sends `bound-record-changed` to a component yet ([the model's README](models/component/README.md#the-code-that-follows-it) owns it).

## Runtime view: Naive approves a passage that only repeats approved records

The rule is EE-643. The one limit there is, `passages-that-only-repeat` under `limits` in the business's settings (`naive.config.json`), lets Naive approve a passage that shows nothing but values of records somebody who signs for the business approved. It is in force until a person turns it off, and an agent's try is held as a draft or refused. Code decides whether a passage only repeats, never a model: it puts the passage together again from the records as they stand and compares. Publishing still asks a person.

```mermaid
stateDiagram-v2
  [*] --> in_force: Naive ships it so
  in_force --> off: turn-off (person)
  off --> in_force: turn-on (person)
```

```mermaid
sequenceDiagram
  box Outside
    participant F as founder
  end
  box The business's folder
    participant D as door
    participant L as limit/passages-that-only-repeat
    participant P as component/1.1.1.1#competitors
  end
  Note over P: waiting, built from version 1 of its records
  D->>L: read it, now
  Note over L: in force
  D->>D: is each record as it was, and approved at that version?
  D->>D: put the passage together again and compare
  alt it only repeats approved records
    D->>P: approve-within-limit
    Note over P: waiting to held, by naive, under this limit, for version 1
  else one word more, one record nobody approved, or a record that moved
    D-->>F: a person is asked, and told why
    Note over P: still waiting
  end
  F->>D: turn the limit off (signed)
  D->>L: turn-off
  Note over L: in force to off
  Note over P: still held. The next passage goes to a person
```

1. A passage waits, made from version 1 of its records. Node `component/1.1.1.1#competitors`: `waiting`.
2. Naive's code reads the limit. Node `limit/passages-that-only-repeat`: `in-force`, or `off` when a person said so or the settings cannot be read.
3. It reads each record the passage was made from. A record whose hash moved, or whose version no founder wrote or accepted, sends the passage to a person. A yes to one statement of a record is not a yes to the record.
4. It puts the passage together from its fixed words and the records' fields. Any difference from what the reader sees sends it to a person.
5. The passage's machine takes `approve-within-limit`, behind `within-its-limit`, `not-left-to-a-person` and `not-taken-back`. Node `component/1.1.1.1#competitors`: `waiting` to `held`, by `naive`, for version 1.
6. The founder turns the limit off. Node `limit/passages-that-only-repeat`: `in-force` to `off`. What was approved stays approved, and a person may still take each yes back.

`PassageLimit.tla` checks it over two records of two versions each, written by a founder, by somebody else and by an agent, with the limit turned off and on at any moment. `PassageLimit.cfg` and `PassageLimitOwnWords.cfg`, a passage with words of its own, hold. Each bug config takes one rule away:

- `PassageLimitSaysMore.cfg` breaks `NoWordsOfItsOwn`: Naive approves a passage that says more than its records.
- `PassageLimitAnybodysYes.cfg` breaks `EveryRecordWasApproved`: a yes from a person who does not sign for the business counts.
- `PassageLimitAnOlderYes.cfg` breaks `EveryRecordWasApproved`: the founder approved the first version and Naive takes it for the second.
- `PassageLimitOneRecordIsEnough.cfg` breaks `EveryRecordWasApproved`: one approved record carries another nobody approved.
- `PassageLimitAMovedRecord.cfg` breaks `AsTheRecordsStand`: the record moved after the passage was made.
- `PassageLimitCannotBeTurnedOff.cfg` breaks `OnlyWhileItIsOn`: Naive goes on approving after the founder turned it off.
- `PassageLimitLimitReadBefore.cfg` breaks `OnlyWhileItIsOn`: the limit is read, turned off, and the approval goes through. Whoever stores the approval reads the limit under the same lock as its write.

Built: [the rule and Naive's answer](../../../packages/naive/src/engine/passage-limit.ts), [the limit's kind](../../../packages/naive/src/engine/kinds/limit.ts) and setting, and [the test](../../../packages/naive/src/engine/passage-limit-test.ts), which walks all but the last on a real business.
Not built (owner F-master): anything that calls the rule in a business, because no approval of a passage is stored and no document says which records and words its passages are made of, and a screen that shows the limit, so a person changes the setting through the router.
