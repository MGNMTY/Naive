# D10 The web app

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding to the Effect platform and the web platform |
| Layer (MOF) | Binding (realizes M2 and M1 on a platform) |
| Platform (MDA, relative) | Specific to the web platform (Next.js with shadcn, browser, AG-UI) and the Effect platform (effect@4.2.1: `reactivity` Atom, `AgUiServer`, `HttpApi`, `Sse`, `crypto`) |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis (live view model) |
| Evidence | models/webapp (LiveView.tla, cursor.cfg passes, head.cfg fails) |
| Encoded as schema | no |
| Implemented | no |
| Sources | new 2026-12-15 (A0 found the web app as a whole unserved); D6 part 6 (object-first, decided 12-14 04:32Z to 04:35Z); D5 (Next.js and shadcn with Atom, 03:30Z) |
| Fold pass | new 2026-12-15, verified by Torian 05:49Z |

**Serves:** A0 drivers "signed acts through one door, only a person decides" and interaction capability. **Binds:** A1 (the door), B1 and the node kinds (objects and their events), B6 (decisions a person makes), B9 (documents rendered), C3 to C5 (relationships, meetings, channels as objects), D3 (models attached to objects), D6 (our harness, AG-UI).

## 1. What is decided

- A new app inside the Naive monorepo (12-14 04:32Z), Next.js and shadcn, Effect `Atom` for state underneath, not Effect UI (03:30Z).
- Object-first, not a prompt box (12-14 04:35Z): each node is an object on screen with its state; its buttons are the events its kind's table allows from the current state, shown only to whoever may fire them; AI is attached to the object it works on; refinement is a direct edit, which is a write through the door.
- It talks to the box only through the same door as every harness: the HTTP API (its contract is `HttpApi`, 03:30Z) and AG-UI runs served by `AgUiServer` (D3, D6).
- When stage 1 releases is Torian's judgment (12-14 04:35Z); the release stages are [D6 part 3](../D6-our-harness/README.md#3-release-stages).

### Why object-first (moved from D6 part 6, 2026-12-15)

Stage 1's web app is a new app inside the Naive monorepo (decided 12-14 04:32Z), Next.js and shadcn on the router and AG-UI, with Effect's `Atom` for state underneath (decided 03:30Z, [D5](../D5-other-effect-modules/README.md)).

A blank prompt box puts the burden on the person to know what to ask and hides what the system can do (Nielsen, aided prompt understanding; Nielsen Norman Group, prompt suggestions). The web app shows objects instead, which the graph machine already defines:

- Each node (a relationship, a meeting, a goal, a document rung, a decision) is an object on screen with its state.
- Its actions are the events of its kind's table, shown only when a row allows them from the current state, and only to whoever may fire them (a person's act is a button for a person, never for an agent). So the buttons are generated from the statecharts and cannot promise what the machine refuses.
- AI is attached to the object it works on ("draft the agenda" on a meeting, "find prospects" on a stakeholder profile), not in a separate chat. A prompt remains for open-ended work, with suggestions drawn from what is due (`naive need-now`) and the object in view.
- Refinement is direct: a person edits the object (a field, a section, a slot), which is a write through the router, instead of re-prompting.

