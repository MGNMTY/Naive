# B12 Authority and threat model

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition; parts implemented (signed identity and keys, worker reach and expiry, the gate) |
| Verification method | analysis (models/authority); inspection of existing code at naive main 752ca46 for the built parts |
| Evidence | ../models/authority/WorkerReach.tla (revoke.cfg, sync.cfg); `packages/naive/src/engine/agents/reach.ts`; `packages/naive/src/router/orchestration/keys.ts`; 12-07 Worker.tla finding (hosted-worker) |
| Encoded as schema | no |
| Implemented | partly |
| Sources | new view (A0 driver gap: security beyond integrity), approved 05:05Z; gathers A1, A3, A4, C5, D3, D4, D6, D7 and decisions of 12-05, 12-07, 12-14 |
| Driver served | A0: integrity and accountability; confidentiality (security, ISO/IEC 25010) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

## 1. The point

Everything inside the box changes only by an act admitted at one door, and the door decides, by code, whether the actor may make that act now. Nothing a harness, a model or a connector says counts as a person's act. Credentials and contact details never enter the box. This view states who may act, what the door checks, and the threats to that, element by element (STRIDE).

## 2. Who may act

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

## 3. What the door checks

Every write, in this order. Each check is code; none is a prompt.

1. **Idempotence.** An act id already on the timeline is not appended again, and the caller gets the first answer. It runs first, so a replay of an act admitted before a suspension is recognized as a duplicate, not refused by the reach check (D4 model, decided 03:21Z).
2. **Identity.** A person's act carries a signature from an active key of that person (keys: activate and revoke are a person's acts signed with an active key; built, `keys.ts`). A worker's write carries its worker id.
3. **Origin grade.** Content is original (Naive fetched the bytes), relayed (a harness passed it on: a claim, never a fact) or stated (a person signed it). Only original or stated content can become a fact (C5, decided).
4. **Reach.** The actor's role, and for a worker its status (active) and expiry, cover the route. A worker whose reach is gone has every write refused (built, `reach.ts`). The door reads reach from the box's own records (the person's pointer, their role holdings, the worker's status), inside its serialized inbox. Suspending or ending a person's role holding or a worker reaches the door as an act and takes effect when the door admits it. The Naive platform's live account status is only a cache for buttons, like the permission cache, and the door never reads it. Reading it would let an act checked before a suspension be appended after it (the `split` bug path of the roles door model, 3 steps).
5. **Decision rights.** Person-only acts (decide, commit, value, relationship, anything under the business's name) are held for a person when an agent proposes them, never admitted (B1 step table; B6).
6. **The gate.** A draft is held until a person or a rule accepts it (built).
7. **The statechart.** The move must exist in the node kind's table; a move the table lacks is refused for a person too.

The API gate and worker tokens are the universal protection; a sandbox is optional per-worker hardening, never required (decided 12-05: no workspace-wide sandbox).

## 4. What never enters the box

- **Credentials:** tokens live in the token vault, a Naive platform service (Nango behind one connection port; decided 12-14). The box holds only connection records (provider, scopes, status) and a pointer.
- **Contact details:** channels live only in the founder's own tools; the box keeps an HMAC of a normalized handle, so it can recognize an address but never produce one (C5; decided 12-14 03:31Z). The HMAC secret is a Naive platform key service.
- **Secrets in records, logs or prompts:** referred to by variable name only; `Redacted` in the binding (D5).
- **Confidential internals:** the research engine and the agent and training pipeline stay out of public docs and the package.

## 5. Threat model (STRIDE per element of the A-0 boundary)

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
| Timeline | Information disclosure: export leaks contact details or secrets | none are stored (section 4); the published subset passes the publication policy | designed; policy built |
| Token vault | Information disclosure: tokens reach a box, a log or a model | vault is a Naive platform service; calls go through its proxy so the token never leaves it (C5) | designed |
| Token vault | Elevation: a revoked connection keeps working | revoke is written box-first, then the vault connection is deleted, and a sweep removes strays (C5) | designed |
| Harness adapter | Spoofing or tampering: relayed content poses as the original | pointer, then fetch: the harness passes an id, Naive fetches the bytes; unfetched stays relayed and never becomes a fact | designed (C5 model) |
| Harness adapter | Elevation: harness tools wider than the person's role | tools generated from the statechart and the caller's role; the door re-checks every call, so a stale tool is refused (D3) | designed |
| Model call | Tampering via prompt injection: text in a fetched email, page or record tells the model to act | the model only answers or drafts inside one step; its output is schema-checked; it never picks the next step or writes outside the program; a draft that would act is held for a person | designed (D3); gap: no step marks which inputs are untrusted text or tests injection cases (confirmed by Torian 05:49Z) |
| Model call | Information disclosure: a prompt carries data the model provider should not see | gap: no rule yet on what record classes may go to which provider (confirmed by Torian 05:49Z) |  gap |
| Harness adapter | Information disclosure: box data a person reads through a harness reaches that harness's model provider | gap: the provider data rule covers the model port only, not harness relays | gap |
| Connector | Spoofing: a webhook or sync claims to be the provider | gap: no stated rule for verifying webhook signatures at the connection port (confirmed by Torian 05:49Z) | gap |
| Digital worker outside | Elevation: a suspended, ended or expired worker keeps calling models and approved hosts with its sandbox credential | revoke the outside credential in the same act as suspend or end, and give it the worker's expiry (model below) | gap: today suspend does not revoke tokens and sandbox sync is manual (12-07 finding) |

## 6. Model check: a worker's reach, inside and outside

`../models/authority/WorkerReach.tla`. A worker is proposed, activated by a person, may be suspended, resumed or ended, and expires. Inside, the door admits its writes only while active and unexpired. Outside, its sandbox credential lets it call models and approved hosts.

- `revoke.cfg` (suspend, end and expiry close the outside credential at once): no error, 16 distinct states. Both rules hold: no write without reach, no outside call without reach.
- `sync.cfg` (the credential closes only on a later manual sync, as today): `NoOutsideReachWithoutReach` violated. Bug path: activate, suspend, the worker calls a model with its still-open credential.

Rule (confirmed by Torian 05:49Z): a worker's outside credential is issued with the worker's expiry and revoked in the same act as suspend or end; the manual sync stays only as a sweep for strays.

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

## 7. Runtime view: a founder suspends a worker that is mid-task (the bug path)

Trigger: Maya Chen sees a research worker drafting the wrong thing and suspends it. Actors: Maya (person, outside), the worker (digital worker, running in a sandbox outside the box), the door (Naive platform), the token vault and the model provider (outside).

1. Maya signs a suspend act; the door admits it. Node: worker, active to suspended. Built.
2. The worker, still running, submits a write. The door checks reach: status suspended, so it is refused. Node: worker stays suspended; route: refused. Built.
3. Failure path (today): the worker's sandbox credential is still open, so it keeps calling the model provider and approved hosts, spending the business's money and possibly carrying data out, until someone runs the sync.
4. With the proposed rule: step 1's act also revokes the outside credential; the call in step 3 is refused at the provider edge. End state: no write and no outside call after suspend.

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

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 3): suspending and ending reach the door as acts, and the reach check reads the box's own records inside the serialized inbox.
- pstack review 2026-12-15: idempotence is now the first door check; "Points for Torian" (confirmed 05:49Z) and "Binding needed" (now in D1's gap table) were dropped; a harness disclosure row was added as a gap.

New view; nothing folded. Gathered, not changed: signing rule (A3), origin grades and pointer-then-fetch (C5), token vault and connections (C5), contact details (C5), harness never signs (D7), relayed approval (D3), no workspace sandbox (12-05), suspend does not revoke tokens (12-07 Worker.tla finding).
