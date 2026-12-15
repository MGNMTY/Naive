# C4 Meetings and scheduling

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis |
| Evidence | models/meetings |
| Encoded as schema | no |
| Implemented | no |
| Sources | 4 1. Goal; 4 3. Prior art; 4 4. First principles: three times, three lists; 4 5. The solver (code); 4 6. Lifecycles; 4 7. Runtime view: the quarterly investor meeting |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## 1. Goal

A meeting is planned, timed, prepared for and followed up by code: when it must happen (an obligation), when it may happen (a window), when it does happen (a booking), what each side asked for and what we will show, and what is sent beforehand. Torian, 2026-12-14 03:43Z: quarterly investor meetings as a record that a meeting must happen so many times a year; "sometime next month" becomes a search across both sides' availability; documents and messages delivered before the meeting at a time we set, by email or another channel.

## 3. Prior art (references)

| Kind | Products | What we take | What none of them do |
|---|---|---|---|
| Booking links | Calendly, Cal.com (open source), SavvyCal | the counterpart picks from offered slots; reminders and files before | tie a meeting to the obligation it meets |
| Calendar solvers | Reclaim, Motion, Clockwise | ranked slots from hard constraints and soft preferences | know why a meeting must happen |
| Sales sequences | HubSpot Sequences, Outreach, Salesloft | timed steps that stop on reply | separate what they asked for from what we offer |
| Board portals | Diligent, BoardEffect, OnBoard | quarterly cadence, board pack, pre-read deadline, minutes, action items | live in the same graph as the cap table and goals |
| Investor updates, document sharing | Visible, Carta, DocSend, Papermark | scheduled updates, revocable access; view tracking only opt-in and disclosed, and only as a source signal (decided 04:30Z) | cite the records a document was built from |
| Standards | iCalendar RRULE (RFC 5545), iTIP request, counter, cancel (RFC 5546), iMIP (RFC 6047), CalDAV free/busy (RFC 6638), availability (RFC 7953), locations and participants (RFC 9073) | the data shapes: Naive speaks these, never a vendor's format | |

## 4. First principles: three times, three lists

A meeting has three different times, which today's `meeting` record collapses into none:

1. Cadence: a meeting must happen, with a cadence and a window ("4 per year, within 15 days after each quarter ends"). It usually comes from an authority (a signed investor rights agreement, a board charter, a team rhythm a person set). Record type `meeting-cadence` (the RFC 5545 recurrence it holds), owned by the relationship's function, citing the agreement it comes from (decided 2026-12-14 04:30Z): External relationships for investors, Human capital for one-on-ones, the venture for the board (board-meeting is the venture's, [C1](../C1-the-venture-and-the-13-functions/README.md) E4) (confirmed by Torian 04:32Z). Cadence as an iCalendar RRULE plus a window, evaluated in pure code with time zones. A cron expression cannot say "within 15 days after the quarter", so the RRULE is the data and code evaluates it ([D5](../D5-other-effect-modules/README.md)).
2. Window: when it may happen, for one occurrence. From an obligation, or read from words ("sometime next month") by a model generating a typed `{ from, to, duration, timezone }` ([D3](../D3-models-and-ai/README.md)), which a person confirms.
3. Booking: the time agreed, with a location (RFC 9073 VLOCATION: a place, or a video link from a connection).

And three lists, which must never mix:

1. Asks (what they asked of us): each ask is an ask node ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)): open until answered or fulfilled, with a due time (before the meeting by default). "Send us your cap table" becomes an ask; the cap table document kind is what fulfils it, and Finance produces it through a B8 request. What we promise in return is an obligation node (C5).
2. Offers (what we will show): documents and presentations we choose, each a document kind on the ladder (reading copy before slides before live; [B9](../B9-documents-and-snapshots/README.md)).
3. Briefing (for our side only): who they are, the relationship's history, the goals of this round ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) part 10), open asks both ways. Never sent.

New asks made during the meeting are captured from the minutes or transcript (transcription, [D3](../D3-models-and-ai/README.md)) as proposed asks; a person accepts each.