The premise is a proposed bet: `bets/object-oriented-ux.json`, kind forecast, rival prompt-first, with what would show it wrong. When each stage releases is [D6 part 3](../D6-our-harness/README.md#3-release-stages).

Open question for Torian: the bet's line, date and probability, which he sets when he registers it.

## 2. Routes per object kind (confirmed by Torian 05:49Z)

| Route | Shows |
|---|---|
| `/` | what is due now, most weighted first, each item an object link |
| `/[function]` | the function's master documents (B9), one per process group |
| `/[function]/[group]` | the process group's master record, its sections, and the objects it holds |
| `/o/[kind]/[id]` | one object: its state, its allowed events as buttons, its timeline, its AI actions |
| `/decisions` | the decision queue: what waits on a person, with the recommendation and its flip conditions (B6) |
| `/d/[document]` | a key document, rendered from records (B9) |

Routes come from the node kinds, not from hand-written pages: a new kind gets an object page without new screen code (confirmed by Torian 05:49Z).

## 3. Buttons from statecharts

For the object in view, the server returns its kind, its state and the events the table allows from that state, filtered by the signed-in person's roles. The page renders one button per allowed event. An event a person may fire is a button for a person; an event only an agent or code fires is never a button. Because the list comes from the same table the door checks, a button cannot promise what the door would refuse, except when the state moved since the page loaded (part 5).

## 4. How a person's act is signed and sent

1. The person presses a button. The page builds the act: an act id (a UUIDv7 made when the button is pressed), kind, node id, event, payload, and the timeline seq the page was showing for that node. The act id is inside what is signed, and the door uses it as the `Business` entity's `PrimaryKey` ([D4](../D4-durability-cluster-and-workers/README.md)), so a POST retried after a lost reply gets the original answer instead of a refusal as stale.
2. The act is signed with the person's session key, which their passkey approved at sign-in: a non-extractable key held by the browser for about 12 hours ([B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342). Only when a step-up a person set covers the act (a kind of decision or an amount, for example a large payment) does the page ask for a fresh WebAuthn assertion with user verification, whose challenge is the SHA-256 digest of the act. The private key stays in the person's authenticator, never in the page or on the server (confirmed by Torian 05:49Z). Passkeys sign with ES256, so the door verifies ES256 WebAuthn assertions for acts from the web app; the CLI key on a person's device ([D7](../D7-what-ships-per-harness/README.md)) is another registered key of the same person (Torian, 2026-12-15 13:45Z, EE-338).
3. The act goes to the HTTP API, which hands it to the business's door (the Business entity, D4).
4. The door verifies the signature: a session-key signature against the person's live, unexpired session keys; a step-up signature against their registered passkeys with the full WebAuthn level 3 assertion check ([B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery): client data type, challenge equal to the act's digest, origin, rpId hash, user present and user verified flags, the DER signature turned into raw r and s and verified with ES256 over the authenticator data and the client data hash), then the role, checks the event is allowed from the node's current state, and checks that nothing moved since the seq the act names. Then it appends to the timeline and answers with the new state and the next allowed events (D3's rule for every reply).
5. If the state moved, the door refuses with the current state and allowed events; the page shows the new state and asks the person to look again. Nothing is retried on the person's behalf.

### Keys in the browser

