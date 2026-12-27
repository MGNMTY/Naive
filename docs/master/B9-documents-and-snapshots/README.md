# B9 Documents and snapshots

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition; Phase A send log implemented |
| Serves | FD5 (documents are compiled views of records), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one) |
| Verification method | analysis and test (Phase A) |
| Evidence | [Snapshot](models/snapshot/Snapshot.tla), [Copy](models/copy/Copy.tla), [Publish](models/publish/Publish.tla), [AiShare](models/ai-share/AiShare.tla), [document](kinds/document.json), [copy-element](kinds/copy-element.json), [publication](kinds/publication.json) |
| Encoded as schema | partial (document, copy-element, and publication kinds encoded) |
| Implemented | partial (Phase A send log, router, gate, decisions, delegation, and read-back built) |
| Sources | Two kinds of document and snapshots (2026-12-14); EE-308; EE-376; EE-379; EE-380; EE-381; EE-400; EE-401 |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; 13-section spec pass 2026-12-19 |

## 2. Stakeholders and concerns

- **Founders and functional owners** want every document of a set and every key document compiled from live records without manual copy-paste, want working copies to protect locked passages and prevent silent overwrites, and want public publications gated by signed person decisions and AI-share caps.
- **Team members and designers** want to restyle and rearrange working copies freely, propose wording edits back to record owners cleanly, and see drift whenever an underlying record moves.
- **Naive platform and runtime builders** want clear contracts for document rungs, copy elements, publications, and read-back verification so builds never mark unverified bytes live.
- **Compliance officers and auditors** want every snapshot leaving the box logged in the disclosure log, every live publication bound to the exact sha256 decided by a person (or two distinct people above the AI-share threshold), and every AI-assisted publication labelled when required.

## 3. Context

Every document in a business box is a rendered view compiled from records, holding no authoritative state of its own. This view owns the distinction between the set of documents each level 2 process group has ([EE-566](../../decisions/EE-566.json)) and key documents (declared by a function at level 1 or by a view that owns a bound node kind, EE-380), editable working copies inside the box versus frozen snapshots that leave the box ([B4](../B4-output-types-and-derivation/README.md)), the document-rung ladder, marketing copy elements, publication deployment with read-back verification, and AI publication controls (EE-400, EE-401).

This view does not define the six element levels ([B1](../B1-levels-0-to-6/README.md)), how decisions are voted or structured ([B6](../B6-decisions/README.md)), how master records store sections ([B7](../B7-ownership-and-master-records/README.md)), how missing records raise requests ([B8](../B8-inputs-import-fail-request/README.md)), how the door enforces visibility ladders ([B12](../B12-authority-and-threat-model/README.md)), how disclosure lifecycles run ([C2.11](../C2-11-risk-and-compliance-apqc-11-0/README.md)), or how outside design tools bind to working copies ([D8](../D8-outside-design-tools/README.md)). Full sequence diagrams and detailed policy rules live in [runtime-and-controls.md](runtime-and-controls.md).

## 4. Black box

