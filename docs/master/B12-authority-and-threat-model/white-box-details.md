# B12 Authority and threat model: white-box details

Up: [B12 Authority and threat model](README.md)

This companion document holds the full white-box tables and detailed rules for sections 5.1 through 5.9 of [B12 Authority and threat model](README.md). Status notes on built versus open items remain in the main view README.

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
An import is one act: a person signs a manifest of the folder, and each record in it enters as an observation with origin grade `stated` that cites that act.
Derived records never enter, because they are computed (the derivation aspect: never stored twice).
Acts and drafts are built (checks 2 and 6).

The runtime view of an import is part 7.1.

### 5.3 What never enters the box

- **Credentials:** tokens live in the token vault, a Naive platform service (Nango behind one connection port. Decided 12-14). The box holds only connection records (provider, scopes, status) and a pointer.
- **Contact details:** channels live only in the founder's own tools. The box keeps an HMAC of a normalized handle, so it can recognize an address but never produce one (C5. Decided 12-14 03:31Z). The HMAC secret is a Naive platform key service.
- **Secrets in records, logs or prompts:** referred to by variable name only; a redacted secret wrapper in the binding (D5).
- **Confidential internals:** the research engine and the agent and training pipeline stay out of public docs and the package.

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

Identity acts always need step-up (Torian, 21:10Z): adding a passkey, changing the recovery person, and starting or cancelling a recovery are admitted only with a fresh passkey assertion with user verification, whatever the step-up settings say.

#### Model check: [KeyRecovery.tla](models/keys/KeyRecovery.tla)

A founder holds keys, may lose them, and may enrol more. A recovery person may start a recovery (honest or hostile). The founder may cancel while they hold a key. Rules: `NoLockout` (losing every key never leaves the box with no one able to act), `NoTakeoverBehindFounder` (a hostile recovery always leaves the founder the full wait to cancel), `EveryKeySigned` (every key came from a signed act or a completed recovery).

| Config | What it allows | Result |
|---|---|---|
| `Design.cfg` | two passkeys, a recovery person, wait 2 ticks, signed enrolment | no error, 852 distinct states |
| `OneKey.cfg` | one passkey, no recovery person (today) | `NoLockout` violated in one step: the founder loses the only key |
| `NoWait.cfg` | recovery completes at once | `NoTakeoverBehindFounder` violated: a hostile recovery is started and completes while the founder still holds both keys |
| `OpenEnrol.cfg` | a key enrolled without a signed act | `EveryKeySigned` violated in one step |

[SessionKey.tla](models/keys/SessionKey.tla) checks rule 6. A passkey approves a session key at sign-in. The holding may end or a recovery complete. An act signed with the session key is admitted while the key is live and unexpired. Rule `NoActAfterRevoke`: no session-key act is admitted after the holding ends or a recovery completes.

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

#### A person's passkeys across their boxes

Added 2026-12-23 and not verified by the owner. It says how rules 2 to 4 hold for one person who is in several boxes on [the hosted Naive platform](../D13-hosted-platform/README.md), where the accounts and every box each keep the person's passkeys.

1. **The first passkey** is added at sign-up and founds the person's space. Every later box is founded with it and with each one added since.
2. **A change is a statement a passkey answers.** The statement says that one passkey is added or removed, by its public half, and since when. The accounts keep the answers in order, as a journal, and the person's command line takes the journal to every box they are in.
3. **A box checks each change itself.** An added passkey counts there only when a passkey the box already has answered for it. What the Worker in front says of it proves nothing.
4. **A new passkey waits.** It counts only after an earlier one said yes to it and whoever sits at the command line said that it is theirs. The first one waits for the command line in the same way.
5. **A box that was away** is told everything it missed, in order. A device that a newer passkey let in brings the passkeys back to one the box knows, in the act that opens the box.
6. **A removed passkey ends what it let in:** its sessions and assistants at the accounts at once, and its devices' keys in each box when the box is told. A device's key acts only while the passkey behind it counts.
7. **The last one stays,** at the accounts and in every box. An account has five at most.

Setup does not hold a person to a second passkey, where rule 1 above says that it enrols two: it offers one, says why, and lets the person skip. That is a choice for the owner. The recovery person and the 7-day wait are not built, so a person who loses their only passkey loses the account, and the page says so.

What these rules do not stop: whoever holds a stolen passkey can remove the others, and can let a passkey of their own into one box without the accounts hearing of it. When the stolen one is removed, the command line finds that passkey in the box and says so. Taking it out is not built. A wait before a removal counts, with a notice by mail, is not built either: mail holds a sign-in code only, for now.

```mermaid
stateDiagram-v2
  [*] --> waits: made on the page
  waits --> gone: the person says no at the command line, or the page ends
  waits --> counts: an earlier passkey said yes, and so did the person
  counts --> removed: another passkey said so, and one is left
  removed --> [*]
  gone --> [*]
  note right of counts: each box takes it when it is told, by a passkey it has
```

