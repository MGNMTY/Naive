# B12 Authority and threat model

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition; parts implemented (signed identity and keys, worker reach and expiry, the gate, a program's own draft, field visibility and confidentiality) |
| Verification method | analysis (models/authority, models/keys, models/program-draft); inspection of code at naive main 752ca46 |
| Evidence | [Messages.tla](models/box-messages/Messages.tla); [WorkerReach.tla](models/authority/WorkerReach.tla); [SigningKey.tla](models/identity/SigningKey.tla); [KeyRecovery.tla](models/keys/KeyRecovery.tla); [SessionKey.tla](models/keys/SessionKey.tla); [ProgramDraft.tla](models/program-draft/ProgramDraft.tla); visibility, worker reach, and key orchestration modules; 12-07 Worker.tla finding (hosted-worker) |
| Encoded as schema | no |
| Implemented | partly |
| Sources | new view (A0 driver gap: security beyond integrity), approved 05:05Z; gathers A1, A3, A4, C5, D3, D4, D6, D7 and decisions of 12-05, 12-07, 12-14 |
| Serves | A0: integrity and accountability; confidentiality (security, [ISO/IEC 25010](ref:iso-iec-25010)) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z; sections 8 and 9 added from EE-342 (Torian's decision cards, 20:52Z to 20:57Z; session keys and step-up from his messages at 21:03Z, 21:07Z and 21:10Z); rewritten to the 13 sections of a complete view 2026-12-17 (EE-406), with role and actor (EE-411) and messages between boxes (part 5.9), not yet verified; part 5.10 (EE-531) added 2026-12-23 from a rule Torian agreed, its page not yet verified |

## 1. The point

Everything inside the box changes only by an act admitted at one door, and the door decides, by code, whether the actor may make that act. Nothing a harness, a model or a connector says counts as a person's act. Credentials never enter the box, and contact details never enter a record: one table of the business's own database holds them (EE-563). This view states who may act, what the door checks, and the threats, element by element (STRIDE).

## 2. Stakeholders and concerns

This view says who may change a box and how the door decides, by code, whether an entry is admitted. Every other view that lets someone act cites it.

| Stakeholder | Concern |
|---|---|
| Founder and the people of a business | Nothing changes their business unless they signed it; losing a phone never locks them out; nothing they mark confidential leaves. |
| Sponsors of digital workers | What a worker may write, and that its reach, inside and outside, ends in the act that suspends it. |
| Builders of Naive (Claude threads, Hermes, any harness) | Which checks the door runs, in which order, as code; and that a builder is an actor bound to a role, never a decider. |
| Authors of every other view | One rule for who may send each event of a kind: a person, a role's holder, or code. |
| Counterparties and other boxes | A message they send is admitted once, as an observation, and never decides anything. |
| Auditors and security reviewers | A threat model per element of the A-0 boundary, each row designed, built or a gap. |

## 3. Context

The entity of interest is the door's admission rule, with the roles inside the box and actors outside. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| People | Outside | Signed acts in, with their own keys; reads out, filtered by their clearance. |
| Digital workers, Claude threads, Hermes and other actors | Outside, each bound to a role by a holding | Drafts in, within the role's reach; never a decision. |
| Harnesses | Outside, at the boundary | Carry a person's acts and an agent's drafts in; never sign. |
| Models | Outside, behind the model port | Answers and draft text inside one step; each provider is an audience for what is sent. |
| Connectors and the token vault | Naive platform services | Fetched originals in as observations; credentials never enter the box. |
| Other boxes | Outside, each its own organization | Messages, admitted as observations that cite the sender's act (part 5.9). |
| The box (the context view) | The entity the door guards | Its policy: roles, holdings, permission configurations and signing keys, read on every entry. |

```mermaid
flowchart LR
  subgraph Outside
    P[People]
    W[Actors: digital workers, Claude threads, Hermes]
    H[Harnesses]
    M[Models]
    O[Other boxes]
  end
  subgraph Platform[Naive platform]
    D[Door: checks in order]
    V[Token vault and keys]
  end
  subgraph Box
    R[Roles and holdings]
    K[Permission configurations, signing keys]
    T[Timeline]
  end
  P -- signed act --> H
  W -- draft --> H
  H --> D
  O -- message --> D
  D -- reads policy --> R
  D -- reads policy --> K
  D -- admits or refuses --> T
  D -- filtered reads --> M
  V -. credentials never enter .-> Box
```

## 4. Black box

What this view provides to the views written against it, and what it requires, one row per aspect. The required members are declared as `uses` edges in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The rule on who decides, stated once for every view to cite ([part 5.1](#51-who-may-act), EE-542). | None: the business's goals and weights are records owned by the Decisions view. |
| Function | The door's admission: an entry, its signer and the box's policy in; admitted, held or refused with a named reason out, by the checks of part 5.2 in their order. | The statechart table of each kind, so a move it lacks is refused: the element contract (`B1:element`). |
| Authority | Who may act (part 5.1), the three entry classes (part 5.2.1), the key rules (part 5.5) and the clearance ladder for anything that leaves (part 5.7). | Roles and their holdings: `B14:role`. A security-loosening ask is a decision: `B6:decision`. |
| Behavior | The lifecycles of the `permission` and `signing-key` kinds (part 5.6), and a worker's reach ending in the act that suspends it (part 8.1). | A worker's lifecycle: `D4:worker`. A wait on a person is a person step of a program run: `B15:workflow-run`. |
| Structure | Role and actor: a role is a node on the graph, an actor is outside and bound to it by a holding (part 5.1). Sensitivity levels on fields (part 5.7). | Connection records, never credentials: `C5:connection`. |
| Derivation | Reach is derived at every admission from the box's own records, inside the door's serialized inbox, and stored nowhere the door reads (part 5.2 check 4). | None. |
| Effects | A refusal appends nothing and names its reason; an act id is admitted once (check 1); revoking a worker's outside credential happens in the same act as its suspend (part 8.1). | A box to guard, with its lifecycle: `D13:box`. |
| Observation | Every admitted act is signed on the timeline, so nobody can deny an act they signed (part 5.4). | A missing input fails as a request to its owner, never as a silent wait: `B8:request`. |

## 5. White box

How the door meets each face, one row per aspect, then the parts that say it. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | Part 5.1: a person's act counts only when signed with their own key; everything else is a draft. Binding: the decision kind, `B6:decision`. |
| Function | Part 5.2: idempotence, identity, origin grade, reach, decision rights, the gate, the statechart, in that order, each a code check. Binding: the door, [router.ts](../../../packages/naive/src/router/router.ts). |
| Authority | Parts 5.1, 5.5 and 5.7: actors bound to roles by holdings, keys and step-up, audiences with a clearance. Binding: [the permission contract](kinds/permission.json) and [the signing-key contract](kinds/signing-key.json). |
| Behavior | Part 5.6: the two kinds' statecharts; part 8: the models that check them. Binding: [the signing-key contract](kinds/signing-key.json) and [reach.ts](../../../packages/naive/src/engine/agents/reach.ts). |
| Structure | Part 5.1 (role and actor), part 5.3 (what never enters), part 5.7 (sensitivity levels). Binding: [visibility.ts](../../../packages/naive/src/engine/visibility.ts). |
| Derivation | Part 5.2 check 4: reach is read from the box's records at admission; the live account status is only a cache for buttons. Binding: [reach.ts](../../../packages/naive/src/engine/agents/reach.ts). |
| Effects | Part 5.2 check 1 and part 5.9: one admission per act id, and per sending box and act for a message. Binding: the model [box-messages](models/box-messages/README.md). |
| Observation | Part 5.4: signed acts on a hash-chained timeline. Binding: [keys.ts](../../../packages/naive/src/router/orchestration/keys.ts). |

### 5.1 Who may act

People sign acts; roles bound reach ([B14](../B14-operators/README.md)); workers write within reach while active; relays, models, and connectors never sign or decide. Details in [white-box details](white-box-details.md#51-who-may-act).

**Who decides (EE-542).** Naive decides and acts on its own within limits the business sets. It stops for a person only where the law needs one, or where the business has said so. Every decision records who or what made it, on which inputs, and under which limit. Not built (owner F-master): the limits, so today the door still holds an agent's decision for a person.

Where a view or a model leaves an act to a person, it says how the door works until the limits exist. After that, the act stays a person's where the law needs one or the business has said so, and any other act within a limit is Naive's own.

Not built: a mechanism slot that names a role, and holdings for Naive's own builders (owner F-master).

### 5.2 What the door checks


#### 5.2.1 Three entry classes (EE-387)

Full table and rules moved verbatim to [white-box-details.md](white-box-details.md#521-three-entry-classes-ee-387).

One serialized inbox per business runs seven ordered code checks: idempotence by act id, entry-class mapping (EE-387, EE-398), signature/key check, box-record reach check, `B1:element` statechart check, person-only/step-up checks, and confidentiality/contact-detail guards. Details in [white-box details](white-box-details.md#52-what-the-door-checks).

This mapping at the door is not built.

The observation class, its connector key and the signed import manifest are not built.

### 5.3 What never enters the box

Credentials live outside the box behind a redacted secret wrapper and never enter box records; a person's name, address and number are in one table of the business's database and in no record (EE-563). Full rules in [white-box details](white-box-details.md#53-what-never-enters-the-box).

The contact-details check is built (EE-563, first EE-412): it reads every record schema and fails a contact-detail field, an email format, or an open party schema that the shrink-only list does not name. `data-master.schema.json` still accepts any field beside a party (`additionalProperties: true`). Not built (owner F-master): the door refusing a contact detail at write.

### 5.4 Threat model (STRIDE per element of the A-0 boundary)

Each A-0 boundary element is analyzed across STRIDE with designed, built, and open-gap status in [white-box details](white-box-details.md#54-threat-model-stride-per-element-of-the-a-0-boundary).

### 5.5 Keys: enrolment, verification and recovery

Setup enrols a second passkey and recovery person; 7-day cancellable recovery is checked by [KeyRecovery.tla](models/keys/KeyRecovery.tla) (`Design.cfg` holds; `NoWait.cfg`, `OneKey.cfg`, `OpenEnrol.cfg` break); key-bound session keys are checked by [SessionKey.tla](models/keys/SessionKey.tla) (`Revoke.cfg` holds; `Stale.cfg` breaks); Naive staff never recover a box. Details in [white-box details](white-box-details.md#55-keys-enrolment-verification-and-recovery).

Not built: the second passkey and recovery person at setup, the recovery act and its 7-day wait and cancel, the WebAuthn assertion check, session keys and their revocation, the step-up setting and its check, and step-up for identity acts.

### 5.6 Permission configurations and signing keys as node kinds

Role reach and signing keys are governed as graph node kinds: [permission](kinds/permission.json) (checked by [Permission.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/permission/Permission.tla), `Permission.cfg` holds) and [signing-key](kinds/signing-key.json) (checked by [SigningKey.tla](models/identity/SigningKey.tla), `SigningKey.cfg` holds). Only a person widens reach or activates keys; keys never reopen and the last active key cannot be removed. Full lifecycle details in [white-box details](white-box-details.md#56-permission-configurations-and-signing-keys-as-node-kinds).

Not built (owner F-master): a person as the only sender of a permission configuration's `draft`, `tighten`, `ask-to-widen` and `supersede`, and of a signing key's `propose`.

### 5.7 What may leave the box: outside services are audiences

Outside services are audiences on the visibility ladder with person-set clearance; C4 never leaves; read paths filter via the visibility module and audiences registry. Details in [white-box details](white-box-details.md#57-what-may-leave-the-box-outside-services-are-audiences).

Built: `visibleTo`, `mayKnow` and `confidentialityOf` in `visibility.ts`, and `check-audience.ts`. Not built: outside services as audiences with a clearance set by a person, the model port and `McpClient` refusing what a service is not cleared for, and read-path filtering at the door for snapshots, streams, tool replies and traces.

### 5.8 Supply chain and secrets (EE-346)

A dependency audit runs on every change to a lockfile, and a secrets scan on every pull request; the OWASP Top 10 is the checklist the verifier's security axis reads ([D11](../D11-build-readiness/README.md)). Not built (owner F-master).

### 5.9 Messages between boxes (EE-389)

One box per organization; cross-box messages enter as deduplicated observations for related senders only and never decide ([Messages.tla](models/box-messages/Messages.tla)). Details in [white-box details](white-box-details.md#59-messages-between-boxes-ee-389).

Not built: messages between boxes, the relationship check for a sending box, and idempotence per sending box and act (owner F-master).

### 5.10 A program's own draft (EE-531)

A decision class drafts every write that is not a person's, with one exception. A program's own run works on such a record live while the record is only proposed, nothing but the class holds the write, and no person has acted on it. Until the business sets limits (EE-542), only a person takes it further, and after that only a person changes it. The runner proves it is the runner with a mark no caller can say, and an agent, a kit or a batched call is held as before. What counts as a person having acted, the types it reaches, the eight aspects and the statechart are in [program-drafts.md](program-drafts.md).

Built: [gate-program.ts](../../../packages/naive/src/engine/gate-program.ts), asked by the router. Not built: a person's no that writes nothing counting as a person having acted (owner F-master).

### 5.11 A field that says what a person did

A record can say that a person approved a supplier, counted the stock or withdrew an idea. Its schema marks each such field once, with `x-person-act`. An agent's or a program's write that newly fills or changes a marked field is a draft that waits for a person, whatever the record type and whatever its decision class; in a source written in place, where nothing can wait, it is refused. A write that keeps the field, or takes the claim away, is judged by the other rules alone. In a list the claim belongs to the whole entry, the outermost one where lists nest, so changing an entry that carries one waits as well. A field whose name or description says who did something, and that is not marked, is listed with the reason, and a test fails on one that is neither.

Built: [person-acts.ts](../../../packages/naive/src/records/person-acts.ts), asked by the router for every record it writes, and [person-acts.json](../../../packages/naive/src/records/person-acts.json), the list. Who gave a decision's reason is not compared here, because Naive writes that name itself (`given_by`) and ignores what is sent. A business on Postgres is written through its tables, and they ask the same question: `claims_act` in [tables.sql](../../../packages/naive/src/store/postgres/tables.sql) compares the marked fields of a write with the version kept, and the write waits as a draft.

## 6. Relationships

| Relationship | From | To |
|---|---|---|
| part-of | this view | [the master design](../README.md), metamodel viewpoint |
| derive | this view's threat model | the door and the zones drawn in the context view |
| uses | this view | `B14:role`, `B6:decision`, `D4:worker`, `B15:workflow-run`, `C5:connection`, `D13:box`, `B1:element`, `B8:request` ([`interface.json`](interface.json)) |
| refine | [the operators view](../B14-operators/README.md) | roles, holdings and the actors that hold them (part 5.1) |
| allocation | the door's checks | the Naive platform; the policy they read: the box |
| satisfy | the three entry classes | EE-387 |
| satisfy | a program's own draft (part 5.10) | EE-531 |
| satisfy | messages between boxes | EE-389, request R1 filed here by the context view |
| verify | [Messages-design.cfg](models/box-messages/Messages-design.cfg), [revoke.cfg](models/authority/revoke.cfg), [Design.cfg](models/keys/Design.cfg) | the message rules, a worker's reach, key recovery |

## 7. Runtime view

Six scenarios, each with its trigger, its nodes and states, its failure path and its end state.

### 7.1 A founder imports a business folder

A founder uploads a business folder ([B18](../B18-the-business-folder/README.md)) signed with their key; the door verifies signature and reach, admits the import as a signed act, keeps credentials out, and keeps contact details out of every record. Full sequence diagram in [white-box details](white-box-details.md#71-a-founder-imports-a-business-folder).

### 7.2 A founder suspends a worker that is mid-task (the bug path)

Full sequence diagram and walkthrough moved verbatim to [runtime-walkthroughs.md](runtime-walkthroughs.md#72-a-founder-suspends-a-worker-that-is-mid-task-the-bug-path) (walks `revoke.cfg` and `sync.cfg`).

### 7.3 A founder loses their phone (and the NoWait bug path)

Full sequence diagram and walkthrough moved verbatim to [runtime-walkthroughs.md](runtime-walkthroughs.md#73-a-founder-loses-their-phone-and-the-nowait-bug-path) (walks `Design.cfg`, `NoWait.cfg`, `NoCancel.cfg`, `OneKey.cfg`, `SessionKey.tla`, `RevokedAct.cfg`, and `RecoveryStale.cfg`).
### 7.4 IT asks for more reach for a role (and the AgentWidens bug path)

Full sequence diagram and walkthrough moved verbatim to [runtime-walkthroughs.md](runtime-walkthroughs.md#74-it-asks-for-more-reach-for-a-role-and-the-agentwidens-bug-path) (walks `Design.cfg`, `AgentWidens.cfg`, `NoRoot.cfg`, and `StaleRead.cfg`).

### 7.5 A subsidiary's monthly close reaches its parent (two doors)

Full sequence diagram and walkthrough moved verbatim to [runtime-walkthroughs.md](runtime-walkthroughs.md#75-a-subsidiarys-monthly-close-reaches-its-parent-two-doors) (walks `Messages-design.cfg`, `Messages-unknown.cfg`, `Messages-readmit.cfg`, and `Messages-decide.cfg`).

### 7.6 A program drafts a deal, and a person acts first (the race bug path)

A run writes a deal and fills it in live, a person approves it, and a later program is held; on the failure path the person edits first and the run writes nothing. Full sequence diagram and walkthrough in [program-drafts.md](program-drafts.md#runtime-view-a-program-drafts-a-deal-and-a-person-acts-first) (walks `design.cfg` and `race.cfg`). Each other bug path is that story with one condition left out, and each ends held in the design:

- `agent.cfg` and `says.cfg`: an agent, or a kit that says it is a program, writes the deal and it lands live.
- `pastproposed.cfg`: the run moves the deal to `active` itself. `rule.cfg`: the business's own gate rule holds an agent and lets the run through.
- `personacted.cfg`: Maya edited the deal and left it proposed, and a run writes over her edit. `byhand.cfg`: the same, for a file changed outside the door.
- `removed.cfg`: Maya deletes the deal and a run writes it back. `cleared.cfg`: one version waits for her and a later one goes live past it.
- `nolock.cfg`: her write lands between the run's compare and its write. `works.cfg` breaks on purpose: it shows a run does change a proposed deal live.

## 8. Models

| Model | What it checks | Bug path |
|---|---|---|
| [box-messages](models/box-messages/README.md) | Messages between boxes: only related senders, once per sending act, never a decision (part 5.9). | `Messages-unknown.cfg`, `Messages-readmit.cfg`, `Messages-decide.cfg` |
| [WorkerReach.tla](models/authority/WorkerReach.tla) | A worker's reach inside and outside ends together (part 8.1). | `sync.cfg`: an outside call after suspend |
| [KeyRecovery.tla](models/keys/KeyRecovery.tla) | No lockout, no takeover behind the founder, every key signed (part 5.5). | `OneKey.cfg`, `NoWait.cfg`, `OpenEnrol.cfg` |
| [SessionKey.tla](models/keys/SessionKey.tla) | No session-key act after the holding ends or a recovery completes (part 5.5). | `Stale.cfg` |
| [Permission.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/permission/Permission.tla) | Only a person widens a role's reach, never past the delegation (part 5.6). | `AgentWidens.cfg` |
| [SigningKey.tla](models/identity/SigningKey.tla) | Keys are activated by a person, never reopen, and the first is the root's (part 5.6). | `NoKeepLast.cfg`, `NoLock.cfg`, `NoRootGuard.cfg` |
| [ProgramDraft.tla](models/program-draft/README.md) | A program changes a record of a decision class only while it is proposed and no person has acted on it (part 5.10). | `agent.cfg`, `says.cfg`, `pastproposed.cfg`, `personacted.cfg`, `race.cfg` and five more |

### 8.1 A worker's reach, inside and outside

[WorkerReach.tla](models/authority/WorkerReach.tla). A worker is proposed, activated by a person, may be suspended, resumed or ended, and expires. Inside, the door admits its writes only while active and unexpired. Outside, its sandbox credential lets it call models and approved hosts.

- `revoke.cfg` (suspend, end and expiry close the outside credential at once): holds, 16 distinct states. Both rules hold: no write without reach, no outside call without reach.
- `sync.cfg` (the credential closes only on a later manual sync, as today): `NoOutsideReachWithoutReach` violated. Bug path: activate, suspend, the worker calls a model with its still-open credential.

Rule (confirmed by Torian 05:49Z): a worker's outside credential is issued with the worker's expiry and revoked in the same act as suspend or end. The manual sync stays only as a sweep for strays.

```mermaid
stateDiagram-v2
  [*] --> proposed
  proposed --> active: activate (person)
  active --> suspended: suspend (person)
  suspended --> active: activate (person, before expiry)
  active --> ended: end
  suspended --> ended: end
  ended --> [*]
  note right of suspended: inside, writes refused (built); outside credential must close here too
```

## 9. Quality

| Quality | Target | Measured by |
|---|---|---|
| Integrity | No entry on a box that its own door did not admit under a live key. | box-branches and box-messages hold; signatures verify on load. |
| Accountability | Every act names the person who signed it, and nobody can deny it. | Signed acts on the timeline (built). |
| Confidentiality | No field reaches a reader or an outside service above its clearance. | `check-audience.ts` (built); read-path filtering at the door (not built as a check). |
| Availability for people | Losing every key never leaves the box with no one able to act. | KeyRecovery holds `NoLockout`. |
| A person's word stands | No program's write lands on a record a person has acted on, or takes one past proposed. | ProgramDraft `design.cfg`; `program-draft-test.ts` and `program-draft-doors-test.ts` (built). |
| Least privilege | A worker's reach is never wider than its role's or its sponsor's, and ends in the act that suspends it. | WorkerReach `revoke.cfg`; `reach.ts` (built inside). |

## 10. Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): this is a metamodel view of the master design.
- [ArchiMate](ref:archimate) 3.2: business role, business actor and assignment (part 5.1).
- [ISO/IEC 25010](ref:iso-iec-25010): security characteristics (confidentiality, integrity, non-repudiation, accountability, authenticity) are the quality targets above.
- [OWASP ASVS](ref:owasp-asvs): the verification checklist the security rows read; the OWASP Top 10 is the verifier's security axis (EE-346).
- STRIDE threat modelling per element of the A-0 boundary (part 5.4); WebAuthn level 3 for passkey assertions and DPoP for key-bound session keys (part 5.5); NIST INCITS 359 role-based access control. These are not yet in the standards catalog (open work).

## 11. Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-342 | Keys, session keys, step-up and recovery; outside services are audiences on the visibility ladder. | bug paths `NoWait.cfg`, `Stale.cfg`; `check-audience.ts` for fields |
| EE-346 | Dependency audit and secrets scan on every change. | not built |
| EE-348 | Each kind's build contract, here the permission and signing-key contracts. | `check-design-docs.ts` contract gates |
| EE-387 | Three entry classes; only an act decides. | needs judgment |
| EE-389 | One box per organization; only messages travel between boxes. | bug paths `Messages-unknown.cfg`, `Messages-decide.cfg` |
| EE-398 | The door maps a sender to an entry class. | needs judgment |
| EE-563 | Contact details are in the table `contact_detail` and in no record; a guest agrees before a talk to what is kept of it; a transcript stays when its person is deleted. Replaces EE-412. | built: the contact-details check. Not built (owner F-master): the door refusing one at write, the table and the guest's page |
| EE-411 | Role and actor: a mechanism names a role; an actor holds it; ownership by module. | needs judgment |
| EE-531 | A program's own run works on a record of a decision class live while it is only proposed and no person has acted on it. | [program-draft-test.ts](../../../packages/naive/src/engine/program/program-draft-test.ts); bug paths `says.cfg`, `personacted.cfg` |

## 12. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view: the door's admission of acts, the actors who may act, and the threats to both.

| # | State | Answer |
|---|---|---|
| 1 | answered | [part 5.2](#52-what-the-door-checks) check 4: the door reads reach from the box's own records inside its serialized inbox, so a changed role, holding, worker or key takes effect at the act that admits it; a stale tool is refused ([part 5.4](#54-threat-model-stride-per-element-of-the-a-0-boundary)) |
| 2 | answered | [part 5.2](#52-what-the-door-checks) check 4: the live account status is only a cache the door never reads (the `split` bug path) |
| 3 | answered | [part 5.1](#51-who-may-act): a worker is activated by a person and never activates itself; a recovery starts only by the recovery person's signed act ([part 5.5](#55-keys-enrolment-verification-and-recovery)) |
| 4 | answered | [part 5.1](#51-who-may-act) rule: an act without the person's own signature is only a draft; [part 5.2](#52-what-the-door-checks) checks 2 and 3 |
| 5 | answered | the only signer losing their key or going silent: [part 5.5](#55-keys-enrolment-verification-and-recovery) (second passkey, recovery person, 7-day cancellable wait; model `KeyRecovery.tla`); every other wait on a person is a person step, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) (model [`PersonWait.tla`](../B15-programs/models/person-wait/PersonWait.tla)) |
| 6 | answered | [part 5.2](#52-what-the-door-checks) check 1: idempotence by act id runs first |
| 7 | open | not built: no step marks which of its inputs are untrusted text, there are no prompt injection test cases, and no rule verifies webhook signatures at the connection port ([part 5.4](#54-threat-model-stride-per-element-of-the-a-0-boundary), model call and connector rows) |
| 8 | answered | [part 5.4](#54-threat-model-stride-per-element-of-the-a-0-boundary), door denial of service row: one serialized inbox per business with a mailbox limit, rate limits on calls out |
| 9 | answered | [part 5.7](#57-what-may-leave-the-box-outside-services-are-audiences): outside services are audiences on the visibility ladder, C4 never leaves, and every read path is filtered at the door; [part 5.3](#53-what-never-enters-the-box) |
| 10 | answered | [part 5.2](#52-what-the-door-checks) check 4: one serialized inbox per business; two recovery acts meet one recovery node, and a done recovery has no start move ([part 5.5](#55-keys-enrolment-verification-and-recovery)); a program and a person who write one proposed record take its lock in turn, and the person's write stands ([part 5.10](#510-a-programs-own-draft-ee-531)) |
| 11 | answered | [part 8.1](#81-a-workers-reach-inside-and-outside): suspend and end revoke the worker's outside credential in the same act (`revoke.cfg`); a cancelled recovery enrols nothing ([part 5.5](#55-keys-enrolment-verification-and-recovery)) |
| 12 | answered | [part 5.1](#51-who-may-act) and [part 5.2](#52-what-the-door-checks) checks 5 and 6; acts are signed with a person's session key, a step-up a person sets demands a fresh passkey for the decisions it names, and Naive staff can never recover a box ([part 5.5](#55-keys-enrolment-verification-and-recovery)) |

## 13. Open work

- Messages between boxes (part 5.9): the message entry, the relationship check for a sending box, and idempotence per sending box and act. Not built; owner F-master.
- Untrusted text: no step marks which of its inputs are untrusted, there are no prompt-injection test cases, and no rule verifies webhook signatures at the connection port (gap row 7). Not built; owner F-master.
- A mechanism slot that names a role, and holdings for Naive's own builders (EE-411). Not built; owner F-master.
- A person's no at a program's person task that writes nothing leaves no line, so it does not count as a person having acted (part 5.10). Not built; owner F-master.
- Outside credentials revoked in the same act as a worker's suspend (part 8.1). Not built; owner F-master.
- STRIDE, WebAuthn, DPoP and NIST INCITS 359 are not in the standards catalog yet.

## Folded out of this view

- [white-box-details.md](white-box-details.md): sections 5.1 through 5.9 (detailed white-box tables, entry classes, STRIDE threat model, key enrolment and recovery, outside service audiences, inter-box messages) and section 7.1 (business folder import walkthrough).
- [program-drafts.md](program-drafts.md): part 5.10 and section 7.6 (what counts as a person having acted, the types reached, the statechart, the eight aspects, the walkthrough and each door).
- [runtime-walkthroughs.md](runtime-walkthroughs.md): sections 7.2 through 7.5 (Mermaid sequence diagrams and step-by-step walkthroughs for worker suspension, phone recovery, role reach widening, and subsidiary-to-parent messaging).

- Torian's card 2026-12-17 09:17Z (EE-387): three entry classes, act, draft and observation; added as section 3.1.
- Torian's yes 2026-12-15 13:45Z (pstack review choice 3): suspending and ending reach the door as acts, and the reach check reads the box's own records inside the serialized inbox.
- EE-342 (2026-12-15): the two information disclosure gap rows (model call, harness adapter) are designed by section 9. Key loss and enrolment rows added with section 8.
- pstack review 2026-12-15: idempotence is now the first door check; "Points for Torian" (confirmed 05:49Z) and "Binding needed" (now in D1's gap table) were dropped. A harness disclosure row was added as a gap.

New view. Nothing folded. Gathered, not changed: signing rule (A3), origin grades and pointer-then-fetch (C5), token vault and connections (C5), contact details (C5), harness never signs (D7), relayed approval (D3), no workspace sandbox (12-05), suspend does not revoke tokens (12-07 Worker.tla finding).