## 5. The solver (code)

A pure function ranks slots from a window, a duration, our free/busy, theirs when known, preferences and a location. Its signature is in [D5](../D5-other-effect-modules/README.md).

- Hard constraints: inside the window; both sides free where theirs is known; the duration fits; inside each attendee's working hours in their own time zone; travel time around a physical location.
- Soft preferences (weights, priors a person replaces): mornings, no Mondays, near other meetings with the same party, keep focus blocks.
- Ours comes from free/busy through the calendar connection. Theirs is usually unknown, so we offer the top slots and they choose (iTIP request, or a Cal.com link built from the same slots). When theirs is known (a shared calendar, an internal team), the solver intersects both. By default the times are offered by an invite; a booking link is set per role (decided 04:30Z). Ours is only the founder's calendar; Naive keeps no calendar of its own (decided 05:08Z).
- Worked case: window 2027-01-01 to 2027-01-15, 45 minutes, founder free 9 to 12 CT, investor in ET known busy Jan 4 and 5. Output: Jan 6 10:00 CT, Jan 7 9:30 CT, Jan 8 10:00 CT, ranked by the mornings preference. Arithmetic and dates only; no model.

## 6. Lifecycles

### 6.1 The meeting, and the occurrence derived from it

Booking state lives on the meeting only. The occurrence of a cadence is derived from the meetings linked to it and is never stored.

```mermaid
stateDiagram-v2
  [*] --> proposed: slots sent (person)
  proposed --> booked: counterpart accepts
  booked --> proposed: reschedule (same meeting)
  booked --> held: meeting closed with evidence
  proposed --> cancelled: either side cancels, or the window closes
  booked --> cancelled: either side cancels, or the window closes
  held --> [*]
  cancelled --> [*]
```

| Occurrence (derived) | When |
|---|---|
| due | inside the window, and no meeting linked to it is held |
| met | one linked meeting is held |
| missed | the window has passed with no linked meeting held |

A cancelled meeting leaves the occurrence due, so a new meeting can be proposed for it. A missed occurrence raises an overdue cause on the relationship ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)), never a silent state. A rescheduled meeting stays the same meeting, so it counts once.

### 6.2 The pre-meeting send (a delivery)

The pre-meeting send is a delivery node ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)) with a send time. It is bound to the one meeting it was approved for.

```mermaid
stateDiagram-v2
  [*] --> drafted
  drafted --> approved: person approves exact bytes, recipient, channel, time
  approved --> stale: any document or the message changes
  stale --> approved: person approves again
  approved --> sending: timer fires (intent logged first)
  sending --> sent: delivered via the channel connection, the same meeting still booked
  sending --> withdrawn: that meeting cancelled before delivery
  drafted --> withdrawn: meeting cancelled
  approved --> withdrawn: meeting cancelled
  stale --> withdrawn: meeting cancelled
  sent --> [*]
  withdrawn --> [*]
```