[PersonPasskeys.tla](models/person-passkeys/PersonPasskeys.tla) checks it for three passkeys, somebody else's passkey, two boxes that are founded and told at any moment, and three changes.

| Config | What it leaves out | Result |
|---|---|---|
| `design.cfg` | nothing | no error, 955,188 distinct states |
| `believesfront.cfg` | a box takes an added passkey on the front's word | `OnlyTheirs` violated in 3 states |
| `noquestion.cfg` | nobody is asked at the command line | `OnlyTheirs` violated in 3 states |
| `nolook.cfg` | a removal is written without looking again | `OneIsLeft` violated in 7 states: two passkeys remove each other |
| `newestonly.cfg` | a box is told the newest change alone | `NeverStuck` violated in 6 states: it knows neither passkey of that change |
| `keylives.cfg` | a device's key counts by itself | `RemovedIsOver` violated in 9 states |
| `stolen.cfg` | nothing, and somebody holds the first passkey | `OnlyTheirs` violated in 3 states: the gap named above |

| Aspect | How |
|---|---|
| Purpose | A person comes back in after one device is lost, and nobody else does. |
| Function | Add, list and remove, from the command line, with a page for the touch. Binding: [passkeys.ts](../../../packages/hosted/src/accounts/passkeys.ts). |
| Behavior | The states above; in a box, the `signing-key` kind's own table. |
| Structure | The accounts' journal, the passkey list of the platform's object, and one `signing-key` record in each box. |
| Derivation | Which passkeys count follows from the journal, at the accounts and in each box alike. |
| Effects | One act for each box and change. The same act again changes nothing. |
| Authority | Only a touch of a passkey the box has. Binding: [judge.ts](../../../packages/naive/src/interfaces/hosted/judge.ts). |
| Observation | Each change is a signed act on the box's timeline, with the passkey's answer in the record. |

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

### 5.7 What may leave the box: outside services are audiences

Decided by Torian, 2026-12-15 20:57Z, EE-342. No new sensitivity classes: the ladder already built in the visibility module is used. A field is public, variant, partner, internal or confidential. A confidential record carries a level C1 to C4 and an access list. An audience has a clearance (public, partner or internal) in the audiences registry.

An outside service is any party outside the box that receives box data: a model provider behind the model port ([D3](../D3-models-and-ai/README.md)), the model behind a harness a person reads through ([D6](../D6-our-harness/README.md), [D7](../D7-what-ships-per-harness/README.md)), an outside MCP tool reached with the connector client port ([D6](../D6-our-harness/README.md)), an outside design tool ([D8](../D8-outside-design-tools/README.md)), and a public pull request to Naive that carries a business's evidence. Each is an audience with a clearance that a person sets at level 0, and data sent to it cannot be recalled.

| What the field or record is | It reaches an outside service when |
|---|---|
| public, variant, partner, internal | the service's clearance covers it (`visibleTo`) and the role whose step or session sends it is cleared for it |
| C1 restricted | as internal, through a role cleared for the record (C1 is by role) |
| C2 confidential, C3 secret | the service's id is on the record's access list; otherwise it is answered as "no such record" (`mayKnow`) |
| C4 founder-only | never: C4 is never an agent, and a service is never a person |

A public pull request is the public audience: evidence in it is cut to public fields by code before it leaves.

**Every read path is filtered like the buttons (R9).** The door filters every read by the reader's clearance: a snapshot, an SSE stream, an MCP tool reply, a trace, an export. A reader is the person and every service the read passes through, so a read through a harness is filtered by the lower of the person's clearance and the harness's. The interface hiding a field is never the protection.

### 5.8 Supply chain and secrets (EE-346)

### 5.9 Messages between boxes (EE-389)

Two organizations are two boxes, and only messages travel between them (EE-389). This part answers request R1, which the context view filed here.

1. A box sends a message only by an act on its own line, signed by a person who holds a role that may send it (node: the sending record's route in the sending box, state written).
2. The receiving door admits a message only from a box it has a relationship with, read from the receiving box's own records at the moment of admission, as reach is read (check 4). A sender with no relationship is refused and nothing is appended.
3. The receiving door admits each message once, keyed by the sending box and the sending act's id. Delivery may repeat; admission does not (check 1, widened to a pair).
4. A message enters only as an observation that cites the sending act, with origin grade `stated`. It never enters as an act, so another organization never decides anything in this box (part 5.2.1).
5. The receiving door checks the sending box's signature as it checks a person's: a message whose signature does not verify against the sending box's published key is refused.

The model [box-messages](models/box-messages/README.md) holds with all four guards (40 distinct states). Leaving one out breaks one rule: an unrelated sender is admitted (`OnlyRelatedSenders`, 2 steps), a repeated delivery counts twice (`AdmittedOnce`, 3 steps), or a message decides (`NeverDecides`, 2 steps). The runtime view is part 7.5.




---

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
