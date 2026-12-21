# Runtime view: the quarterly investor meeting

Up: [C4 Meetings and scheduling](README.md)

Moved word for word from section Runtime views (subsection 7) of [C4 Meetings and scheduling](README.md) to keep the view README under 32 KB.

### 7. Runtime view: the quarterly investor meeting

Trigger: the clock passes the end of Q4; the obligation `investor-acme-quarterly` (4 per year, within 15 days after quarter end, cited from the side letter) generates its occurrence. Actors: founder and investor (outside), Finance function agent, the scheduling solver, the send program. Runs on the hosted Naive platform, reached through the founder's harness; calendar and mail are outside, through connections.

1. The clock enters the window: occurrence acme-2027-q1 is due (derived). The relationship acme (investor) is engaged.
2. The solver reads the founder's free/busy (calendar connection, free/busy only) and ranks slots in the window. Nothing is sent.
3. An agent drafts the slot email; the founder approves and sends it (person): meeting m-2027-q1 none to proposed. An agent's send is refused.
4. The investor picks a slot (iTIP reply or the booking link): meeting m-2027-q1 proposed to booked, location a video link from the conferencing connection.
5. The investor's reply arrives through the door as an activity ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)). The judge finds two asks, "updated cap table and runway"; they become ask nodes, due one day before. Finance gets a B8 request for each document. Our offers: the quarterly update (document kind `board-update`) and a product demo deck. The briefing is drafted for the founder only.
6. Finance produces the cap table and runway documents from records (each section cites its records). The founder approves the send: message, three documents, investor's email via the mail connection, at 9:00 two days before. Send: drafted to approved, bound to meeting m-2027-q1.
7. An agent revises the runway figure after a new expense: the runway document moves, the send goes approved to stale. The founder approves again.
8. At 9:00 two days before, the timed delivery fires, logs the intent with an idempotency key, verifies bytes and that meeting m-2027-q1 is still booked, and delivers via the mail connection. Failure path (`MeetingBugCheckAnyBooking`): if m-2027-q1 is cancelled and rebooked as a new meeting, a naive "some meeting is booked" check would deliver stale bytes to the new meeting; because the send is bound to m-2027-q1, it transitions to withdrawn and nothing is delivered.
9. After the meeting closes with evidence, m-2027-q1 becomes held and occurrence acme-2027-q1 becomes met, counting once.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant I as Investor
    participant Cal as Calendar
    participant Mail as Mail
  end
  box Venture
    participant O as Occurrence (derived)
    participant S as Solver
    participant M as Meeting
    participant P as Send program
    participant Fin as Finance
  end
  Note over O: clock passes quarter end, occurrence due (derived)
  S->>Cal: free/busy (connection)
  S-->>F: ranked slots
  F->>I: send slots (person)
  Note over M: none to proposed
  I-->>M: accepts slot
  Note over M: booked
  I-->>F: asks: cap table, runway (an activity through the door)
  F->>Fin: asks open; B8 requests for the documents
  Fin->>Fin: build documents from records
  F->>P: approve message, docs, channel, time
  Note over P: drafted to approved, bound to meeting M
  Fin->>P: runway changed
  Note over P: approved to stale
  F->>P: approve again
  P->>P: wait until send time (timed delivery)
  P->>P: log intent (idempotency key)
  alt meeting M still booked and versions match
    P->>Mail: deliver (connection)
    Note over P: sending to sent
  else M cancelled after intent (even if rebooked as a new meeting)
    Note over P: sending to withdrawn, nothing delivered
  end
  M->>O: held, occurrence met, counts once
```
