# D10 The web app

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding to the Effect platform and the browser/Next.js web environment |
| Layer (MOF) | Binding (realizes M2 and M1 on the browser/Next.js web environment and the Effect platform) |
| Platform (MDA, relative) | Specific to the browser/Next.js web environment ([Next.js App Router](ref:nextjs-app-router) with shadcn, browser WebAuthn, AG-UI) and the Effect platform (effect@4.2.1: `reactivity` `Atom`, `AgUiServer`, `HttpApi`, `Sse`, `crypto`) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis (live view TLA+ model) |
| Evidence | models/webapp ([LiveView.tla](models/webapp/LiveView.tla), cursor.cfg passes, head.cfg fails) |
| Encoded as schema | no |
| Implemented | no |
| Sources | new 2026-12-15 (A0 found the web app as a whole unserved); D6 part 6 (object-first, decided 12-14 04:32Z to 04:35Z); D5 (Next.js and shadcn with Atom, 03:30Z) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

**Serves:** A0 drivers "signed acts through one door" and who decides (EE-542), and interaction capability. **Binds:** A1 (the door), B1 and the node kinds (objects and their events), [B6](../B6-decisions/README.md) (decisions a person makes), [B9](../B9-documents-and-snapshots/README.md) (documents rendered), [B12](../B12-authority-and-threat-model/README.md) (keys, WebAuthn, and read filters), C3 to C5 (relationships, meetings, channels as objects), [D3](../D3-models-and-ai/README.md) (models attached to objects), [D6](../D6-our-harness/README.md) (our harness, AG-UI).

## 1. Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Founder and venture team | See what is due, inspect any object's state and history, act directly without guessing prompts, and never approve stale state | Object-first routes generated from node kinds, statechart-derived buttons, live SSE updates with `NoGap` resume, and stale-seq refusal |
| Security and authority owners | Ensure only a person's authenticated key signs human acts, private records never reach unauthorized browsers, and recovery cannot be hijacked | Browser session keys approved by passkey, WebAuthn level 3 step-up assertions, server read filters on snapshots and SSE, and 7-day founder-cancellable recovery |
| Naive builders | Build one generic object UI in the Naive monorepo without hand-coding screens per node kind | Defines exact routes, button generation from kind tables, `Atom` state management, `HttpApi` + `Sse` + `AgUiServer` contracts, and `LiveView.tla` |

## 2. Context

### What is decided

- A new app inside the Naive monorepo (12-14 04:32Z), Next.js and shadcn, Effect `Atom` for state underneath, not Effect UI (03:30Z).
- Object-first, not a prompt box (12-14 04:35Z): each node is an object on screen with its state; its buttons are the events its kind's table allows from the current state, shown only to whoever may fire them; AI is attached to the object it works on; refinement is a direct edit, which is a write through the door.
- It talks to the box only through the same door as every harness: the HTTP API (its contract is `HttpApi`, 03:30Z) and AG-UI runs served by `AgUiServer` ([D3](../D3-models-and-ai/README.md), [D6](../D6-our-harness/README.md)).
- When stage 1 releases is Torian's judgment (12-14 04:35Z); the release stages are [D6 part 3](../D6-our-harness/README.md#3-release-stages).

### Why object-first (moved from D6 part 6, 2026-12-15)

Stage 1's web app is a new app inside the Naive monorepo (decided 12-14 04:32Z), Next.js and shadcn on the router and AG-UI, with Effect's `Atom` for state underneath (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)).

A blank prompt box puts the burden on the person to know what to ask and hides what the system can do (Nielsen, aided prompt understanding; Nielsen Norman Group, prompt suggestions). The web app shows objects instead, which the graph machine already defines:

- Each node (a relationship, a meeting, a goal, a document rung, a decision) is an object on screen with its state.
- Its actions are the events of its kind's table, shown only when a row allows them from the current state, and only to whoever may fire them (a person's act is a button for a person, never for an agent). So the buttons are generated from the statecharts and cannot promise what the machine refuses.
- AI is attached to the object it works on ("draft the agenda" on a meeting, "find prospects" on a stakeholder profile), not in a separate chat. A prompt remains for open-ended work, with suggestions drawn from what is due (`naive need-now`) and the object in view.
- Refinement is direct: a person edits the object (a field, a section, a slot), which is a write through the router, instead of re-prompting.

