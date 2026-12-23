# Runtime walkthroughs (part 7 of the Authority and threat model view)

Up: [the Authority and threat model view](README.md#7-runtime-view)

This file holds the full Mermaid sequence diagrams and step-by-step walkthroughs for sections 7.2 through 7.6 of [the Authority and threat model view](README.md), split out of its README by section to keep that README within its size budget (EE-416). Section 7.1 lives in [white-box-details.md](white-box-details.md#71-a-founder-imports-a-business-folder). No accepted design was removed.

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

### 7.6 A founder adds a second passkey while one of their boxes is away

Added 2026-12-23 and not verified by the owner. Trigger: Maya Chen types `naive passkey add`. Her space answers and her organization's box does not. Actors: Maya (person, outside), her command line and the page (outside), the accounts and the two boxes (Naive platform).

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Command line | her session | asks for a page | page request: asked |
| 2 | Maya, phone | the address and the code on her terminal | a new passkey | the passkey: waits; it counts nowhere |
| 3 | Maya, laptop | the same page | a touch of her first passkey over "adds, this passkey, since now" | page request: waits for the command line |
| 4 | Maya, terminal | the new passkey's mark, which the page shows too | yes | the passkey: waits to counts, and the change is in the journal |
| 5 | Command line, her space | the space's keys | an act with the change and its answer | `signing-key/new` in the space: absent to proposed to active |
| 6 | Command line, the organization | nothing: it does not answer | nothing | the organization's box still knows one passkey; the terminal names the box |
| 7 | Maya, a new computer, later | the organization's records | an act that opens the box with the new passkey and the change that brought it in | `signing-key/new` there: active, checked by the first passkey |

Failure paths. She says no at step 4: the passkey is gone and the request is closed. The front claims at step 5 that somebody else's passkey was added (`believesfront.cfg`): the box refuses it, because no passkey it has answered for it. End state: both boxes know both passkeys, and each checked the second one by the first.

```mermaid
sequenceDiagram
  box Outside
    participant M as Maya
    participant C as Command line
  end
  box Naive platform
    participant A as Accounts
    participant S as Her space
    participant O as Her organization
  end
  C->>A: a page to add a passkey
  M->>A: the code, a new passkey, a touch of the first one
  Note over A: the new passkey: waits
  A-->>C: its mark
  C->>M: did you make it yourself?
  alt no
    C->>A: no
    Note over A: gone, nothing changed
  else yes
    C->>A: yes
    Note over A: waits to counts, kept in the journal
    C->>S: the change, with the first passkey's answer
    Note over S: signing-key/new: active
    C-xO: the same (no answer)
    Note over O: later: told by the next command, or by the act that opens it
    C->>O: the same change
    Note over O: signing-key/new: active
  end
```
