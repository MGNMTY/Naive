# B12 Authority and threat model

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition; parts implemented (signed identity and keys, worker reach and expiry, the gate, field visibility and confidentiality) |
| Verification method | analysis (models/authority, models/keys); inspection of existing code at naive main 752ca46 for the built parts |
| Evidence | models/box-messages/Messages.tla (design, unknown, readmit, decide); models/authority/WorkerReach.tla (revoke.cfg, sync.cfg); models/keys/KeyRecovery.tla (Design.cfg, OneKey.cfg, NoWait.cfg, OpenEnrol.cfg); models/keys/SessionKey.tla (Revoke.cfg, Stale.cfg); `packages/naive/src/engine/visibility.ts`; `packages/naive/src/engine/agents/reach.ts`; `packages/naive/src/router/orchestration/keys.ts`; 12-07 Worker.tla finding (hosted-worker) |
| Encoded as schema | no |
| Implemented | partly |
| Sources | new view (A0 driver gap: security beyond integrity), approved 05:05Z; gathers A1, A3, A4, C5, D3, D4, D6, D7 and decisions of 12-05, 12-07, 12-14 |
| Driver served | A0: integrity and accountability; confidentiality (security, ISO/IEC 25010) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z; sections 8 and 9 added from EE-342 (Torian's decision cards, 20:52Z to 20:57Z; session keys and step-up from his messages at 21:03Z, 21:07Z and 21:10Z); rewritten to the 13 sections of a complete view 2026-12-17 (EE-406), with role and actor (EE-411) and messages between boxes (part 5.9), not yet verified |

## 1. The point

Everything inside the box changes only by an act admitted at one door, and the door decides, by code, whether the actor may make that act now. Nothing a harness, a model or a connector says counts as a person's act. Credentials and contact details never enter the box. This view states who may act, what the door checks, and the threats to that, element by element (STRIDE).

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

The entity of interest is the door's admission rule, with the roles inside the box and the actors outside it. Its neighbours:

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
| Purpose | The rule that only a person decides, stated once for every view to cite (EE-387). | None: the business's goals and weights are records owned by the Decisions view. |
| Function | The door's admission: an entry, its signer and the box's policy in; admitted, held or refused with a named reason out, by the checks of part 5.2 in their order. | The statechart table of each kind, so a move it lacks is refused: the element contract (`B1:element`). |
| Authority | Who may act (part 5.1), the three entry classes (part 5.2.1), the key rules (part 5.5) and the clearance ladder for anything that leaves (part 5.7). | Roles and their holdings: `B14:role`. A security-loosening ask is a decision: `B6:decision`. |
| Behavior | The lifecycles of the `permission` and `signing-key` kinds (part 5.6), and a worker's reach ending in the act that suspends it (part 8.1). | A worker's lifecycle: `D4:worker`. A wait on a person is a person step of a program run: `B15:workflow-run`. |
| Structure | Role and actor: a role is a node on the graph, an actor is outside and bound to it by a holding (part 5.1). Sensitivity levels on fields (part 5.7). | Connection records, never credentials: `C5:connection`. |
| Derivation | Reach is derived at every admission from the box's own records, inside the door's serialized inbox, and stored nowhere the door reads (part 5.2 check 4). | None. |
| Effects | A refusal appends nothing and names its reason; an act id is admitted once (check 1); revoking a worker's outside credential happens in the same act as its suspend (part 8.1). | A box to guard, with its lifecycle: `D13:box`. |
| Observation | Every admitted act is signed on the timeline, so nobody can deny an act they signed (part 5.4). | A missing input fails as a request to its owner, never as a silent wait: `B8:request`. |

## 5. White box

How the door meets each face, one row per aspect, then the parts that say it at length. Each row names its binding.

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

| Actor | What it is | May | Never |
|---|---|---|---|
| Person | outside the box; inside, a pointer, a channel and a role (A1) | decide, approve, commit, value, connect and revoke connections, activate and suspend workers, sign acts with their own key | act without a signature that the door checks |
| Party | a person or organization in a relationship (C3) | be the subject of records; reach the box only through a channel, graded (C5) | sign a business's acts |
| Role | a class: decision rights, reach (routes it may write), tools; defined with holdings in [B14 Operators](../B14-operators/README.md) | bound reach for anyone holding it | widen its own reach |
| Digital worker | a holding of a role by a worker, appointed by a person, with a sponsor and an expiry ([B14](../B14-operators/README.md)) | write only routes in its reach, never wider than its role's or its deployer's, while active and unexpired; draft for a person | decide, commit, activate itself, or write after its reach is gone |
| Harness relay | a mechanism outside the box (D6, D7): Claude Code, Cursor, our own harness | carry a person's signed act in; carry an agent's draft in; carry relayed content (graded relayed) | sign; count as a person's approval (12:12Z decision; D3) |
| Model | outside the box behind the model port (D3) | answer a judge question or draft text inside a step | decide what happens next; write anything except through the program |
| Connector | a connection to an outside system through the Naive platform's connection port (C5) | fetch originals by pointer; sync | hold or show a credential in the box |

Rule (decided, A1 and A3): a person's act counts only when signed with the person's own key on their device (the `naive` key store). Otherwise the harness only drafts and the person confirms in a first-party surface.

**Role and actor (EE-411).** Every performer is two things, as in ArchiMate's business role and business actor joined by assignment ([B14](../B14-operators/README.md)). A role is a node on the graph: it is responsible for a module, and one person holding it is accountable. An actor is whatever performs: a person, a digital worker, a Claude thread or Hermes, always outside the box. A holding binds one actor to one role, with limits, a sponsor and an expiry. An element's mechanism slot names a role, never an actor, so swapping the actor that performs (a person for a worker, one harness for another) changes a holding, not the design. Ownership goes by module: a role owns the modules it is responsible for, across all eight aspects, and checks own aspects. Naive's own builders are actors too: a Claude thread or Hermes holds a builder role in Naive's own box, and its reach is that role's.
Not built: a mechanism slot that names a role, and holdings for Naive's own builders (owner F-master).

### 5.2 What the door checks

Every write, in this order. Each check is code. None is a prompt.

1. **Idempotence.** An act id already on the timeline is not appended again, and the caller gets the first answer. It runs first, so a replay of an act admitted before a suspension is recognized as a duplicate, not refused by the reach check (D4 model, decided 03:21Z).
2. **Identity.** A person's act carries a signature from an active key of that person (keys: activate and revoke are a person's acts signed with an active key. Built, `keys.ts`). A person's acts are signed by default with a session key their passkey approved at sign-in. A passkey's signature is checked as a full WebAuthn assertion, and a fresh one is asked only where a person turned on step-up ([part 5.5](#55-keys-enrolment-verification-and-recovery), EE-342). A worker's write carries its worker id.
3. **Origin grade.** Content is original (Naive fetched the bytes), relayed (a harness passed it on: a claim, never a fact) or stated (a person signed it). Only original or stated content can become a fact (C5, decided).
4. **Reach.** The actor's role, and for a worker its status (active) and expiry, cover the route. A worker whose reach is gone has every write refused (built, `reach.ts`). The door reads reach from the box's own records (the person's pointer, their role holdings, the worker's status), inside its serialized inbox. Suspending or ending a person's role holding or a worker reaches the door as an act and takes effect when the door admits it. The Naive platform's live account status is only a cache for buttons, like the permission cache, and the door never reads it. Reading it would let an act checked before a suspension be appended after it (the `split` bug path of the roles door model, 3 steps).
5. **Decision rights.** Person-only acts (decide, commit, value, relationship, anything under the business's name) are held for a person when an agent proposes them, never admitted (B1 step table; B6).
6. **The gate.** A draft is held until a person or a rule accepts it (built).
7. **The statechart.** The move must exist in the node kind's table. A move the table lacks is refused for a person too.

The API gate and worker tokens are the universal protection. A sandbox is optional per-worker hardening, never required (decided 12-05: no workspace-wide sandbox).

#### 5.2.1 Three entry classes (EE-387)

Everything enters a box through the door, and the door knows three entry classes.
Each class says who signs the entry and what weight it carries.

| Class | Who signs | Weight |
|---|---|---|
| Act | A person, with an active key (check 2) | The only class that can decide (check 5) |
| Draft | A worker or agent, with its worker id | Held by the gate until a person or a rule accepts it (check 6) |
| Observation | The Naive platform's key: for bytes a connector fetched, or for a record that cites a person's act, such as an import | Origin grade `original` for fetched bytes, `stated` when it cites an act; it never decides anything |

An entry class is not the machine's event class ([`EventClass` in machine.ts](../../../packages/naive/src/platform/graph/machine.ts#L155)), which says how a kind treats an event: act, observation, timer or reaction.
The door maps one to the other by the sender (EE-398): a machine act from a person is an entry act, from an agent or a worker a draft, and from the Naive platform's own code, such as the cleanup singleton's `delete` of a box, an observation that cites the person's act it carries out.
This mapping at the door is not built.
An import is one act: a person signs a manifest of the folder, and each record in it enters as an observation with origin grade `stated` that cites that act.
Derived records never enter, because they are computed (the derivation aspect: never stored twice).
Acts and drafts are built (checks 2 and 6).
The observation class, its connector key and the signed import manifest are not built.

The runtime view of an import is part 7.1.

### 5.3 What never enters the box

- **Credentials:** tokens live in the token vault, a Naive platform service (Nango behind one connection port. Decided 12-14). The box holds only connection records (provider, scopes, status) and a pointer.
- **Contact details:** channels live only in the founder's own tools. The box keeps an HMAC of a normalized handle, so it can recognize an address but never produce one (C5. Decided 12-14 03:31Z). The HMAC secret is a Naive platform key service.
- **Secrets in records, logs or prompts:** referred to by variable name only; `Redacted` in the binding (D5).
- **Confidential internals:** the research engine and the agent and training pipeline stay out of public docs and the package.

The contact-details check is built (EE-412): it reads every record schema and fails a contact-detail field, an email format, or an open party schema that the shrink-only list does not name. `data-master.schema.json` still accepts any field beside a party (`additionalProperties: true`). Not built (owner F-master): the door refusing a contact detail at write.

### 5.4 Threat model (STRIDE per element of the A-0 boundary)

Status: designed (in a verified view), built (code exists), gap (neither).

| Element | Threat (STRIDE) | Mitigation | Status |
|---|---|---|---|
| Door | Spoofing: a harness claims a person approved | only a signature from the person's own key counts; relayed approval is a draft | designed; signing built |
| Door | Elevation: a worker writes outside its role or after suspend or expiry | reach check at admission (status, expiry, role, deployer, element) | built |
| Door | Elevation: an agent makes a person-only act | held for a person by the step table and decision rights | designed; gate built |
| Door | Tampering: a replayed or duplicated act | act id idempotence on the timeline append | designed (D4 model) |
| Door | Denial of service: one business floods its door | per-business serialized inbox with a mailbox limit (D4); rate limits on calls out (D5) | designed |
| Timeline | Tampering: an edit to history at rest | hash chain plus signed acts; any deployment verifies on load (A1) | built (hash chains, signatures) |
| Timeline | Repudiation: "I never approved that" | every person act is signed and on the timeline | built |
| Timeline | Information disclosure: export leaks contact details or secrets | none are stored (part 5.3); the published subset passes the publication policy | designed; policy built |
| Token vault | Information disclosure: tokens reach a box, a log or a model | vault is a Naive platform service; calls go through its proxy so the token never leaves it (C5) | designed |
| Token vault | Elevation: a revoked connection keeps working | revoke is written box-first, then the vault connection is deleted, and a sweep removes strays (C5) | designed |
| Harness adapter | Spoofing or tampering: relayed content poses as the original | pointer, then fetch: the harness passes an id, Naive fetches the bytes; unfetched stays relayed and never becomes a fact | designed (C5 model) |
| Harness adapter | Elevation: harness tools wider than the person's role | tools generated from the statechart and the caller's role; the door re-checks every call, so a stale tool is refused (D3) | designed |
| Model call | Tampering via prompt injection: text in a fetched email, page or record tells the model to act | the model only answers or drafts inside one step; its output is schema-checked; it never picks the next step or writes outside the program; a draft that would act is held for a person | designed (D3); gap: no step marks which inputs are untrusted text or tests injection cases (confirmed by Torian 05:49Z) |
| Model call | Information disclosure: a prompt carries data the model provider should not see | the provider is an audience on the visibility ladder; the model port sends only what its clearance and the record's access list allow ([part 5.7](#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) | designed; ladder built |
| Harness adapter | Information disclosure: box data a person reads through a harness reaches that harness's model provider | the harness's model is an audience too; a read through a harness is filtered by the lower of the person's and the harness's clearance, at the door ([part 5.7](#57-what-may-leave-the-box-outside-services-are-audiences)) | designed |
| Door | Denial of service: the only signer loses their key, and every person-only act waits for ever | a second passkey and a named recovery person at setup; recovery after a 7-day wait the founder can cancel ([part 5.5](#55-keys-enrolment-verification-and-recovery)) | designed (models/keys) |
| Door | Spoofing: a key is enrolled on a relayed claim, or a hostile recovery takes the box | a key is enrolled only by an act signed with an existing passkey; recovery waits 7 days and the founder can cancel from any key they hold; Naive staff never recover | designed (models/keys) |
| Door | Information disclosure: a read path (snapshot, stream, tool reply, trace, export) returns a field the reader may not see | every read is filtered at the door by the reader's clearance, as the buttons are ([part 5.7](#57-what-may-leave-the-box-outside-services-are-audiences)) | designed; `mayKnow` built for files |
| Connector | Spoofing: a webhook or sync claims to be the provider | gap: no stated rule for verifying webhook signatures at the connection port (confirmed by Torian 05:49Z) | gap |
| Digital worker outside | Elevation: a suspended, ended or expired worker keeps calling models and approved hosts with its sandbox credential | revoke the outside credential in the same act as suspend or end, and give it the worker's expiry (model below) | gap: today suspend does not revoke tokens and sandbox sync is manual (12-07 finding) |

### 5.5 Keys: enrolment, verification and recovery

Decided by Torian, 2026-12-15 20:52Z (recovery), 20:57Z (passkeys), and 21:03Z, 21:07Z and 21:10Z (session keys. Step-up only where a person sets it, and always for identity acts), EE-342. These are rules of the door, so they belong to the Naive platform. A person's passkeys and their recovery person are records in the box.

Rules:

1. **Setup enrols two passkeys and names one recovery person.** The recovery person is a person outside the box with their own key (a co-founder, an adviser, a lawyer). Inside, a pointer and a role, like every person (A1). Naive staff are never a recovery person and can never recover a box.
2. **A new key is enrolled only by an act signed with an existing passkey** the person still holds. The first passkey is enrolled at setup. A harness, a model or a relayed claim never enrols a key (OpenEnrol bug path below).
3. **The door checks a passkey's signature as a full WebAuthn level 3 assertion:** the client data's type is `webauthn.get`, its challenge equals the SHA-256 digest of what it signs (a session key at sign-in, or an act at step-up), and its origin is ours. The authenticator data's rpId hash is ours and its user present flag is set. The signature, DER encoded, is turned into raw r and s and verified with ES256 over the authenticator data and the SHA-256 of the client data. The binding is in [D5](../D5-other-effect-modules/README.md) and [D10](../D10-the-web-app/README.md).
4. **Acts are signed with a session key by default.** At sign-in the person's passkey approves a session key: generated on the device, non-extractable, bound to that device (as DPoP binds a token to a key), expiring after about 12 hours. The person's acts in that session, decisions included, are signed with it, so a decision needs no fresh passkey check (Torian, 21:07Z: "overkill"). A session key belongs to a person. A worker never holds one, and its writes carry its worker id (part 5.2 check 2).
5. **Step-up is a safeguard a person sets.** A fresh passkey assertion with user verification (the UV flag, by whatever the device provides: fingerprint, face or PIN. The design never names one) is asked only where a person with the authority turned it on, in a role's configuration or a holding's limits ([B14](../B14-operators/README.md) rule 12), for a kind of decision or above an amount, including a decision made through a connector, such as a payment. The door then refuses that act signed by a session key alone.
6. **Revoking a session key.** Completing a recovery, ending or suspending a holding, and signing out revoke the person's session keys in the same act (model `SessionKey.tla` below).
7. **Recovery.** When the founder has lost their keys, the recovery person signs a recovery act. The door starts a 7-day wait and tells the founder on every channel and key they have. During the wait the founder can cancel from any key they still hold. When the wait ends uncancelled, the door enrols the new key the recovery act names, and the lost keys are revoked in the same act.
8. A recovery person can start a recovery but never acts for the founder: they gain no role, read nothing they could not read before, and the new key is the founder's.

Not built: the second passkey and recovery person at setup, the recovery act and its 7-day wait and cancel, the WebAuthn assertion check, session keys and their revocation, the step-up setting and its check, and step-up for identity acts.

Identity acts always need step-up (Torian, 21:10Z): adding a passkey, changing the recovery person, and starting or cancelling a recovery are admitted only with a fresh passkey assertion with user verification, whatever the step-up settings say.

#### Model check: `models/keys/KeyRecovery.tla`

A founder holds keys, may lose them, and may enrol more. A recovery person may start a recovery (honest or hostile). The founder may cancel while they hold a key. Rules: `NoLockout` (losing every key never leaves the box with no one able to act), `NoTakeoverBehindFounder` (a hostile recovery always leaves the founder the full wait to cancel), `EveryKeySigned` (every key came from a signed act or a completed recovery).

| Config | What it allows | Result |
|---|---|---|
| `Design.cfg` | two passkeys, a recovery person, wait 2 ticks, signed enrolment | no error, 852 distinct states |
| `OneKey.cfg` | one passkey, no recovery person (today) | `NoLockout` violated in one step: the founder loses the only key |
| `NoWait.cfg` | recovery completes at once | `NoTakeoverBehindFounder` violated: a hostile recovery is started and completes while the founder still holds both keys |
| `OpenEnrol.cfg` | a key enrolled without a signed act | `EveryKeySigned` violated in one step |

`models/keys/SessionKey.tla` checks rule 6. A passkey approves a session key at sign-in. The holding may end or a recovery complete. An act signed with the session key is admitted while the key is live and unexpired. Rule `NoActAfterRevoke`: no session-key act is admitted after the holding ends or a recovery completes.

| Config | What it allows | Result |
|---|---|---|
| `Revoke.cfg` | ending the holding and recovery revoke the session key in the same act | no error, 104 distinct states |
| `Stale.cfg` | the door checks only the session key's own expiry | `NoActAfterRevoke` violated in 3 steps: sign in, the holding ends, an act signed with the still-live session key is admitted |

```mermaid
stateDiagram-v2
  [*] --> none
  none --> waiting: recovery person signs a recovery act
  waiting --> cancelled: founder cancels (any key still held)
  cancelled --> waiting: recovery person signs again
  waiting --> done: 7 days pass uncancelled; new key enrolled, lost keys revoked
  done --> [*]
```

The runtime view of a lost phone is part 7.3.

### 5.6 Permission configurations and signing keys as node kinds

Two kinds carry this view's rules on the graph. Their build contracts are [the permission contract](kinds/permission.json) and [the signing-key contract](kinds/signing-key.json) (D11, EE-348).

**Permission configuration.** One record per role holds the role's write reach, decision rights and tools. It is drafted, then a person activates it. While it is active, a write never widens it. To get more reach, IT asks to widen. The record moves to widening and files a security-loosening decision. A person allows or denies, and both answers return the record to active. A new version supersedes it. The delegation is the ceiling, so activating or allowing a record wider than the delegation is refused.

**Signing key.** One public key a person or a digital worker signs acts with. It is proposed, then a person activates it by signing with an active key they hold. The business's first person key is the exception: the delegation's root person activates it with the key itself. A key is revoked by a person or expires when business time passes its expiry. The last active person key is never revoked or expired. Expired and revoked keys never reopen.

| Model and config | Result |
|---|---|
| [`Permission.tla`](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/permission/Permission.tla) `Permission.cfg` (only a person widens) | holds, 15 distinct states: `WithinCeiling`, `OnlyWhatWasGranted` |
| `AgentWidens.cfg` (IT widens an active record by a plain write) | `OnlyWhatWasGranted` breaks in 3 steps: activate, IT widens, the reach is more than was granted |
| [`SigningKey.tla`](models/identity/SigningKey.tla) `SigningKey.cfg` | holds: `BootstrapOnlyByRoot`, `ActivatedByAPerson`, `NeverReopens`, `ActsSignedByHolder` |
| `NoKeepLast.cfg` (the last person key may be revoked) | `NeverReopens` breaks |
| `NoLock.cfg` (two revokes read the keys without the identity lock) | `NeverReopens` breaks |
| `NoRootGuard.cfg` (any person activates the first key) | `BootstrapOnlyByRoot` breaks |

The runtime view of a widening is part 7.4.

The design gives every event of both kinds that is not code's to a person. The code opens five of them to anyone, so an agent's write is held for a person: `draft`, `tighten`, `ask-to-widen` and `supersede` of a permission configuration, and `propose` of a signing key.

Not built (owner F-master): a person as the only sender of a permission configuration's `draft`, `tighten`, `ask-to-widen` and `supersede`, and of a signing key's `propose`.

### 5.7 What may leave the box: outside services are audiences

Decided by Torian, 2026-12-15 20:57Z, EE-342. No new sensitivity classes: the ladder already built in `packages/naive/src/engine/visibility.ts` is used. A field is public, variant, partner, internal or confidential. A confidential record carries a level C1 to C4 and an access list. An audience has a clearance (public, partner or internal) in `packages/naive/src/functions/audiences.json`.

An outside service is any party outside the box that receives box data: a model provider behind the model port ([D3](../D3-models-and-ai/README.md)), the model behind a harness a person reads through ([D6](../D6-our-harness/README.md), [D7](../D7-what-ships-per-harness/README.md)), an outside MCP tool reached with `McpClient` ([D6](../D6-our-harness/README.md)), an outside design tool ([D8](../D8-outside-design-tools/README.md)), and a public pull request to Naive that carries a business's evidence. Each is an audience with a clearance that a person sets at level 0, and data sent to it cannot be recalled.

| What the field or record is | It reaches an outside service when |
|---|---|
| public, variant, partner, internal | the service's clearance covers it (`visibleTo`) and the role whose step or session sends it is cleared for it |
| C1 restricted | as internal, through a role cleared for the record (C1 is by role) |
| C2 confidential, C3 secret | the service's id is on the record's access list; otherwise it is answered as "no such record" (`mayKnow`) |
| C4 founder-only | never: C4 is never an agent, and a service is never a person |

A public pull request is the public audience: evidence in it is cut to public fields by code before it leaves.

**Every read path is filtered like the buttons (R9).** The door filters every read by the reader's clearance: a snapshot, an SSE stream, an MCP tool reply, a trace, an export. A reader is the person and every service the read passes through, so a read through a harness is filtered by the lower of the person's clearance and the harness's. The interface hiding a field is never the protection.

Built: `visibleTo`, `mayKnow` and `confidentialityOf` in `visibility.ts`, and `check-audience.ts`. Not built: outside services as audiences with a clearance set by a person, the model port and `McpClient` refusing what a service is not cleared for, and read-path filtering at the door for snapshots, streams, tool replies and traces.

### 5.8 Supply chain and secrets (EE-346)

A dependency audit runs on every change to a lockfile, and a secrets scan on every pull request; the OWASP Top 10 is the checklist the verifier's security axis reads ([D11](../D11-build-readiness/README.md)). Not built (owner F-master).

### 5.9 Messages between boxes (EE-389)

Two organizations are two boxes, and only messages travel between them (EE-389). This part answers request R1, which the context view filed here.

1. A box sends a message only by an act on its own line, signed by a person who holds a role that may send it (node: the sending record's route in the sending box, state written).
2. The receiving door admits a message only from a box it has a relationship with, read from the receiving box's own records at the moment of admission, as reach is read (check 4). A sender with no relationship is refused and nothing is appended.
3. The receiving door admits each message once, keyed by the sending box and the sending act's id. Delivery may repeat; admission does not (check 1, widened to a pair).
4. A message enters only as an observation that cites the sending act, with origin grade `stated`. It never enters as an act, so another organization never decides anything in this box (part 5.2.1).
5. The receiving door checks the sending box's signature as it checks a person's: a message whose signature does not verify against the sending box's published key is refused.

The model [box-messages](models/box-messages/README.md) holds with all four guards (40 distinct states). Leaving one out breaks one rule: an unrelated sender is admitted (`OnlyRelatedSenders`, 2 steps), a repeated delivery counts twice (`AdmittedOnce`, 3 steps), or a message decides (`NeverDecides`, 2 steps). The runtime view is part 7.5.

Not built: messages between boxes, the relationship check for a sending box, and idempotence per sending box and act (owner F-master).

## 6. Relationships

| Relationship | From | To |
|---|---|---|
| part-of | this view | [the master design](../README.md), metamodel viewpoint |
| derive | this view's threat model | the door and the zones drawn in the context view |
| uses | this view | `B14:role`, `B6:decision`, `D4:worker`, `B15:workflow-run`, `C5:connection`, `D13:box`, `B1:element`, `B8:request` ([`interface.json`](interface.json)) |
| refine | [the operators view](../B14-operators/README.md) | roles, holdings and the actors that hold them (part 5.1) |
| allocation | the door's checks | the Naive platform; the policy they read: the box |
| satisfy | the three entry classes | EE-387 |
| satisfy | messages between boxes | EE-389, request R1 filed here by the context view |
| verify | [Messages-design.cfg](models/box-messages/Messages-design.cfg), [revoke.cfg](models/authority/revoke.cfg), [Design.cfg](models/keys/Design.cfg) | the message rules, a worker's reach, key recovery |

## 7. Runtime view

Five scenarios, each with its trigger, its nodes and states, its failure path and its end state.

### 7.1 A founder imports a business folder

1. The founder uploads a business folder ([B18](../B18-the-business-folder/README.md)) through a client (node: the box, state provisioning or active).
2. The client shows the folder's manifest: every record with its hash.
3. The founder signs the manifest as one act at the door (node: the import request's route, state open).
4. The door admits the act, then admits each record as an observation that cites the act, with origin grade `stated` (each record's route: written).
5. A record whose type is derived is skipped and listed in the import report.

```mermaid
sequenceDiagram
  participant F as Founder (outside)
  participant C as Client (outside)
  participant D as Door (Naive platform)
  participant T as Box timeline
  F->>C: upload the business folder
  C->>F: the manifest, one hash per record
  F->>D: signed act: import this manifest
  D->>T: admit the import act
  loop each record in the manifest
    alt hash matches and the type is not derived
      D->>T: admit an observation citing the act
    else hash differs or the type is derived
      D-->>C: listed in the import report, not admitted
    end
  end
```

Authority: one person's signature covers the whole folder; no record decides anything on entry.
Failure path: a record whose bytes do not match the signed manifest is refused, so nothing the founder did not sign enters the box.
End state: the timeline holds one import act and one observation per record, each citing the act.

### 7.2 A founder suspends a worker that is mid-task (the bug path)

Trigger: Maya Chen sees a research worker drafting the wrong thing and suspends it. Actors: Maya (person, outside), the worker (digital worker, running in a sandbox outside the box), the door (Naive platform), the token vault and the model provider (outside).

1. Maya signs a suspend act. The door admits it. Node: worker, active to suspended. Built.
2. The worker, still running, submits a write. The door checks reach: status suspended, so it is refused. Node: worker stays suspended. Route: refused. Built.
3. Failure path (today): the worker's sandbox credential is still open, so it keeps calling the model provider and approved hosts, spending the business's money and possibly carrying data out, until someone runs the sync.
4. With the proposed rule: step 1's act also revokes the outside credential. The call in step 3 is refused at the provider edge. End state: no write and no outside call after suspend.

```mermaid
sequenceDiagram
  box Outside
    participant M as Maya (person)
    participant W as Worker (sandbox)
    participant P as Model provider
  end
  box Naive platform
    participant D as Door
    participant V as Credential service
  end
  M->>D: signed act: suspend worker
  Note over D: worker: active to suspended (built)
  W->>D: write route
  D-->>W: refused: reach gone (built)
  alt today (sync.cfg)
    W->>P: model call with open credential
    Note over W,P: allowed until a manual sync: bug
  else proposed (revoke.cfg)
    D->>V: revoke worker credential, same act
    W->>P: model call
    P-->>W: refused: credential revoked
  end
```

Its binding gaps are listed in [D1](../D1-the-levels-in-effect/README.md).

### 7.3 A founder loses their phone (and the NoWait bug path)

Trigger: Maya Chen's phone, which held one of her two passkeys, is stolen. Then her laptop dies. Actors: Maya (person, outside), Sam Ortiz, her named recovery person (person, outside), the door (Naive platform), the box's timeline.

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Maya, laptop | her keys | signed act: revoke the phone's key (signed with the laptop key) | `key/phone`: active to revoked |
| 2 | Laptop dies; Maya holds no key | nothing | nothing | person-only acts wait (B15 8.4 rule 5 deadlines run) |
| 3 | Sam, his device | the recovery request Maya sends him out of band | signed recovery act naming Maya's new passkey | `recovery/maya`: none to waiting; door tells Maya on every channel |
| 4 | Door, after 7 days | the recovery node, no cancel on the timeline | enrol the new key, revoke the old ones, same act | `recovery/maya`: waiting to done; `key/new`: active |
| 5 | Maya, new phone | her new key | signed acts again; held drafts resume | person steps answered |

Failure path (TLC `NoWait.cfg`, 2 steps): Sam's key is taken, a hostile recovery is signed and completes at once, while Maya still holds both keys. The design refuses it with the wait: at step 3 Maya, still holding a key, gets the notice and cancels (`recovery/maya`: waiting to cancelled), and nothing is enrolled. End state: either the founder holds a working key again, or a hostile recovery was cancelled and the founder's keys are unchanged.

```mermaid
sequenceDiagram
  box Outside
    participant M as Maya (founder)
    participant S as Sam (recovery person)
  end
  box Naive platform
    participant D as Door
  end
  S->>D: signed act: recover Maya, new key K
  Note over D: recovery/maya: none to waiting (7 days)
  D-->>M: notice on every channel and key
  alt Maya still holds a key (hostile recovery)
    M->>D: signed act: cancel
    Note over D: recovery/maya: waiting to cancelled; nothing enrolled
  else 7 days pass uncancelled
    D->>D: enrol K, revoke lost keys (one act)
    Note over D: recovery/maya: done; key K active
  end
  Note over M,D: not built: recovery act, wait and cancel
```

### 7.4 IT asks for more reach for a role (and the AgentWidens bug path)

Trigger: the IT agent finds that the bookkeeping role needs to write one more route. Actors: the IT agent (digital worker), the door, the founder (person, outside).

1. The IT agent writes the permission configuration with the wider reach. The door refuses the write, because an active record never widens, and names the way on. Node: permission, active.
2. The IT agent asks to widen. The door files a security-loosening decision. Node: permission, active to widening. The record keeps its own reach.
3. The founder allows with a signed act. The door checks the ceiling and admits the wider reach. Node: permission, widening to active. Decision: decided.
4. Failure path (`AgentWidens.cfg`): if step 1 were admitted as a plain write, the role would reach more than any person granted.

```mermaid
sequenceDiagram
  box Hosted
    participant D as Door
    participant N as Permission node
  end
  box Outside
    participant I as IT agent (worker)
    participant F as Founder (person)
  end
  I->>D: write wider reach
  D-->>I: refused: an active record never widens; ask
  I->>D: ask to widen
  Note over N: active to widening; security-loosening decision filed
  F->>D: allow (signed act)
  Note over N: within ceiling: widening to active
  alt AgentWidens.cfg
    I->>D: write wider reach
    Note over N: admitted with no person: OnlyWhatWasGranted breaks
  end
```

End state: the role reaches what a person granted, and no more.

### 7.5 A subsidiary's monthly close reaches its parent (two doors)

Trigger: the subsidiary's finance lead closes the month. Actors: the finance lead (person, outside), the subsidiary's door and the parent's door (Naive platform), the parent's timeline. The two boxes have a relationship record in the parent's box.

1. The finance lead signs an act in the subsidiary's box that sends the close to the parent (node: the close record's route in the subsidiary's box, state written).
2. The parent's door checks the sending box's signature and reads its relationship records: the subsidiary is known (node: the message's route in the parent's box, state open).
3. The parent's door checks it has not admitted this sending act before, then admits one observation citing it, with origin grade `stated` (route: written).
4. The transport delivers the same message again. The parent's door finds the pair already admitted and returns the first answer; nothing is appended.

```mermaid
sequenceDiagram
  box Outside
    participant F as Finance lead (subsidiary)
  end
  box Naive platform
    participant S as Subsidiary's door
    participant D as Parent's door
  end
  participant T as Parent's timeline
  F->>S: signed act: send the monthly close
  S->>D: message (sending box, act id, signature)
  alt no relationship with the sender, or the signature fails
    D-->>S: refused, nothing appended
  else already admitted (same box and act id)
    D-->>S: the first answer, nothing appended
  else known sender, first delivery
    D->>T: observation citing the sending act (stated)
  end
  Note over D,T: not built: the message entry and its checks
```

Authority: only the subsidiary's people decide the close; the parent's people decide what to do with it.
Failure path: [Messages-readmit.cfg](models/box-messages/Messages-readmit.cfg) drops the once-per-act guard, and TLC breaks `AdmittedOnce` in 3 steps: one close is delivered twice and counts twice in the parent's books.
The other two guards fail the same way: [Messages-unknown.cfg](models/box-messages/Messages-unknown.cfg) admits a stranger's message at step 2 (`OnlyRelatedSenders`, 2 steps), and [Messages-decide.cfg](models/box-messages/Messages-decide.cfg) admits it at step 3 as an act, so the subsidiary decides in the parent's box (`NeverDecides`, 2 steps).
End state: the parent holds the close once, as an observation that cites the subsidiary's act, and decided nothing on entry.

## 8. Models

| Model | What it checks | Bug path |
|---|---|---|
| [box-messages](models/box-messages/README.md) | Messages between boxes: only related senders, once per sending act, never a decision (part 5.9). | `Messages-unknown.cfg`, `Messages-readmit.cfg`, `Messages-decide.cfg` |
| [WorkerReach.tla](models/authority/WorkerReach.tla) | A worker's reach inside and outside ends together (part 8.1). | `sync.cfg`: an outside call after suspend |
| [KeyRecovery.tla](models/keys/KeyRecovery.tla) | No lockout, no takeover behind the founder, every key signed (part 5.5). | `OneKey.cfg`, `NoWait.cfg`, `OpenEnrol.cfg` |
| [SessionKey.tla](models/keys/SessionKey.tla) | No session-key act after the holding ends or a recovery completes (part 5.5). | `Stale.cfg` |
| [Permission.tla](../C5-channels-activities-conversations-identity-and-con/models/plugin-setup/permission/Permission.tla) | Only a person widens a role's reach, never past the delegation (part 5.6). | `AgentWidens.cfg` |
| [SigningKey.tla](models/identity/SigningKey.tla) | Keys are activated by a person, never reopen, and the first is the root's (part 5.6). | `NoKeepLast.cfg`, `NoLock.cfg`, `NoRootGuard.cfg` |

### 8.1 A worker's reach, inside and outside

`models/authority/WorkerReach.tla`. A worker is proposed, activated by a person, may be suspended, resumed or ended, and expires. Inside, the door admits its writes only while active and unexpired. Outside, its sandbox credential lets it call models and approved hosts.

- `revoke.cfg` (suspend, end and expiry close the outside credential at once): no error, 16 distinct states. Both rules hold: no write without reach, no outside call without reach.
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
| EE-412 | Contact details never enter a box; a record schema has no contact field and a schema that points at a party is closed. | built: the contact-details check. Not built (owner F-master): the door refusing one at write |
| EE-411 | Role and actor: a mechanism names a role; an actor holds it; ownership by module. | needs judgment |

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
| 10 | answered | [part 5.2](#52-what-the-door-checks) check 4: one serialized inbox per business; two recovery acts meet one recovery node, and a done recovery has no start move ([part 5.5](#55-keys-enrolment-verification-and-recovery)) |
| 11 | answered | [part 8.1](#81-a-workers-reach-inside-and-outside): suspend and end revoke the worker's outside credential in the same act (`revoke.cfg`); a cancelled recovery enrols nothing ([part 5.5](#55-keys-enrolment-verification-and-recovery)) |
| 12 | answered | [part 5.1](#51-who-may-act) and [part 5.2](#52-what-the-door-checks) checks 5 and 6; acts are signed with a person's session key, a step-up a person sets demands a fresh passkey for the decisions it names, and Naive staff can never recover a box ([part 5.5](#55-keys-enrolment-verification-and-recovery)) |

## 13. Open work

- Messages between boxes (part 5.9): the message entry, the relationship check for a sending box, and idempotence per sending box and act. Not built; owner F-master.
- Untrusted text: no step marks which of its inputs are untrusted, there are no prompt-injection test cases, and no rule verifies webhook signatures at the connection port (gap row 7). Not built; owner F-master.
- A mechanism slot that names a role, and holdings for Naive's own builders (EE-411). Not built; owner F-master.
- Outside credentials revoked in the same act as a worker's suspend (part 8.1). Not built; owner F-master.
- STRIDE, WebAuthn, DPoP and NIST INCITS 359 are not in the standards catalog yet.

## Folded out of this view
- Torian's card 2026-12-17 09:17Z (EE-387): three entry classes, act, draft and observation; added as section 3.1.
- Torian's yes 2026-12-15 13:45Z (pstack review choice 3): suspending and ending reach the door as acts, and the reach check reads the box's own records inside the serialized inbox.
- EE-342 (2026-12-15): the two information disclosure gap rows (model call, harness adapter) are designed by section 9. Key loss and enrolment rows added with section 8.
- pstack review 2026-12-15: idempotence is now the first door check; "Points for Torian" (confirmed 05:49Z) and "Binding needed" (now in D1's gap table) were dropped. A harness disclosure row was added as a gap.

New view. Nothing folded. Gathered, not changed: signing rule (A3), origin grades and pointer-then-fetch (C5), token vault and connections (C5), contact details (C5), harness never signs (D7), relayed approval (D3), no workspace sandbox (12-05), suspend does not revoke tokens (12-07 Worker.tla finding).