The premise is a proposed bet: `bets/object-oriented-ux.json`, kind forecast, rival prompt-first, with what would show it wrong. When each stage releases is [D6 part 3](../D6-our-harness/README.md#3-release-stages). Open question for Torian: the bet's line, date, and probability, which he sets when he registers it.

## 3. Black box

| Aspect | Specification |
|---|---|
| Purpose | Provide the Stage 1 object-first browser interface to the box so people inspect objects, render documents, act on held decisions, edit records directly, and invoke object-scoped AI through the single signed-act door. |
| Function | Serve generic routes for due work (`/`), function and process-group masters (`/[function]`, `/[function]/[group]`), any node object (`/o/[kind]/[id]`), the decision queue (`/decisions`), and rendered documents (`/d/[document]`); generate action buttons from kind statecharts; sign and submit acts; stream live timeline updates over SSE; run object-scoped AI via AG-UI. |
| Authority | Only a signed-in person sees objects and fields their clearance and access lists allow; only events permitted for their roles render as buttons; routine acts sign with a passkey-approved 12-hour non-extractable browser session key; step-up and identity acts require a fresh WebAuthn level 3 passkey assertion; passkey enrolment requires an act signed by an existing passkey. |
| Behavior | A page loads a read-filtered snapshot at timeline `seq s` and follows events from `s` over SSE; reconnects always send `Last-Event-ID = cursor` (never resuming from server head) and fall back to a full snapshot reload if the server cannot serve from `cursor`. Every act embeds a UUIDv7 `actId` (idempotency `PrimaryKey`) and the `seq` shown on screen; if the node moved, the door refuses with current state and allowed events and the page never auto-retries on the person's behalf. |
| Structure | Kind-driven object UI: routes, object detail views, and action button sets derive from node kind contracts rather than hand-written screens per kind; client state lives in Effect `Atom` containers updated by snapshot loads and ordered SSE events. |
| Derivation | Visible buttons derive on the server from `(kind, currentState, personRoles)`; rendered documents derive from [B9](../B9-documents-and-snapshots/README.md) records; client object projections derive from `snapshot(s) + SSE events (s+1..cursor)`. |
| Effects | HTTP requests through `HttpApi` to the Business entity door ([D4](../D4-durability-cluster-and-workers/README.md)); one bounded SSE stream per page (capped per person, falling back to snapshot polling); browser WebCrypto / WebAuthn signing; AG-UI runs under run/session budgets ([D1](../D1-the-levels-in-effect/README.md), [D6](../D6-our-harness/README.md)). |
| Observation | Browser spans proxy through our server via `OtlpProxy` ([D9](../D9-observability/README.md)); every accepted act is appended to the timeline and every open page showing the object updates from its SSE event. |

## 4. White box

| Aspect | Realization and bindings |
|---|---|
| Purpose | Realized as a new [Next.js App Router](ref:nextjs-app-router) + shadcn workspace app inside the Naive monorepo using `tools/repos/effect/packages/effect/src/reactivity/Atom.ts` and talking exclusively to the box door over `HttpApi`, `Sse`, and `AgUiServer` ([D5](../D5-other-effect-modules/README.md), [D6](../D6-our-harness/README.md)). |
| Function | Client reactive state binds to `tools/repos/effect/packages/effect/src/reactivity/Atom.ts` and `tools/repos/effect/packages/effect/src/reactivity/AtomHttpApi.ts`; rendered documents bind to `B9:document` and `B9:publication`; decision queue binds to `B6:decision`. |
| Authority | Browser session keys and ES256 WebAuthn level 3 verification bind to `B12:signing-key`, `B12:permission`, `packages/naive/src/engine/kinds/signing-key.ts`, `tools/repos/effect/packages/effect/src/crypto/Signature.ts`, `tools/repos/effect/packages/effect/src/crypto/Digest.ts`, and `tools/repos/effect/packages/effect/src/crypto/WebCrypto.ts`. |
| Behavior | Snapshot-plus-SSE cursor resume and stale-act refusal bind to [LiveView.tla](models/webapp/LiveView.tla) (`cursor.cfg` holds, `head.cfg` breaks) and `tools/repos/effect/packages/effect/src/crypto/SecureRandom.ts` (UUIDv7 `actId` as `Business` entity `PrimaryKey`, [D4](../D4-durability-cluster-and-workers/README.md)). |
| Structure | Generic route tree (`/`, `/[function]`, `/[function]/[group]`, `/o/[kind]/[id]`, `/decisions`, `/d/[document]`) binds to [Next.js App Router](ref:nextjs-app-router) and [WHATWG DOM](ref:whatwg-dom), driven by kind contracts rather than per-kind pages. |
| Derivation | Server button projection reads each kind's transition table filtered by `B12:permission`; client state folds snapshots and SSE frames through `tools/repos/effect/packages/effect/src/reactivity/AtomRegistry.ts` and `tools/repos/effect/packages/effect/src/reactivity/Hydration.ts`. |
| Effects | Door calls bind to `HttpApi` and `Sse` ([D5](../D5-other-effect-modules/README.md)); object-scoped AI runs bind to `AgUiServer` ([D3](../D3-models-and-ai/README.md), [D6](../D6-our-harness/README.md)); SSE per-person cap falls back to snapshot polling. |
| Observation | Client traces bind to `tools/repos/effect/packages/effect/src/observability/OtlpProxy.ts` ([D9](../D9-observability/README.md)); timeline seq ids on SSE frames let clients verify gap-free delivery. |

### Routes per object kind (confirmed by Torian 05:49Z)

| Route | Shows |
|---|---|
| `/` | what is due now, most weighted first, each item an object link |
| `/[function]` | the function's master documents ([B9](../B9-documents-and-snapshots/README.md)), one per process group |
| `/[function]/[group]` | the process group's master record, its sections, and the objects it holds |
| `/o/[kind]/[id]` | one object: its state, its allowed events as buttons, its timeline, its AI actions |
| `/decisions` | the decision queue: what waits on a person, with the recommendation and its flip conditions ([B6](../B6-decisions/README.md)) |
| `/d/[document]` | a key document, rendered from records ([B9](../B9-documents-and-snapshots/README.md)) |

Routes come from the node kinds, not from hand-written pages: a new kind gets an object page without new screen code (confirmed by Torian 05:49Z).

### Buttons from statecharts

For the object in view, the server returns its kind, its state, and the events the table allows from that state, filtered by the signed-in person's roles. The page renders one button per allowed event. An event a person may fire is a button for a person; an event only an agent or code fires is never a button. Because the list comes from the same table the door checks, a button cannot promise what the door would refuse, except when the state moved since the page loaded ([Live updates](#live-updates)).

### How a person's act is signed and sent

1. The person presses a button. The page builds the act: an act id (a UUIDv7 made when the button is pressed), kind, node id, event, payload, and the timeline `seq` the page was showing for that node. The act id is inside what is signed, and the door uses it as the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)), so a POST retried after a lost reply gets the original answer instead of a refusal as stale.
2. The act is signed with the person's session key, which their passkey approved at sign-in: a non-extractable key held by the browser for about 12 hours ([B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342). Only when a step-up a person set covers the act (a kind of decision or an amount, for example a large payment) does the page ask for a fresh WebAuthn assertion with user verification, whose challenge is the SHA-256 digest of the act. The private key stays in the person's authenticator, never in the page or on the server (confirmed by Torian 05:49Z). Passkeys sign with ES256, so the door verifies ES256 WebAuthn assertions for acts from the web app; the CLI key on a person's device ([D7](../D7-what-ships-per-harness/README.md)) is another registered key of the same person (Torian, 2026-12-15 13:45Z, EE-338).
3. The act goes to the HTTP API, which hands it to the business's door (the `Business` entity, [D4](../D4-durability-cluster-and-workers/README.md)).
4. The door verifies the signature: a session-key signature against the person's live, unexpired session keys; a step-up signature against their registered passkeys with the full WebAuthn level 3 assertion check ([B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery): client data type, challenge equal to the act's digest, origin, rpId hash, user present and user verified flags, the DER signature turned into raw r and s and verified with ES256 over the authenticator data and the client data hash), then the role, checks the event is allowed from the node's current state, and checks that nothing moved since the `seq` the act names. Then it appends to the timeline and answers with the new state and the next allowed events ([D3](../D3-models-and-ai/README.md)'s rule for every reply).
5. If the state moved, the door refuses with the current state and allowed events; the page shows the new state and asks the person to look again. Nothing is retried on the person's behalf.