Provided faces are derived from [document](kinds/document.json) (version 8ded0b95656f), [publication](kinds/publication.json) (53ba0f1a1344), and [copy-element](kinds/copy-element.json) (fe1ba8eb7757). Each row is realized by the same aspect's row in [White box](#5-white-box).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | the AI share of every publication, shown on every publish card ([runtime-and-controls.md](runtime-and-controls.md), EE-400) | the audience of each document (authority view, prose); the publication policy's AI fields (venture control, off graph) |
| Function | a set of documents per process group, and key documents, each declared by a function or by the view that owns its bound kind (EE-380) | records from anywhere, compiled; the output types view's Compiled and disclosures (off graph) |
| Authority | anyone drafts a rung (an agent's draft is held); a person approves, publishes, requests a publication and rolls back; above a policy's second-approver line two distinct persons decide (EE-400). Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | the Decisions view's decision: a publication needs a decided public-commitment decision, decided by N distinct persons (request AP1); the authority view's entry classes (EE-387); the visibility ladder and the door's read filter (authority view, off graph) |
| Behavior | rungs missing, drafted, approved, stale, published; publications unpublished, requested, deploying, live, stale, failed; copy elements missing, held, undecided, decided, withdrawn, live | the Decisions view's decide, withdraw and reopen (a copy element moves on them) |
| Structure | artifact records, the publications manifest, marketing message records | the ownership view's route |
| Derivation | rung state, unmet section requirements, publication state, copy element state, whether the copy gate is shut; the AI share and its clearance (not built) | the sha256 of each bound record; the input origin of each inserted run (request AP2 to the web app view) |
| Effects | render a rung; deploy and read back (fails DeployFailed); roll back; merge chosen words | VentureFs, NaiveProcess, Deployer, PublishLock |
| Observation | spans document.render, publish, Deployer.deploy, publish.rollback, copy-element.* | the timeline and the clock |
| Rules | LadderHolds, PublishedNeedsDecision, LiveWasDecided, LiveIsServed, AdviceWorks, RecordTrue, LiveWithinCap, EnoughApprovers | none |

### 4.1 Two kinds of document, one kind of view

Every document is a rendered view with a layout, template, and loading states. It holds no state of its own; an export to PDF, Word, or slides is a frozen snapshot ([B4](../B4-output-types-and-derivation/README.md) rule 2). A process group (level 2) has a **set of documents** ([EE-566](../../decisions/EE-566.json)): an activity (level 4) produces a document of the set, or a named part of one when a part is all it makes. Each document has its own owner, approver, retention and lifecycle, and may read the records its process group owns ([B7](../B7-ownership-and-master-records/README.md)). The group's **cover**, one page titled by its head noun, lists the documents and the state of each, and holds none of their contents. A **key document** is declared by a function at level 1 or by the view that owns its bound node kind (EE-380), compiled from records within level 1 boundary rules ([B1](../B1-levels-0-to-6/README.md)) for one or more audiences. A section whose record is missing renders its missing-record blocker chain ([B8](../B8-inputs-import-fail-request/README.md)). Mapping all 57 catalog document kinds to a set or to key documents remains open.

### 4.2 Working copies, permissions, and edit-ask-update

A working copy is an editable rendered document kept inside the box for design work; it is never a snapshot. Every bound passage keeps its source record, field, and base hash. Three permissions govern each passage: **design** (layout/styling, open to anyone with copy access), **wording** (rewording text, grantable and lockable; a lock covers wording, never presence), and **record** (updating the underlying record, owner authority only). Grants never exceed the grantor's and every chain reaches the founder (EE-308). Rewording a passage marks it edited and asks whether to update the record: an authorized owner writes with a base-version check (refiling on conflict), while an unauthorized editor files a proposal to the owner.

### 4.3 Rungs, copy elements, publications, and AI controls

- **Document rungs ([document](kinds/document.json)):** ladder of missing, drafted, approved, stale, published; drafting a higher rung requires the rung below to be approved (LadderHolds).
- **Copy elements ([copy-element](kinds/copy-element.json)):** marketing words move on Decisions view events (decide, withdraw, reopen); the copy gate advises only valid moves (AdviceWorks) and rechecks at build time so the manifest never records a retracted choice (RecordTrue).
- **Publications ([publication](kinds/publication.json)):** move through unpublished, requested, deploying, live, stale, failed; a publication needs a decided public-commitment decision covering the exact sha256 (PublishedNeedsDecision, LiveWasDecided) and moves to live only after read-back confirms the host serves those bytes (LiveIsServed).
- **AI publication controls (EE-400, EE-401):** every publication computes its AI share from timeline entry classes (EE-387); policy fields cap AI share (LiveWithinCap), require two distinct person approvers above the second-approver line (EnoughApprovers), and recheck policy before going live. See [runtime-and-controls.md](runtime-and-controls.md) for the full policy table and EU AI Act labelling rule.

### 4.4 Waits and endings

1. A proposal to update a record from a working copy, or a publication decision, is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)).
2. A proposal outlives its working copy as its own decision until the owner answers or the proposer withdraws it ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)). A discarded working copy is abandoned. A revoked wording permission keeps existing edits marked and refuses new ones.
3. When a bound record changes under a passage the person edited, the working copy shows the drift and offers an update. It never rewrites an edited passage on its own.

