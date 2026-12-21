# Runtime view: the quarterly investor meeting

Up: [C4 Meetings and scheduling](README.md)

Moved word for word from section Runtime views (subsection 7) of [C4 Meetings and scheduling](README.md) to keep the view README under 32 KB.

### 7. Runtime view: the quarterly investor meeting

Trigger: the clock passes the end of Q4; the obligation `investor-acme-quarterly` (4 per year, within 15 days after quarter end, cited from the side letter) generates its occurrence. Actors: founder and investor (outside), Finance function agent, the scheduling solver, the send program. Runs on the hosted Naive platform, reached through the founder's harness; calendar and mail are outside, through connections.

1. The clock enters the window: occurrence acme-2027-q1 is due (derived). The relationship acme (investor) is engaged.
2. The solver reads the founder's free/busy (calendar connection, free/busy only) and ranks slots in the window. Nothing is sent.
3. An agent drafts the slot email; the founder approves and sends it (person): meeting m-2027-q1 none to proposed. An agent's send is refused.
4. The investor picks a slot (iTIP reply or the booking link): meeting m-2027-q1 proposed to booked, location a video link from the conferencing connection.
5. The investor's reply arrives through the door as an activity ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)). The judge finds two asks, "updated cap table and runway"; they become ask nodes, due one day before (open above the judge's line, C5). Finance gets a B8 request for each document. Our offers: the quarterly update (document kind `board-update`) and a product demo deck. The briefing is drafted for the founder only.
6. Finance produces the cap table and runway documents from records (each section cites its records). The founder approves the send: message, three documents, investor's email via the mail connection, at 9:00 two days before. Send: drafted to approved, bound to meeting m-2027-q1.
7. An agent revises the runway figure after a new expense: the runway document moves, the send goes approved to stale. The founder approves again.
8. The timer fires: intent logged, versions and the bound meeting checked, delivered: sending to sent. The asks are fulfilled.
9. The meeting is held; new asks from the transcript become proposed ask nodes; the occurrence is met and counts once.

Failure path (the TLC bug path of `MeetingBugCheckAnyBooking`): at step 8 the investor cancels after the intent is logged, and books a new time before delivery runs. Delivery checks the meeting the send was approved for, finds it cancelled, and withdraws the send. Nothing goes out. The occurrence stays due, the new meeting needs its own approved send, and if the window passes with nothing held the occurrence is missed and the relationship gets an overdue cause.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant I as Investor
    participant Cal as Calendar
    participant Mail as Mail
  end
  box Inside the box
    participant O as Occurrence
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
  Note over O,P: not built: cadence, solver, meeting states, send program
```