Runs as a durable program: a timed delivery at the send time ([D4](../D4-durability-cluster-and-workers/README.md): a `Send` message with a delivery time on the business's entity), then a step that logs the intent (the outbound journal line with an idempotency key), checks again that the bytes are the approved ones and that the meeting it was approved for is still booked, then sends through the channel connection. A restart reads the journal and never sends twice.

### 6.3 Model check (TLC, pstack statechart)

Model: `models/meetings/Meeting.tla`. One cadence occurrence, up to two meetings for it, and one send. The occurrence is derived. Invariants: `CountsOnce` (at most one held meeting counts), `SentToTheMeetingApproved` (a send is delivered only to the meeting it was approved for), `OnlyPersonProposes`, `NoSilentMiss`.

| Config | Change | Result |
|---|---|---|
| `Meeting.cfg` | the design | no error, 292 states |
| `MeetingBugCheckAnyBooking.cfg` | delivery checks only that some meeting is booked | `SentToTheMeetingApproved` breaks in 8 steps: propose, book m2, approve, send time, cancel, propose m1, book m1, deliver |
| `MeetingBugSilentMiss.cfg` | a miss raises nothing | `NoSilentMiss` breaks |
| `MeetingBugAgentProposes.cfg` | an agent sends slots | `OnlyPersonProposes` breaks |

The send's own rules keep their model, `MeetingSend.tla`: `SentOnce`, `SentWhatWasApproved`, `OnlyPersonApproves`, each with its bug config (`SendStale`, `SendLogAfter`, `SendCancelled`, `SendAgentApproves`).

The first bug path above is a design bug the earlier models could not see, because `Occurrence.tla` had no cancel step. The earlier rule rechecked that "the meeting is still booked". After a cancel and a new booking, that check passes, and bytes approved for the old time go to the new meeting. The fix binds the send to its meeting. That path is the runtime view's failure scenario.

## 7. Runtime view: the quarterly investor meeting

Trigger: the clock passes the end of Q4; the obligation `investor-acme-quarterly` (4 per year, within 15 days after quarter end, cited from the side letter) generates its occurrence. Actors: founder and investor (outside), Finance function agent, the scheduling solver, the send program. Runs on the Naive platform, on the founder's laptop through the harness or hosted; calendar and mail are outside, through connections.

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

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | not built (owner F-master): a cadence that changes while meetings for it are booked |
| 2 | answered | [6.2](#62-the-pre-meeting-send-a-delivery): a delivery whose inputs change goes stale and needs a new approval |
| 3 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): a cadence makes occurrences due; only a person proposes a meeting (`OnlyPersonProposes`) |
| 4 | answered | [6.2](#62-the-pre-meeting-send-a-delivery): documents come from their owners through B8 requests |
| 5 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): a missed occurrence raises (`NoSilentMiss`) |
| 6 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): at most one held meeting counts (`CountsOnce`) |
| 7 | answered | [6.3](#63-model-check-tlc-pstack-statechart): model Meeting and its three bug paths |
| 8 | answered | [section 5](#5-the-solver-code): the solver is code and calls no model |
| 9 | answered | [6.2](#62-the-pre-meeting-send-a-delivery): the send is held until a person approves, and is bound to its meeting (`SentToTheMeetingApproved`) |
| 10 | answered | [6.3](#63-model-check-tlc-pstack-statechart): two meetings for one occurrence, and only one counts |
| 11 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): the cancelled state; 6.2: a send for a cancelled meeting is withdrawn |
| 12 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it) and section 7: only a person proposes, books or approves |

## Folded out of this view
- Obligation owner: "Finance for investors, Governance for the board" is replaced by the decided rule, owner = the relationship's function citing the agreement (04:30Z); examples: investor to External relationships, board to the venture, one-on-ones to Human capital (confirmed by Torian 04:32Z). "Governance" is not one of the 13 functions.
- Decided 04:30Z: times offered by invite by default, booking link per role; open tracking opt-in, disclosed, a source signal only. Decided 05:08Z: founder's calendar only.
- The send program's binding changed: `DurableClock.sleep` plus `Activity` is superseded by D4's timed `Send` message on the business entity (03:21Z), which also rechecks at delivery. The rule (log intent, recheck bytes and booking, never send twice) is unchanged.
- Effect names (`DateTime`, `Cron`, `LanguageModel.generateObject`, `TranscriptionModel`) now point to D3 and D5.
- Section references now point to views; "hosted" is the Naive platform.

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- Booking state moved off the occurrence: the meeting holds proposed, booked, held and cancelled; the occurrence is derived (due, met, missed). Two statecharts had held the same booking.
- `meeting-obligation` renamed `meeting-cadence`: "obligation" names the C5 kind (a promise open until delivered).
- Asks are C5 ask nodes (C5's inbound "request" node, renamed so it does not share a name with the B8 request).
- The send is a C5 delivery with a send time, bound to its meeting. New model `Meeting.tla` (replaces `Occurrence.tla`) finds the rebooking bug in 8 steps; the fix holds over 292 states.
- Runtime step 5: the investor's asks enter through the door, not straight to Finance.
- `rankSlots(...)`, `meeting-memory.ts` and "Nouls" moved out (binding: D5, D3).