### 4.5 Renderings, document kinds, issuance and exports

A rendering presents records and adds no facts; its three kinds are the document kind, the view kind and the message kind. A document kind has 19 parts and one of three issuances (living, periodic, event-triggered). Three exports leave the box (document, data, archive), each a snapshot. The definitions and their conditions table (DK-1 to DK-9) are in [document-kinds.md](document-kinds.md).

## 5. White box

| Aspect | How it is met (platform-independent) |
|---|---|
| Purpose | the publication policy's AI fields, signed by a person; the AI share derived from the timeline's entry classes ([AiShare](models/ai-share/AiShare.tla), [runtime-and-controls.md](runtime-and-controls.md)) |
| Function | the documents of each set and key documents rendered from records via [document](kinds/document.json), working copies via [Snapshot](models/snapshot/Snapshot.tla), copy elements via [copy-element](kinds/copy-element.json), and publications via [publication](kinds/publication.json) |
| Authority | the door refuses publish and rollback unless a person originates them, enforces per-passage wording and record authority ([Snapshot](models/snapshot/Snapshot.tla)), and checks distinct deciders above the AI-share line ([AiShare](models/ai-share/AiShare.tla)) |
| Behavior | the move tables in [document](kinds/document.json) (7 moves), [publication](kinds/publication.json) (14 moves), and [copy-element](kinds/copy-element.json) (21 moves) |
| Structure | artifact owned by the function declaring the document kind (level 1) or by the view owning its bound kind ([document](kinds/document.json)); publications manifest and marketing messages owned by Marketing and sales ([publication](kinds/publication.json), [copy-element](kinds/copy-element.json)) |
| Derivation | rung state (5 worked examples), unmet section requirements (2), publication state (3), element state (6), and copy gate shut check (2) encoded in [document](kinds/document.json), [publication](kinds/publication.json), and [copy-element](kinds/copy-element.json) |
| Effects | a refused publish or deploy failure raises a request ([B8](../B8-inputs-import-fail-request/README.md)); I/O errors retry; deploy read-back verifies served bytes before marking live ([Publish](models/publish/Publish.tla)) |
| Observation | ordering by the sha256 of each bound record against built_from, target sha256 and earlier manifest versions, copy-element read order, and two AI-share spans per publish check ([publication](kinds/publication.json), [AiShare](models/ai-share/AiShare.tla)) |

Built or not: the router, gate, decisions, delegation, permission configuration and read-back of edits are built. The documents of a set and their cover, key document views, working copies, per-passage permissions and drift detection are not built.

Not built (owner F-master): code as the one sender of a draft, because the code still lets anyone draft; the door asking a rung's two rules at a write, so the ladder is still checked at rest; and a superseded state for a rung that a newer document replaces.

Not built (owner F-master): the drafter as the one sender of a draft and a person as the one sender of a merge, because the code still lets anyone fire both; element events on the timeline, because the state is read back from the business folder on each call; and the door admitting a message record's write through the element.

Not built (owner F-master): a rule for two publishes of one channel at once, because both write the manifest and nothing serializes them; and a deploy host hook for a hosted run.

The publication policy has no node kind, so which version is in force and which is superseded is not built as a statechart; until it is, a policy version is the latest person's act on the record.

The AI policy fields, the AI share, the request guard, the deploy recheck, the publish card's share line and the detector step are not built.

## 6. Relationships

Declared in [interface.json](interface.json):

