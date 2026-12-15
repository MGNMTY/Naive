# D10 The web app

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
| Fold pass | new 2026-12-15, awaiting Torian's verification |

**Serves:** A0 drivers "signed acts through one door, only a person decides" and interaction capability. **Binds:** A1 (the door), B1 and the node kinds (objects and their events), B6 (decisions a person makes), B9 (documents rendered), C3 to C5 (relationships, meetings, channels as objects), D3 (models attached to objects), D6 (our harness, AG-UI).

## 1. What is decided

- A new app inside the Naive monorepo (12-14 04:32Z), Next.js and shadcn, Effect `Atom` for state underneath, not Effect UI (03:30Z).
- Object-first, not a prompt box (12-14 04:35Z): each node is an object on screen with its state; its buttons are the events its kind's table allows from the current state, shown only to whoever may fire them; AI is attached to the object it works on; refinement is a direct edit, which is a write through the door.
- It talks to the box only through the same door as every harness: the HTTP API (its contract is `HttpApi`, 03:30Z) and AG-UI runs served by `AgUiServer` (D3, D6).
- When stage 1 releases is Torian's judgment (12-14 04:35Z); release stages are in the plans.

## 2. Routes per object kind (proposed, to verify)

| Route | Shows |
|---|---|
| `/` | what is due now, most weighted first, each item an object link |
| `/[function]` | the function's master documents (B9), one per process group |
| `/[function]/[group]` | the process group's master record, its sections, and the objects it holds |
| `/o/[kind]/[id]` | one object: its state, its allowed events as buttons, its timeline, its AI actions |
| `/decisions` | the decision queue: what waits on a person, with the recommendation and its flip conditions (B6) |
| `/d/[document]` | a key document, rendered from records (B9) |

Routes come from the node kinds, not from hand-written pages: a new kind gets an object page without new screen code (proposed, to verify).

## 3. Buttons from statecharts

For the object in view, the server returns its kind, its state and the events the table allows from that state, filtered by the signed-in person's roles. The page renders one button per allowed event. An event a person may fire is a button for a person; an event only an agent or code fires is never a button. Because the list comes from the same table the door checks, a button cannot promise what the door would refuse, except when the state moved since the page loaded (part 5).

## 4. How a person's act is signed and sent

1. The person presses a button. The page builds the act: kind, node id, event, payload, and the timeline seq the page was showing for that node.
2. The act is signed with the person's key (`effect/crypto` `Signature`, Ed25519, 03:30Z) held by the browser session, never by the server (proposed, to verify: key custody in the browser versus a passkey-backed signer).
3. The act goes to the HTTP API, which hands it to the business's door (the Business entity, D4).
4. The door verifies the signature and the role, checks the event is allowed from the node's current state, and checks that nothing moved since the seq the act names. Then it appends to the timeline and answers with the new state and the next allowed events (D3's rule for every reply).
5. If the state moved, the door refuses with the current state and allowed events; the page shows the new state and asks the person to look again. Nothing is retried on the person's behalf.

## 5. Live updates

The page loads a snapshot of the objects in view at timeline seq s, then follows the timeline from s over server-sent events (`Sse`), each event carrying its seq as the SSE id. Atoms hold the objects and update as events arrive. When the connection drops, the browser reconnects with `Last-Event-ID` = the last seq it applied, and the server resumes from there.

### Model check (TLC 2.19)

`models/webapp/LiveView.tla`. Invariant `NoGap`: the events the page has applied are exactly 1 to its cursor, so it never believes it is current while it skipped an event.

- `cursor.cfg` (resume from the last applied seq): no error, 60 distinct states.
- `head.cfg` (resume from the server's head at reconnect): `NoGap` violated. Bug path: load (head 1, cursor 1), another actor writes seq 2, the connection drops, the page reconnects and resumes at the head (2) without applying 2, so it shows the object as it was before seq 2 while believing it is current.

Rule: always resume from the last applied seq; if the server can no longer serve from there, it says so and the page reloads a snapshot. The seq on every act (part 4) is the second guard: even a stale page cannot get a stale act admitted.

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

The whole view: the app, routes, the button generator, signing in the browser, the SSE follow and resume, AG-UI wiring.

## Points for Torian

1. Routes come from node kinds (one object page per kind), not hand-written pages (recommend yes).
2. The person's key signs in the browser and never reaches the server; whether it is a passkey-backed signer is open (recommend passkey-backed, so no raw key sits in the browser).
3. Every act carries the seq it was built on, and the door refuses a stale one with the current state (recommend yes; this is what makes generated buttons safe).