- **Sign-in.** The page generates a non-extractable session key and asks the person's passkey to approve it (a WebAuthn assertion over the session key's digest); signing out revokes it.
- **Enrolment.** A new passkey is enrolled only by an act signed with a passkey the person already holds; the first one is enrolled at setup, with the second passkey and the recovery person ([B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342). The page that adds a passkey builds that act like any other.
- **Recovery.** The recovery person signs the recovery act on the object page `/o/recovery/[id]`; the founder sees the waiting recovery and a Cancel button on every page while it waits 7 days. Naive staff have no button and no route for it.

Not built: passkey enrolment, the session key at sign-in, step-up prompts and the recovery pages.

## 5. Live updates

Every snapshot and every SSE event passes the door's read filter with the person's clearance and each record's level and access list, the same rule the buttons follow, so the browser never receives a field the person may not see (R9, [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)). A record the person may not know exists is not in the snapshot and its events are not sent.

The page loads a snapshot of the objects in view at timeline seq s, then follows the timeline from s over server-sent events (`Sse`), each event carrying its seq as the SSE id. Atoms hold the objects and update as events arrive. When the connection drops, the browser reconnects with `Last-Event-ID` = the last seq it applied, and the server resumes from there.

### Model check (TLC 2.19)

`models/webapp/LiveView.tla`. Invariant `NoGap`: the events the page has applied are exactly 1 to its cursor, so it never believes it is current while it skipped an event.

- `cursor.cfg` (resume from the last applied seq): no error, 60 distinct states.
- `head.cfg` (resume from the server's head at reconnect): `NoGap` violated. Bug path: load (head 1, cursor 1), another actor writes seq 2, the connection drops, the page reconnects and resumes at the head (2) without applying 2, so it shows the object as it was before seq 2 while believing it is current.

Rule: always resume from the last applied seq; if the server can no longer serve from there, it says so and the page reloads a snapshot.

Bounds: one SSE stream per page, filtered to the objects in view, with a cap on streams per person; a page past the cap is told so and reloads by polling the snapshot. An AI action pressed on an object runs as a process run or a session under its budget ([D1](../D1-the-levels-in-effect/README.md) Bounds, [D6](../D6-our-harness/README.md) part 8). The seq on every act (part 4) is the second guard: even a stale page cannot get a stale act admitted.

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
  P->>P: build act {node values, event accept, seq 41}, sign with founder key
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

End state: the values record is accepted on the timeline at seq 42, the decision leaves the queue, and every open page showing it updates from the SSE event. Failure path: the refusal branch; and a dropped connection resumes from seq 41 or 42 by `Last-Event-ID` (part 5).

## 7. Not built

The whole view: the app, routes, the button generator, signing in the browser, the SSE follow and resume, AG-UI wiring, the read filter on snapshots and streams.

## Requests filed against this view

- AP2, raised by the AI publication controls in the Documents view ([B9](../B9-documents-and-snapshots/README.md), EE-400, EE-401): each act the web app sends carries, for every run of text it inserts, the run's input origin: typed, pasted or uploaded. Status requested. Without it every act from the web app counts as typed, so pasted text would count as the person's. Only a person answers this request.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table) for this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | buttons come from the kind table the door checks, per load ([part 3](#3-buttons-from-statecharts)); an event the new table no longer allows is refused with the current state ([part 4](#4-how-a-persons-act-is-signed-and-sent) step 5) |
| 2 | answered | the page follows the timeline from its snapshot seq, and the door refuses a stale act ([part 5](#5-live-updates), [LiveView.tla](../models/webapp/LiveView.tla)) |
| 3 | answered | only a person's button press builds an act; an agent's or code's event is never a button ([part 3](#3-buttons-from-statecharts), [part 4](#4-how-a-persons-act-is-signed-and-sent)) |
| 4 | answered | if the server can no longer serve from the page's seq, the page reloads a snapshot ([part 5](#5-live-updates)) |
| 5 | answered | what waits on a person is in `/decisions` ([part 2](#2-routes-per-object-kind-confirmed-by-torian-0549z)); a cancelled passkey prompt sends nothing ([part 4](#4-how-a-persons-act-is-signed-and-sent)) |
| 6 | answered | the act id inside the signed act is the door's `PrimaryKey`, so a retried POST gets the original answer ([part 4](#4-how-a-persons-act-is-signed-and-sent) step 1) |
| 7 | answered | a page that missed an event is caught by `NoGap` and the seq resume rule ([part 5](#5-live-updates)) |
| 8 | answered | one SSE stream per page with a cap per person; an AI action runs under its run's or session's budget ([part 5](#5-live-updates)) |
| 9 | answered | every snapshot and SSE event passes the door's read filter with the person's clearance, the same rule as the buttons ([part 5](#5-live-updates); [B12 section 9](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences), EE-342) |
| 10 | answered | the second of two acts on one node names an old seq and is refused ([part 4](#4-how-a-persons-act-is-signed-and-sent), [part 6](#6-runtime-view-a-founder-approves-a-held-draft)) |
| 11 | answered | a dropped connection resumes from the last applied seq; a revoked key fails verification ([part 4](#4-how-a-persons-act-is-signed-and-sent), [part 5](#5-live-updates)) |
| 12 | answered | acts are signed with a session key a passkey approved, step-up and identity acts with a fresh passkey under the full WebAuthn level 3 check; enrolment only by a signed act from an existing passkey ([part 4](#4-how-a-persons-act-is-signed-and-sent), [keys in the browser](#keys-in-the-browser); [B12 section 8](../B12-authority-and-threat-model/README.md#55-keys-enrolment-verification-and-recovery), EE-342) |

## Folded out of this view
- 2026-12-15 gap rule (R6) and local fix: an act id inside the signed act, used as the door's `PrimaryKey`; SSE bounds per page and per person.
- 2026-12-15 review (EE-338): signing in the browser was raw Ed25519 with a passkey still open. A passkey signs a WebAuthn assertion, mostly with ES256, so the act's digest is the challenge and the door verifies ES256 assertions.
- 2026-12-15 review: the "Points for Torian" list is removed. Point 1 is part 2, point 2 was decided as a passkey (EE-338, part 4), and point 3 is the stale-act refusal of part 4.
- 2026-12-15 review: D6 part 6 (why object-first) moved here.