### Keys in the browser

- **Sign-in.** The page generates a non-extractable session key and asks the person's passkey to approve it (a WebAuthn assertion over the session key's digest); signing out revokes it. The account session that comes first is [D13's](../D13-hosted-platform/accounts-and-businesses.md#5-sessions-and-how-fast-an-ending-counts) (2026-12-23, not verified).
- **Enrolment.** A new passkey is enrolled only by an act signed with a passkey the person already holds; the first one is enrolled at setup, with the second passkey and the recovery person ([B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342). The page that adds a passkey builds that act like any other.
- **Recovery.** The recovery person signs the recovery act on the object page `/o/recovery/[id]`; the founder sees the waiting recovery and a Cancel button on every page while it waits 7 days. Naive staff have no button and no route for it.

Not built: passkey enrolment, the session key at sign-in, step-up prompts and the recovery pages.

### Live updates

Every snapshot and every SSE event passes the door's read filter with the person's clearance and each record's level and access list, the same rule the buttons follow, so the browser never receives a field the person may not see (R9, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). A record the person may not know exists is not in the snapshot and its events are not sent.

The page loads a snapshot of the objects in view at timeline `seq s`, then follows the timeline from `s` over server-sent events (`Sse`), each event carrying its `seq` as the SSE id. Atoms hold the objects and update as events arrive. When the connection drops, the browser reconnects with `Last-Event-ID` = the last `seq` it applied, and the server resumes from there.

Rule: always resume from the last applied `seq`; if the server can no longer serve from there, it says so and the page reloads a snapshot.

Bounds: one SSE stream per page, filtered to the objects in view, with a cap on streams per person; a page past the cap is told so and reloads by polling the snapshot. An AI action pressed on an object runs as a process run or a session under its budget ([D1](../D1-the-levels-in-effect/README.md) Bounds, [D6](../D6-our-harness/README.md) part 8). The `seq` on every act ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent)) is the second guard: even a stale page cannot get a stale act admitted.