- **Uses:** [B1](../B1-levels-0-to-6/README.md) (element kind: level 1 boundaries and communicate steps); [B6](../B6-decisions/README.md) (decision kind pinned 830101ff9479: decide, withdraw, reopen for copy elements, and public-commitment decisions for publications); [B7](../B7-ownership-and-master-records/README.md) (route kind: where records live, and write routes); [B8](../B8-inputs-import-fail-request/README.md) (request kind: missing-record chains and failed-publish requests); [B12](../B12-authority-and-threat-model/README.md) (permission kind: door admission, visibility ladder, entry classes EE-387); [B15](../B15-programs/README.md) (workflow-run kind: person waits and retire); [C2.11](../C2-11-risk-and-compliance-apqc-11-0/README.md) (disclosure kind: Phase A disclosure log for snapshots); [C5](../C5-channels-activities-conversations-identity-and-con/README.md) (connection kind: document rung model and publish channels).
- **Off-graph:** [B4](../B4-output-types-and-derivation/README.md) (Compiled output type and snapshot disclosure rule); [D8](../D8-outside-design-tools/README.md) (outside design tools).
- **Incoming requests (approved):** R1 (disputed-question article and FAQ entry bound to decision kind, EE-380) and R4 (published FAQ may show model-drafted argument under LiveWasDecided, EE-381), both raised by the Decisions view.
- **Outgoing requests (open):** AP1 to the Decisions view (N distinct person deciders); AP2 to the web app view (input origin of each inserted run).

## 7. Runtime view

Full Mermaid sequence diagrams for all four scenarios are in [runtime-and-controls.md](runtime-and-controls.md). Summary and TLC failure paths:

The component's scenario is on that page too, [a competitors passage is filled, approved and computed](runtime-and-controls.md#runtime-view-a-competitors-passage-is-filled-approved-and-computed): `Component.cfg`, `ComponentDerived.cfg` and `ComponentPinned.cfg` hold; `ComponentLoose.cfg`, `ComponentNoStale.cfg`, `ComponentFromNothing.cfg` and `ComponentPinnedGoesStale.cfg` break.