## 5. Relationships

- **Uses `B12:signing-key` and `B12:permission`** ([B12](../B12-authority-and-threat-model/README.md)): verifies session keys, ES256 WebAuthn level 3 assertions, passkey enrolment/recovery, and server-side read filtering on snapshots and SSE events.
- **Uses `B9:document` and `B9:publication`** ([B9](../B9-documents-and-snapshots/README.md)): renders function masters and key documents at `/[function]` and `/d/[document]`.
- **Uses `B6:decision`** ([B6](../B6-decisions/README.md)): populates `/decisions` with waiting decisions, recommendations, and flip conditions.
- **Receives request `D10#AP2`** from [B9](../B9-documents-and-snapshots/README.md) (EE-400, EE-401): status `requested`; asks every act from the web app to tag each inserted text run's input origin (`typed`, `pasted`, or `uploaded`). Only a person answers this request.
- **Binds to D1, D3, D4, D5, D6, D7, and D9**: shares the single door, `HttpApi`, `Sse`, `AgUiServer`, `Atom`, `crypto`, and `OtlpProxy`.

## 6. Runtime view: a founder approves a held draft

Trigger: an agent drafted the values record for process group 1.2; the gate held it for a person. Where: the browser; the web app server and the box hosted (Naive platform); no model is called.

```mermaid
sequenceDiagram
  box Browser
    participant F as Founder
    participant P as Page (Next.js, Atom)
  end
  box Hosted (Naive platform)
    participant API as HTTP API
    participant D as Door (Business entity)
    participant TL as Timeline (box)
  end
  F->>P: open /decisions
  P->>API: snapshot of waiting objects (seq 41)
  API-->>P: values draft: held; allowed for founder: accept, reject, edit
  P->>API: follow timeline from 41 (SSE)
  F->>P: press Accept
  P->>P: build act {actId, node values, event accept, seq 41}, sign with founder session key
  P->>API: signed act
  API->>D: hand to the business's door
  alt nothing moved since 41
    D->>TL: append accept (seq 42)
    Note over TL: values record: held to accepted. route strategy/values: open
    D-->>P: new state accepted; next allowed events
    TL-->>P: SSE id 42: values accepted
  else the draft changed after 41 (an agent revised it)
    D-->>P: refused: state moved, current state and allowed events
    P-->>F: shows the revised draft; asks to look again
  end
  Note over P,D: not built: the web app, routes, signing in the browser, SSE follow
```

End state: the values record is accepted on the timeline at `seq 42`, the decision leaves the queue, and every open page showing it updates from the SSE event. Failure path: the refusal branch; and a dropped connection resumes from seq 41 or 42 by `Last-Event-ID` ([Live updates](#live-updates)).

## 7. Models

### Model check (TLC 2.19)

`models/webapp/LiveView.tla`. Invariant `NoGap`: the events the page has applied are exactly 1 to its cursor, so it never believes it is current while it skipped an event.

- `cursor.cfg` (resume from the last applied seq): no error, 60 distinct states.
- `head.cfg` (resume from the server's head at reconnect): `NoGap` violated. Bug path: load (head 1, cursor 1), another actor writes seq 2, the connection drops, the page reconnects and resumes at the head (2) without applying 2, so it shows the object as it was before seq 2 while believing it is current.

## 8. Quality

- **Consistency (`NoGap`):** Cursor-based SSE resume plus stale-seq door refusal guarantee a person never approves an object whose state changed unseen.
- **Security and privacy:** Read filtering at the door prevents leaking existence or fields of restricted records over snapshots or SSE; WebAuthn private keys never leave the authenticator; session keys are non-extractable and expire after ~12 hours.
- **Idempotency:** UUIDv7 `actId` inside the signed payload serves as the `Business` entity `PrimaryKey`, preventing duplicate acts on network retries.
- **Bounded resources:** One filtered SSE stream per page with a per-person cap (falling back to snapshot polling) prevents connection exhaustion.

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| D10-C1 | Every person's act submitted from the web app carries a signed UUIDv7 `actId` used as the door's `PrimaryKey` so retried clicks return the stored reply rather than executing twice. | code predicate | none: pending implementation (see Open work) |
| D10-C2 | Browser signing uses a non-extractable 12-hour session key approved by a passkey, with WebAuthn level 3 ES256 step-up verification for high-authority acts and 7-day founder-cancellable recovery (EE-338, EE-342). | code predicate | none: pending implementation (see Open work) |
| D10-C3 | Both HTTP snapshots and SSE live updates are filtered server-side by the signed-in person's clearance so the browser never receives a field the person may not see (R9, EE-342). | code predicate | none: pending implementation (see Open work) |
| D10-C4 | Every SSE stream is bounded per page and per person so an open tab cannot exhaust server connections. | code predicate | none: pending implementation (see Open work) |
| D10-C5 | Action buttons on object pages are generated from each kind's statechart and the door's currently allowed events for the caller's role; new kinds render at `/o/[kind]/[id]` without new screen code. | code predicate | none: pending implementation (see Open work) |
| D10-C6 | A revoked session key or passkey fails verification at the door, so no act signed with it is admitted. | code predicate | none: pending implementation (see Open work) |

## 9. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): view header and web/Effect binding viewpoint.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition lifecycle stage.
- [arc42](ref:arc42): context, black-box/white-box decomposition, runtime view, and quality sections.
- [Next.js App Router](ref:nextjs-app-router): web application routing and server/client architecture.
- [WHATWG DOM](ref:whatwg-dom): browser document and event model.
- [OWASP ASVS](ref:owasp-asvs): browser session security, authentication, and access-control baseline.
- [TLA+](ref:tla-plus): formal verification of `LiveView.tla`.

## 10. Decisions

- **Monorepo Next.js + shadcn + Effect `Atom`** (decided 2026-12-14 04:32Z and 03:30Z): new app inside the Naive monorepo, `HttpApi` contract, not Effect UI.
- **Object-first over prompt-first** (decided 2026-12-14 04:35Z): nodes as objects with statechart buttons and object-attached AI; release timing is Torian's judgment.
- **Kind-driven generic routes** (confirmed by Torian 2026-12-15 05:49Z): new kinds get `/o/[kind]/[id]` pages without new screen code.
- **EE-338**: ES256 WebAuthn assertions for browser passkey signing (replaces earlier raw Ed25519 browser proposal); CLI key remains another registered key of the same person.
- **EE-342**: 12-hour non-extractable session key approved by passkey, WebAuthn level 3 step-up verification, existing-passkey enrolment, 7-day founder-cancellable recovery, and server read filter on snapshots and SSE.
- **2026-12-15 gap rule (R6)**: signed UUIDv7 `actId` as door `PrimaryKey`; SSE stream bounds per page and per person.

## 11. Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | buttons come from the kind table the door checks, per load ([Buttons from statecharts](#buttons-from-statecharts)); an event the new table no longer allows is refused with the current state ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent) step 5) |
| 2 | answered | the page follows the timeline from its snapshot seq, and the door refuses a stale act ([Live updates](#live-updates), [LiveView.tla](models/webapp/LiveView.tla)) |
| 3 | answered | only a person's button press builds an act; an agent's or code's event is never a button ([Buttons from statecharts](#buttons-from-statecharts), [How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent)) |
| 4 | answered | if the server can no longer serve from the page's seq, the page reloads a snapshot ([Live updates](#live-updates)) |
| 5 | answered | what waits on a person is in `/decisions` ([Routes per object kind](#routes-per-object-kind-confirmed-by-torian-0549z)); a cancelled passkey prompt sends nothing ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent)) |
| 6 | answered | the act id inside the signed act is the door's `PrimaryKey`, so a retried POST gets the original answer ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent) step 1) |
| 7 | answered | a page that missed an event is caught by `NoGap` and the seq resume rule ([Live updates](#live-updates)) |
| 8 | answered | one SSE stream per page with a cap per person; an AI action runs under its run's or session's budget ([Live updates](#live-updates)) |
| 9 | answered | every snapshot and SSE event passes the door's read filter with the person's clearance, the same rule as the buttons ([Live updates](#live-updates); [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | the second of two acts on one node names an old seq and is refused ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent), [Runtime view](#6-runtime-view-a-founder-approves-a-held-draft)) |
| 11 | answered | a dropped connection resumes from the last applied seq; a revoked key fails verification ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent), [Live updates](#live-updates)) |
| 12 | answered | acts are signed with a session key a passkey approved, step-up and identity acts with a fresh passkey under the full WebAuthn level 3 check; enrolment only by a signed act from an existing passkey ([How a person's act is signed and sent](#how-a-persons-act-is-signed-and-sent), [Keys in the browser](#keys-in-the-browser); [B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342) |

## 12. Open work

- **Web app scaffold and kind-driven routes** (owner: F-master): create the Next.js + shadcn + Effect `Atom` app in the monorepo with generic routes `/`, `/[function]`, `/[function]/[group]`, `/o/[kind]/[id]`, `/decisions`, and `/d/[document]`.
- **Statechart button generator and act builder** (owner: F-master): render buttons from server-projected allowed events per person role and embed UUIDv7 `actId` plus current `seq` in every act.
- **Browser key lifecycle and WebAuthn level 3 verification** (owner: F-master): implement passkey enrolment, 12-hour non-extractable session key approval at sign-in, step-up WebAuthn prompts, DER-to-raw ES256 verification at the door, and `/o/recovery/[id]` with the 7-day founder cancel banner.
- **Read-filtered snapshots, SSE follow/resume, and AG-UI wiring** (owner: F-master): implement door read filtering, `Last-Event-ID` cursor resume matching `LiveView.tla`, per-person SSE stream caps with polling fallback, and `AgUiServer` object actions.
- **Request AP2 (from B9, status: requested, owner: Torian):** answer whether every act sent from the web app carries input origin (`typed`, `pasted`, `uploaded`) per inserted text run (EE-400, EE-401).
- **Proposed bet `bets/object-oriented-ux.json` (owner: Torian):** set line, date, and probability when registering the object-first vs prompt-first bet.

### Not built

The whole view: the app, routes, the button generator, signing in the browser, the SSE follow and resume, AG-UI wiring, the read filter on snapshots and streams.

## Requests filed against this view

- AP2, raised by the AI publication controls in the Documents view ([B9](../B9-documents-and-snapshots/README.md), EE-400, EE-401): each act the web app sends carries, for every run of text it inserts, the run's input origin: typed, pasted or uploaded. Status requested. Without it every act from the web app counts as typed, so pasted text would count as the person's. Only a person answers this request.

## Folded out of this view
- 2026-12-15 gap rule (R6) and local fix: an act id inside the signed act, used as the door's `PrimaryKey`; SSE bounds per page and per person.
- 2026-12-15 review (EE-338): signing in the browser was raw Ed25519 with a passkey still open. A passkey signs a WebAuthn assertion, mostly with ES256, so the act's digest is the challenge and the door verifies ES256 assertions.
- 2026-12-15 review: the "Points for Torian" list is removed. Point 1 is part 2, point 2 was decided as a passkey (EE-338, part 4), and point 3 is the stale-act refusal of part 4.
- 2026-12-15 review: D6 part 6 (why object-first) moved here.