Who may do each step of it is the second model, [who may act on a passage](runtime-and-controls.md#runtime-view-who-may-act-on-a-passage): `ComponentWho.cfg`, `ComponentWhoLaw.cfg`, `ComponentWhoComputed.cfg` and `ComponentWhoPinned.cfg` hold; `ComponentWhoOpenFill.cfg`, `ComponentWhoOpenCompute.cfg`, `ComponentWhoNameInMessage.cfg`, `ComponentWhoLimitInMessage.cfg`, `ComponentWhoComputeAnything.cfg`, `ComponentWhoAnyVersion.cfg`, `ComponentWhoLimitOverLaw.cfg`, `ComponentWhoApprovesAgain.cfg` and `ComponentWhoToldNotCompared.cfg` break.

When Naive approves by itself is the third model, [Naive approves a passage that only repeats approved records](runtime-and-controls.md#runtime-view-naive-approves-a-passage-that-only-repeats-approved-records): `PassageLimit.cfg` and `PassageLimitOwnWords.cfg` hold; `PassageLimitSaysMore.cfg`, `PassageLimitAnybodysYes.cfg`, `PassageLimitAnOlderYes.cfg`, `PassageLimitOneRecordIsEnough.cfg`, `PassageLimitAMovedRecord.cfg`, `PassageLimitCannotBeTurnedOff.cfg` and `PassageLimitLimitReadBefore.cfg` break.

### 7.1 A team member restyles the pitch deck (working copy)

A team member takes a working copy of the pitch deck, restyles freely (design permission), rewords the mission (wording permission), and proposes the edit to the founder, who accepts. Failure paths: [NoBase.cfg](models/snapshot/NoBase.cfg) breaks NoLostUpdate in 3 steps (refused by base-hash check, refiling with both versions); [NoWordingPerm.cfg](models/snapshot/NoWordingPerm.cfg) breaks NoLockedReword in 1 step (refused before reword); [NoRecordAuth.cfg](models/snapshot/NoRecordAuth.cfg) breaks NoUnauthorizedWrite in 2 steps (files proposal instead of writing); [NoMark.cfg](models/snapshot/NoMark.cfg) breaks EditedIsMarked in 1 step (every reword is marked edited).

### 7.2 The site's words go from a draft to a build (copy elements)

Marketing drafts copy elements, a person decides them, and the site build merges chosen words into pages. Failure paths: [Copy.cfg](models/copy/Copy.cfg) breaks AdviceWorks in 2 steps (gate named a draft for a decided element; refused because a decided element has only a merge move); [CopyRecord.cfg](models/copy/CopyRecord.cfg) breaks RecordTrue in 4 steps (one-shot choice retracted mid-build; refused because stage 5 re-runs the gate).

### 7.3 The site goes from records to a live page (rungs and publications)

Records compile through the document-rung ladder, a person approves and signs a public-commitment decision for the target sha256, and the deployer verifies served bytes by read-back before marking the publication live. Failure paths: [DocumentNoLadder.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.cfg) breaks LadderHolds in 1 step (live page drafted while reading copy missing); [PublishNoVerify.cfg](models/publish/PublishNoVerify.cfg) breaks LiveIsServed in 4 steps (manifest marked live without read-back).

### 7.4 A blog post an agent mostly wrote (AI publication controls)

An agent drafts a blog post whose AI share exceeds the second-approver line; two distinct people decide on the exact sha256 and label line, and the deploy recheck confirms policy version and cap before live. Failure paths: [AiShareNoRecheckCap.cfg](models/ai-share/AiShareNoRecheckCap.cfg) breaks LiveWithinCap in 6 steps (tighter cap signed mid-deploy); [AiShareNoRecheck.cfg](models/ai-share/AiShareNoRecheck.cfg) breaks EnoughApprovers in 5 steps (policy raised mid-deploy); [AiShareSamePerson.cfg](models/ai-share/AiShareSamePerson.cfg) breaks EnoughApprovers in 6 steps (one person counted twice; refused because deciders are a set).

## 8. Models

All 16 configurations across the four local TLA+ models were re-verified on TLC 1.7.4 on 2026-12-19:

| Model | Config | Result | Rule / Finding |
|---|---|---|---|
| [Snapshot](models/snapshot/Snapshot.tla) | [Design.cfg](models/snapshot/Design.cfg) | holds (180 distinct states) | NoLockedReword, NoUnauthorizedWrite, NoLostUpdate, EditedIsMarked |
| [Snapshot](models/snapshot/Snapshot.tla) | [DesignLocked.cfg](models/snapshot/DesignLocked.cfg) | holds (126 distinct states) | wording locked to founder |
| [Snapshot](models/snapshot/Snapshot.tla) | [NoWordingPerm.cfg](models/snapshot/NoWordingPerm.cfg), [NoRecordAuth.cfg](models/snapshot/NoRecordAuth.cfg), [NoBase.cfg](models/snapshot/NoBase.cfg), [NoMark.cfg](models/snapshot/NoMark.cfg) | all 4 break | each breaks its respective invariant |
| [Copy](models/copy/Copy.tla) | [CopyFixed.cfg](models/copy/CopyFixed.cfg) | holds (4,004 distinct states) | AdviceWorks, RecordTrue |
| [Copy](models/copy/Copy.tla) | [Copy.cfg](models/copy/Copy.cfg), [CopyRecord.cfg](models/copy/CopyRecord.cfg) | both break | AdviceWorks (2 steps), RecordTrue (4 steps) |
| [Publish](models/publish/Publish.tla) | [Publish.cfg](models/publish/Publish.cfg) | holds (44 distinct states) | PublishedNeedsDecision, LiveWasDecided, LiveIsServed |
| [Publish](models/publish/Publish.tla) | [PublishNoVerify.cfg](models/publish/PublishNoVerify.cfg) | breaks (4 steps) | LiveIsServed |
| [AiShare](models/ai-share/AiShare.tla) | [AiShare.cfg](models/ai-share/AiShare.cfg), [AiShareNoRecount.cfg](models/ai-share/AiShareNoRecount.cfg), [AiShareChart.cfg](models/ai-share/AiShareChart.cfg) | all 3 hold | LiveWithinCap, EnoughApprovers (deploy recheck guards both; LiveWasDecided handles byte changes; AiShareChart draws the chart, 496 states) |
| [AiShare](models/ai-share/AiShare.tla) | [AiShareNoRecheck.cfg](models/ai-share/AiShareNoRecheck.cfg), [AiShareNoRecheckCap.cfg](models/ai-share/AiShareNoRecheckCap.cfg), [AiShareSamePerson.cfg](models/ai-share/AiShareSamePerson.cfg) | all 3 break | EnoughApprovers (5 and 6 steps), LiveWithinCap (6 steps) |

Cross-view rung model: [Document.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/Document.cfg) holds (20 states); [DocumentNoLadder.cfg](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/document/DocumentNoLadder.cfg) breaks LadderHolds (1 step).

## 9. Quality

- **Source integrity:** bound passages never silently diverge (EditedIsMarked) or overwrite newer records (NoLostUpdate); builds re-check copy gates before writing (RecordTrue).
- **Public commitment safety:** nothing goes live without a person's signed decision on the exact bytes (LiveWasDecided), read-back confirmation (LiveIsServed), and AI-share cap plus distinct-approver verification (LiveWithinCap, EnoughApprovers).
- **Delegation safety:** wording and record permissions follow founder-rooted chains (EE-308) and locks never exceed authority.

## 10. Standards

- **[ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010):** adopted for viewpoint (Metamodel), stakeholders, and concerns.
- **[ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288):** adopted for life cycle stage (design definition) and verification framing.
- **EU AI Act labelling alignment:** AI-generated public text carries its disclosure label inside the decided bytes when required by policy ([runtime-and-controls.md](runtime-and-controls.md)).

## 11. Decisions

- **Working copy versus snapshot (2026-12-15 13:45Z):** editable in-box design copy is a working copy; snapshot means only the frozen copy leaving the box ([B4](../B4-output-types-and-derivation/README.md) rule 2).
- **A set of documents, not one master document (2026-12-26, [EE-566](../../decisions/EE-566.json)):** each process group has a set of documents and a one-page cover that lists them. This replaces the one master document per process group of 2026-12-15. The group keeps no master record behind the set ([EE-641](../../decisions/EE-641.json)). Key documents are Compiled outputs and may be declared by a function or by the view owning a bound node kind (EE-380).
- **AI publication controls (EE-400, EE-401, 2026-12-17):** AI share is computed from timeline entry classes, enforced at request and deploy recheck, with distinct-person approver sets.
- **Renderings, document kind parts, issuance and exports (2026-12-15 07:07Z to 07:41Z, Torian):** defined in [document-kinds.md](document-kinds.md). The box lives only on the Naive platform, so every export is a snapshot (card, 07:33Z).
- **Platform-independent separation:** React/Next.js rendering and outside design tools (Google Slides, PPTX, Canva, Gamma, Figma) belong in binding views ([D8](../D8-outside-design-tools/README.md)).

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | A working copy keeps its bound passages when the document's definition (outline, template) or a bound field's schema changes, and nothing says how it is rebound, or what a passage bound to a field that no longer exists shows. The fix is not built: it follows rule R5 of the gap triage of 2026-12-15 (everything versioned is pinned, and changes migrate), written by its own pull request. |
| 2 | answered | [Section 4.4](#44-waits-and-endings) rule 3 |
| 3 | answered | [Section 4.2](#42-working-copies-permissions-and-edit-ask-update) (a person takes a copy; a reword asks "Update the record to match?"); runtime view trigger. Nothing starts itself. |
| 4 | answered | [Section 4.1](#41-two-kinds-of-document-one-kind-of-view) (a section whose record is missing renders its missing-record chain, [B8](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | [Section 4.4](#44-waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | Every write and proposal is an act through the door, admitted once by act id ([B12](../B12-authority-and-threat-model/README.md) check 1). |
| 7 | answered | [Section 4.2](#42-working-copies-permissions-and-edit-ask-update) and model [Snapshot](models/snapshot/Snapshot.tla) (EditedIsMarked: reworded words never pass as the record's; NoUnauthorizedWrite; NoLockedReword). |
| 8 | not applicable | A document is a compiled view run by code with no model call ([B4](../B4-output-types-and-derivation/README.md) output types); its cost is rendering. |
| 9 | answered | [Section 4.1](#41-two-kinds-of-document-one-kind-of-view) (an export is a snapshot); [B4](../B4-output-types-and-derivation/README.md) rule 2 (the copy sent is Stored in the disclosure log); [D8](../D8-outside-design-tools/README.md) for outside design tools; sending is a communicate step a person approves ([B1](../B1-levels-0-to-6/README.md) level 6). |
| 10 | answered | Model [Snapshot](models/snapshot/Snapshot.tla) (NoBase.cfg, NoLostUpdate); runtime view failure path ("proposed to proposed: record moved since the base, refiled showing both versions"). |
| 11 | answered | [Section 4.4](#44-waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | [Section 4.2](#42-working-copies-permissions-and-edit-ask-update) (design, wording, record; a lock covers wording, never presence); grants never exceed the grantor's and every chain reaches the founder (EE-308); the owner decides a proposal. |

## 12.1 Gap table for the `component` kind

The component node kind ([the component](models/component/README.md), [its table](../../../packages/naive/src/engine/kinds/component.ts), [its contract](kinds/component.json)) is one passage of a document bound to record fields: void, empty, derived, waiting, held or stale. Code fills or computes it, a person approves the version they read, Naive approves only within a limit the business set, and an agent's yes is kept as a draft ([who may act on a passage](runtime-and-controls.md#runtime-view-who-may-act-on-a-passage), EE-622).

| # | State | Answer |
|---|---|---|
| 1 | open | A held component keeps its binding, and nothing restales it when the document's own definition rebinds that passage to another field. The record changing is row 2; the binding changing is not built, and follows this view's row 1. |
| 2 | answered | A write to a bound record moves a waiting or held component to stale, unless its figures are stored, and an old yes no longer fits the passage made next ([the component](models/component/README.md), `FactWritten` and `FactMoves`; the `bound-record-changed` move). |
| 3 | answered | The activity that writes the bound record produces the component, which is a `binds` edge from the activity's own node; a computed component is derived on read and nothing starts itself. The projector fires `fill` and `compute`, and a person or a limit answers ([section 4.1](#41-two-kinds-of-document-one-kind-of-view)). |
| 4 | answered | A component whose record is not there is empty, and `fill` is refused without one that carries its hash (`has-a-record`), so an empty passage is a state and never a blank that reads as a fact ([the component](models/component/README.md), `HeldOnSomething`). |
| 5 | answered | A component waits in `waiting` until a person approves, or Naive does within its limit; nothing times it out ([the component](models/component/README.md), `PersonApproves` and `NaiveApproves`). |
| 6 | answered | The moves are idempotent: a second fill leaves it waiting and a second approval leaves it held, a second `take-back` leaves it waiting, and every act is admitted once by act id ([B12](../B12-authority-and-threat-model/README.md) check 1). |
| 7 | answered | A wrong figure is the record's, not the passage's: the passage says what the record says, and writing the record again restales it so it is approved afresh. A wrong yes is taken back by a person, theirs or Naive's, and Naive does not give it again for that version ([the component](models/component/README.md), `NothingHeldOnAMovedFact` and `TakenBackStaysWithAPerson`). |
| 8 | not applicable | A component is a passage, computed by code with no model call; its cost belongs to the activity that produces it. |
| 9 | not applicable | A component never leaves the box. The document that references it does, which is this view's row 9. |
| 10 | answered | One node per activity and name (`component/<activity>#<name>`), so two writers are two events on one node and the door orders them ([its table](../../../packages/naive/src/engine/kinds/component.ts), `componentNode`). |
| 11 | answered | A component dropped from a document is retired with its passage ([section 4.4](#44-waits-and-endings) rule 2, model [Retire](../B15-programs/models/retire/Retire.tla)). |
| 12 | answered | One party for each event: the projector fills and computes, a person approves and takes back, and Naive's door approves within a limit the business set, never over what the law leaves to a person. An agent's yes is held as a draft. The passage keeps who approved, a person or Naive, and the version the yes was for, and the timeline's line keeps the name ([the component](models/component/README.md), `NaiveOnlyWithinItsLimit`, `TheNameIsTrue`, `ApprovedWhatWasRead`, `TheLawKeepsAPerson`). |

## 12.2 Gap table for the `limit` kind

The limit node kind ([its table](../../../packages/naive/src/engine/kinds/limit.ts), [its contract](kinds/limit.json)) is one thing Naive may decide by itself, in force or off. The one there is lets Naive approve a passage that only repeats approved records ([Naive approves a passage that only repeats approved records](runtime-and-controls.md#runtime-view-naive-approves-a-passage-that-only-repeats-approved-records), EE-643).

| # | State | Answer |
|---|---|---|
| 1 | not applicable | A limit holds no fact that can move under it: it is one setting, in force or off. |
| 2 | answered | A change of the setting changes the next answer and no earlier one: what Naive approved stays approved, and a person may take each yes back ([the component](models/component/README.md), `TurningOffKeepsAYes`). |
| 3 | answered | A person turns it, and Naive's door reads it when a passage waits ([Naive approves a passage that only repeats approved records](runtime-and-controls.md#runtime-view-naive-approves-a-passage-that-only-repeats-approved-records)). Nothing starts itself. |
| 4 | answered | A business that says nothing about it has it in force, as Naive ships it. Settings that cannot be read count as off ([its table](../../../packages/naive/src/engine/kinds/limit.ts), `limitAt`). |
| 5 | not applicable | A limit waits on nothing. |
| 6 | answered | Turning off what is off, or on what is on, has no row and changes nothing ([its table](../../../packages/naive/src/engine/kinds/limit.ts)). |
| 7 | answered | A limit turned the wrong way is turned back by a person. A yes given meanwhile is taken back passage by passage ([who may act on a passage](runtime-and-controls.md#runtime-view-who-may-act-on-a-passage)). |
| 8 | not applicable | Reading it is code, with no model call. |
| 9 | not applicable | A limit never leaves the business. |
| 10 | answered | One node per limit and business. A limit turned off between Naive's read and its approval is the bug path `PassageLimitLimitReadBefore.cfg`: whoever stores the approval reads the limit under the same lock ([the component](models/component/README.md)). |
| 11 | not applicable | A limit is never deleted: one Naive stops shipping leaves the settings' schema. |
| 12 | answered | Only a person turns it. An agent's write of the settings is a draft, and a function's agent is refused ([the test](../../../packages/naive/src/engine/passage-limit-test.ts)). |

## 13. Open work

All tracked unbuilt items belong to owner F-master:

1. **The documents of a set, key document views, working copies, and drift detection:** implement compiled views, per-passage permissions, drift detection, and R5 rebinding when a document definition or bound field schema changes (row 1).
2. **Door admission for rungs and copy elements:** enforce code-only draft senders, drafter/person senders on copy elements, timeline element events, and superseded rung state.
3. **Channel publish serialization and hosted deploy hook:** serialize concurrent publishes per channel and wire the hosted deploy host hook.
4. **AI publication controls and publication policy kind (EE-400, EE-401):** implement AI policy fields as a node kind, AI-share derivation, request guard, deploy recheck, publish card share line, and detector step, plus close outgoing requests AP1 and AP2.

## Folded out of this view

- [working-copies-and-design.md](working-copies-and-design.md): full prose for two kinds of document, working copies and permissions, document rungs, copy elements, publications, design tools, waits and endings, interfaces, and design.
- [document-kinds.md](document-kinds.md): renderings, the 19 parts of a document kind, issuance, exports and the conditions table, folded in on 2026-12-21 from the 2026-12-15 outputs draft (sections 4, 5 and 7).
- [runtime-and-controls.md](runtime-and-controls.md): the four Mermaid sequence diagrams and walkthroughs, AI publication controls, AI-share model check, and EU labelling rules.

The 11 fold notes and two proposed decisions moved word for word to [working-copies-and-design.md](working-copies-and-design.md#fold-notes-moved-out-of-the-readme).
