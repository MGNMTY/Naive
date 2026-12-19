# C4 Meetings and scheduling

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one scheduling, occurrence, and meeting lifecycle model tied to relationship obligations), FD3 (person-only authority over proposing meetings, approving pre-meeting deliveries, and moving meeting and agenda-item states) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: [TLA+](ref:tla-plus) models in [models/meetings/](models/meetings/) (12 configs verified: `Meeting.cfg`, `MeetingSend.cfg`, and `MeetingWalk.cfg` hold; all 9 bug configs break their named invariants) |
| Evidence | [models/meetings/](models/meetings/), [kinds/meeting.json](kinds/meeting.json), [kinds/meeting-agenda-item.json](kinds/meeting-agenda-item.json) |
| Encoded as schema | partly (`meeting` and `meeting-agenda-item` schemas built; scheduling states and cadence unencoded) |
| Implemented | partly: the `meeting` and `meeting-agenda-item` kinds (section 6.4); the scheduling states, cadence, solver and send are not built |
| Sources | 4 1. Goal; 4 3. Prior art; 4 4. First principles: three times, three lists; 4 5. The solver (code); 4 6. Lifecycles; 4 7. Runtime view: the quarterly investor meeting |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and relationship owners | Ensuring recurring investor, board, customer, and team meetings happen inside their obligated windows, offering ranked slots without handing calendar control to agents, and never sending stale or misbound pre-read packets. |
| Function leads (Finance, Operations, Human capital, External relationships) | Producing requested pre-meeting documents via [B8](../B8-inputs-import-fail-request/README.md) requests, keeping asks, offers, and internal briefings strictly separated, and owning `meeting-cadence` records under T8. |
| Builders of Naive | Reconciling the built `meeting` and `meeting-agenda-item` kinds with the full scheduling statechart, implementing the pure-code slot solver, and binding pre-meeting sends to one specific meeting id. |
| Auditors | Verifying via [TLA+](ref:tla-plus) that at most one held meeting counts per occurrence, missed occurrences never fail silently, and only a person proposes, approves, or moves a meeting. |

## Context

The entity of interest is the venture's meeting lifecycle, cadence obligations, pure-code scheduling solver, and pre-meeting delivery protocol. A meeting is planned, timed, prepared for and followed up by code: when it must happen (an obligation), when it may happen (a window), when it does happen (a booking), what each side asked for and what we will show, and what is sent beforehand. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and counterparts | Outside the box | Person-signed slot offers, iTIP or booking-link slot selections, pre-meeting delivery approvals, and meeting minutes or outcomes. |
| External calendar, conferencing, and mail tools | Outside the box | Free/busy data, video links, and outbound messages through [C5](../C5-channels-activities-conversations-identity-and-con/README.md) connections; Naive keeps no calendar of its own. |
| Relationships and engagements ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) | Inside the box | Round goals on meeting agendas, missed-occurrence overdue causes on relationships, and per-round meeting nodes. |
| Documents and channels ([B9](../B9-documents-and-snapshots/README.md), [C5](../C5-channels-activities-conversations-identity-and-con/README.md)) | Inside the box | Offer documents on the B9 ladder, inbound asks and obligations, and pre-meeting delivery nodes bound to one meeting. |

## Black box

| Aspect | Specification |
|---|---|
| Purpose | Tie every meeting to the cadence obligation or engagement round it satisfies, rank available slots in pure code, separate asks, offers, and internal briefings, and guarantee pre-meeting deliveries go only to the exact approved meeting. |
| Function | Manage `meeting-cadence` rules (RFC 5545 RRULE plus window), typed scheduling windows, pure-code slot ranking, `meeting` and `meeting-agenda-item` lifecycles, derived cadence occurrences (`due`, `met`, `missed`), and meeting-bound pre-meeting deliveries. |
| Authority | Only a person proposes a meeting, confirms a parsed window, approves or re-approves a pre-meeting delivery, calls, starts, closes, or abandons a meeting, or moves an agenda item. Agents draft slots, agendas, briefings, and documents. |
| Behavior | Scheduling meetings move `proposed -> booked -> held` (with `booked -> proposed` reschedule and `proposed|booked -> cancelled`). Built execution kinds move `planned -> open -> closed|abandoned` and agenda items `pending <-> skipped|handed-off -> done`. Pre-meeting deliveries go `stale` if any input changes and `withdrawn` if the bound meeting cancels. |
| Structure | Three distinct times (cadence, window, booking) and three unmixed lists (asks, offers, internal briefing). Booking state lives on the meeting only; cadence occurrence state is derived on read and never stored. |
| Derivation | Cadence occurrence status (`due`, `met`, `missed`) is derived from linked meetings and window bounds; ranked candidate slots are pure functions of window, duration, free/busy, weights, and location. |
| Effects | Missed occurrences raise an overdue cause on the relationship ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)); pre-meeting asks spawn [B8](../B8-inputs-import-fail-request/README.md) requests to owning functions; approved sends log an idempotent outbound intent before calling the channel connection. |
| Observation | Verified by three [TLA+](ref:tla-plus) models (`Meeting.tla`, 292 states; `MeetingSend.tla`; `MeetingWalk.tla`, 276 states) across 12 configs plus built kind contracts and record-door tests. |

## White box

| Aspect | Realization |
|---|---|
| Purpose | Realized by built kind contracts ([kinds/meeting.json](kinds/meeting.json), [kinds/meeting-agenda-item.json](kinds/meeting-agenda-item.json)) and three formal models in [models/meetings/](models/meetings/). |
| Function | Built execution kinds map to `C4:meeting` and `C4:meeting-agenda-item`; pure RRULE evaluation and slot solver bind in [D5](../D5-other-effect-modules/README.md); natural-language window parsing and transcription bind in [D3](../D3-models-and-ai/README.md); timed sends bind in [D4](../D4-durability-cluster-and-workers/README.md). |
| Authority | Person-only event rules are declared in [kinds/meeting.json](kinds/meeting.json) and [kinds/meeting-agenda-item.json](kinds/meeting-agenda-item.json) and enforced at the router door (`B12:permission`); agent writes are held as drafts. |
| Behavior | Full scheduling and binding rules live in [models/meetings/Meeting.tla](models/meetings/Meeting.tla) and [models/meetings/MeetingSend.tla](models/meetings/MeetingSend.tla); built meeting and agenda-item walks live in [models/meetings/MeetingWalk.tla](models/meetings/MeetingWalk.tla). |
| Structure | `meeting-cadence` is owned by the relationship's function (External relationships for investors, Human capital for one-on-ones, venture for `C1:board-meeting` under E4); offers use `B9:document`; asks and deliveries use [C5](../C5-channels-activities-conversations-identity-and-con/README.md). |
| Derivation | Occurrence derivation (`due`, `met`, `missed`) is defined in [models/meetings/Meeting.tla](models/meetings/Meeting.tla); slot ranking is pure arithmetic and date math in [D5](../D5-other-effect-modules/README.md) with zero model calls. |
| Effects | Pre-meeting asks generate `B8:request` nodes; calendar free/busy, conferencing links, and email delivery execute through `C5:connection`; timed send durability and intent journaling bind in [D4](../D4-durability-cluster-and-workers/README.md). |
| Observation | TLC model checks on [models/meetings/Meeting.cfg](models/meetings/Meeting.cfg), [models/meetings/MeetingSend.cfg](models/meetings/MeetingSend.cfg), and [models/meetings/MeetingWalk.cfg](models/meetings/MeetingWalk.cfg), plus tests in `packages/naive/src/interfaces/tests/record-door-test.ts` and `packages/naive/src/engine/generators/generators-test.ts`. |

### 3. Prior art (references)

| Kind | Products | What we take | What none of them do |
|---|---|---|---|
| Booking links | Calendly, Cal.com (open source), SavvyCal | the counterpart picks from offered slots; reminders and files before | tie a meeting to the obligation it meets |
| Calendar solvers | Reclaim, Motion, Clockwise | ranked slots from hard constraints and soft preferences | know why a meeting must happen |
| Sales sequences | HubSpot Sequences, Outreach, Salesloft | timed steps that stop on reply | separate what they asked for from what we offer |
| Board portals | Diligent, BoardEffect, OnBoard | quarterly cadence, board pack, pre-read deadline, minutes, action items | live in the same graph as the cap table and goals |
| Investor updates, document sharing | Visible, Carta, DocSend, Papermark | scheduled updates, revocable access; view tracking only opt-in and disclosed, and only as a source signal (decided 04:30Z) | cite the records a document was built from |
| Standards | iCalendar RRULE (RFC 5545), iTIP request, counter, cancel (RFC 5546), iMIP (RFC 6047), CalDAV free/busy (RFC 6638), availability (RFC 7953), locations and participants (RFC 9073) | the data shapes: Naive speaks these, never a vendor's format | |

### 4. First principles: three times, three lists

A meeting has three different times, which today's `meeting` record collapses into none:

1. Cadence: a meeting must happen, with a cadence and a window ("4 per year, within 15 days after each quarter ends"). It usually comes from an authority (a signed investor rights agreement, a board charter, a team rhythm a person set). Record type `meeting-cadence` (the RFC 5545 recurrence it holds), owned by the relationship's function, citing the agreement it comes from (decided 2026-12-14 04:30Z): External relationships for investors, Human capital for one-on-ones, the venture for the board (board-meeting is the venture's, [C1](../C1-the-venture-and-the-13-functions/README.md) E4) (confirmed by Torian 04:32Z). Cadence as an iCalendar RRULE plus a window, evaluated in pure code with time zones ([D5](../D5-other-effect-modules/README.md)).
2. Window: when it may happen, for one occurrence. From an obligation, or read from words ("sometime next month") by a model generating a typed `{ from, to, duration, timezone }` ([D3](../D3-models-and-ai/README.md)), which a person confirms.
3. Booking: the time agreed, with a location (RFC 9073 VLOCATION: a place, or a video link from a connection).

And three lists, which must never mix:

1. Asks (what they asked of us): each ask is an ask node ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)), open until answered or fulfilled, with a due time (before the meeting by default). "Send us your cap table" becomes an ask; Finance produces the cap table through a B8 request. What we promise in return is an obligation node (C5).
2. Offers (what we will show): documents and presentations we choose, each a document kind on the ladder (reading copy before slides before live; [B9](../B9-documents-and-snapshots/README.md)).
3. Briefing (for our side only): who they are, the relationship's history, the goals of this round ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)), open asks both ways. Never sent.

New asks made during the meeting are captured from the minutes or transcript (transcription, [D3](../D3-models-and-ai/README.md)) as proposed asks; a person accepts each.

### 5. The solver (code)

A pure function ranks slots from a window, a duration, our free/busy, theirs when known, preferences and a location. Its signature is in [D5](../D5-other-effect-modules/README.md).

- Hard constraints: inside the window; both sides free where theirs is known; the duration fits; inside each attendee's working hours in their own time zone; travel time around a physical location.
- Soft preferences (weights, priors a person replaces): mornings, no Mondays, near other meetings with the same party, keep focus blocks.
- Ours comes from free/busy through the calendar connection. Theirs is usually unknown, so we offer the top slots and they choose (iTIP request, or a Cal.com link built from the same slots). When theirs is known (a shared calendar, an internal team), the solver intersects both. By default the times are offered by an invite; a booking link is set per role (decided 04:30Z). Ours is only the founder's calendar; Naive keeps no calendar of its own (decided 05:08Z).
- Worked case: window 2027-01-01 to 2027-01-15, 45 minutes, founder free 9 to 12 CT, investor in ET known busy Jan 4 and 5. Output: Jan 6 10:00 CT, Jan 7 9:30 CT, Jan 8 10:00 CT, ranked by the mornings preference. Arithmetic and dates only; no model.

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

The pre-meeting send is a delivery node ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)) with a send time, bound to the one meeting it was approved for.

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

### 6.4 The meeting as built, and its agenda items

The `meeting` record is built today, with two node kinds generated from the transitions block of `meeting.schema.json` (EE-200, EE-305). The `meeting` kind is the record's own status. The `meeting-agenda-item` kind is the status of each item in `agenda[]`, and each item is its own node. The build contracts are [the meeting contract](kinds/meeting.json) and [the agenda item contract](kinds/meeting-agenda-item.json).

```mermaid
stateDiagram-v2
  [*] --> planned: call (person)
  planned --> open: start (person)
  open --> closed: close, with an outcome (person)
  open --> abandoned: abandon (person)
  closed --> [*]
  abandoned --> [*]
```

```mermaid
stateDiagram-v2
  state "handed-off" as handed_off
  [*] --> pending: add (person)
  pending --> done: do (person)
  skipped --> done: do (person)
  handed_off --> done: do (person)
  pending --> skipped: skip (person)
  handed_off --> skipped: skip (person)
  pending --> handed_off: hand-off (person)
  skipped --> handed_off: hand-off (person)
  skipped --> pending: revisit (person)
  handed_off --> pending: revisit (person)
  done --> [*]
```

By design, only a person fires any event of either kind. When an agent writes a meeting move or an agenda item move, the router holds the whole write as a draft. The record stays as stored until a person accepts the draft. The schema refuses a closed meeting that has a pending item or no outcome.

- **Not built:** the code still opens `call`, `start` and the five agenda item events to anyone, so an agent's write moves the record today; narrowing them to a person is one build for every kind, owned by the build-contract tracker.

The built kinds hold none of the scheduling of 6.1. `planned` covers both proposed and booked, `open` and `closed` together are held, and `abandoned` is the nearest state to cancelled. Not built: the proposed, booked and cancelled states on the meeting, its link to a cadence occurrence, and its location.

Not built: a guard that reads the meeting's status before an agenda item moves. Today an item can move while its meeting is planned, and a skipped item can still be done after the meeting closes or is abandoned.

Not built: a base version on a meeting write, so two writers' edits of fields other than the status are last write wins.

## Relationships

Declared graph dependencies live in [interface.json](interface.json):

- **Uses (graph members):** `B8:request` (requesting pre-meeting documents from owning functions), `B9:document` (offer documents on the document ladder), `B12:permission` (person-only door checks on meeting and agenda-item events), `C1:board-meeting` (venture-owned board meeting cadence under E4), and `C5:connection` (external calendar free/busy, conferencing links, and outbound mail delivery).
- **Off-graph rules:** [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) (engagement round goals on agendas and missed-occurrence overdue causes on relationships).
- **Binding pointers:** [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md), and [D5](../D5-other-effect-modules/README.md).

## Runtime views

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

### 7.1 Runtime view: a meeting with a function's agent (design)

Trigger: the founder calls a weekly review with the Operations agent. Actors: the founder (person, outside), the Operations agent, and the router's record door. The sender build adds it to the [record door test](../../../packages/naive/src/interfaces/tests/record-door-test.ts).

1. The agent drafts the meeting with one agenda item and writes it. The door holds the write as a draft, and no meeting exists yet. This is the step that breaks `OnlyPersonMovesTheMeeting` in `MeetingWalkBugAgentMoves`.
2. The founder writes the meeting: none to planned, and the item none to pending.
3. The founder opens it: planned to open. The agent's earlier attempt to open it was held.
4. The agent writes the meeting as closed. The door holds the write, and the meeting stays open.
5. The founder skips the item, then works it: pending to skipped to done. A write that sends a done item back to pending is refused.
6. The agent adds a second item, and the door holds the write. The founder adds the item, works it and closes the meeting with its outcome: open to closed.
7. A write that reopens the meeting is refused for the founder too, because closed is final.

Failure path (the TLC bug path of `MeetingWalkBugPendingAtClose`): after the close, a write adds a pending item to the closed meeting. The schema refuses the write, so a closed meeting never has a pending item (fixture: the [generators test](../../../packages/naive/src/engine/generators/generators-test.ts)).

## Models

All three models live in [models/meetings/](models/meetings/):

1. **[Meeting.tla](models/meetings/Meeting.tla)** (one cadence occurrence, up to two meetings for it, and one send; occurrence derived):

| Config | Change | Result |
|---|---|---|
| `Meeting.cfg` | the design | Holds (292 states): `CountsOnce`, `SentToTheMeetingApproved`, `OnlyPersonProposes`, `NoSilentMiss`. |
| `MeetingBugCheckAnyBooking.cfg` | delivery checks only that some meeting is booked | Breaks `SentToTheMeetingApproved` in 8 steps (cancel m2, rebook m1, old approved packet delivers to m1). |
| `MeetingBugSilentMiss.cfg` | a miss raises nothing | Breaks `NoSilentMiss`. |
| `MeetingBugAgentProposes.cfg` | an agent sends slots | Breaks `OnlyPersonProposes`. |

2. **[MeetingSend.tla](models/meetings/MeetingSend.tla)** (pre-meeting send rules):
   - `MeetingSend.cfg` holds via `tla.ts` (`SentOnce`, `SentWhatWasApproved`, `OnlyPersonApproves`).
   - Its four bug configs (`SendAgentApproves.cfg` breaks `OnlyPersonApproves` in 5 states; `SendCancelled.cfg` breaks `SentWhatWasApproved` in 23 states; `SendLogAfter.cfg` breaks `SentOnce` in 31 states; `SendStale.cfg` breaks `SentWhatWasApproved` in 25 states) pass direct TLC against `MeetingSend.tla`; note that `tla.ts` cannot auto-match their `Send*` prefix to `MeetingSend.tla` until renamed to `MeetingSendBug*.cfg`.

3. **[MeetingWalk.tla](models/meetings/MeetingWalk.tla)** (built meeting and two agenda items):

| Config | Change | Result |
|---|---|---|
| `MeetingWalk.cfg` | the built kinds | Holds (276 distinct states): `OnlyPersonMovesTheMeeting`, `ClosedLeavesNoPendingItem`. |
| `MeetingWalkBugAgentMoves.cfg` | an agent's write moves the record | Breaks `OnlyPersonMovesTheMeeting` in 1 step. |
| `MeetingWalkBugPendingAtClose.cfg` | schema allows a pending item on a closed meeting | Breaks `ClosedLeavesNoPendingItem` in 4 steps. |

## Quality

| Property | Target | How enforced |
|---|---|---|
| Send integrity | Pre-meeting packet delivered at most once, with exact approved bytes, to the exact booked meeting | Intent journal with idempotency key, hash check, and meeting-id binding (`Meeting.tla` and `MeetingSend.tla`). |
| Deterministic scheduling | Slot ranking uses arithmetic and time-zone rules only, never an LLM | Pure solver function in [D5](../D5-other-effect-modules/README.md). |
| Authority safety | Agents never propose slots, approve sends, or move meeting or agenda states | Door checks (`B12:permission`) verified by `OnlyPersonProposes`, `OnlyPersonApproves`, and `OnlyPersonMovesTheMeeting`. |
| Zero silent misses | Every missed cadence window raises an overdue cause on the relationship | Derived occurrence rules verified by `NoSilentMiss`. |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) (architecture description viewpoint and stakeholder concerns).
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) (system lifecycle stage: design definition).
- [arc42](ref:arc42) (context, black box, white box, runtime views, quality, decisions).
- [TLA+](ref:tla-plus) (formal lifecycle and pre-meeting send verification).
- Domain wire and recurrence standards (not yet in the standards catalog): iCalendar RRULE (RFC 5545), iTIP (RFC 5546), iMIP (RFC 6047), CalDAV free/busy (RFC 6638), availability (RFC 7953), and locations and participants (RFC 9073).

## Decisions

- **2026-12-14 03:43Z (Torian):** Quarterly investor meetings are cadence obligations with windows; natural-language windows become availability searches; pre-meeting documents deliver on a set schedule.
- **2026-12-14 04:30Z (Torian):** `meeting-cadence` is owned by the relationship's function citing its authority agreement; default slot offer is an invite (booking link per role); document view tracking is opt-in, disclosed, and source-signal only.
- **2026-12-14 05:08Z (Torian):** Free/busy reads the founder's external calendar only; Naive keeps no calendar of its own.
- **2026-12-15 04:32Z & 14:51Z (Torian):** Booking state lives on the meeting only (occurrence is derived); pre-meeting send is a [C5](../C5-channels-activities-conversations-identity-and-con/README.md) delivery bound to one meeting; board meetings are venture-owned under E4.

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
| 7 | answered | [Models](#models): model Meeting and its three bug paths; [6.4](#64-the-meeting-as-built-and-its-agenda-items): the built kinds, checked by a second model |
| 8 | answered | [section 5](#5-the-solver-code): the solver is code and calls no model |
| 9 | answered | [6.2](#62-the-pre-meeting-send-a-delivery): a person approves exact bytes, recipient, channel and time |
| 10 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): a rescheduled meeting stays the same meeting |
| 11 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): a cancelled meeting leaves the occurrence due, and the bound send goes withdrawn ([6.2](#62-the-pre-meeting-send-a-delivery)) |
| 12 | answered | [6.4](#64-the-meeting-as-built-and-its-agenda-items): only a person proposes, approves a send, or moves a meeting or agenda item |

## Open work

- **Owner build-contract tracker:** Narrow `call`, `start`, and the five `meeting-agenda-item` events from `anyone` to `person` under EE-348.
- **Owner F-master:** Extend `meeting` with scheduling states (`proposed`, `booked`, `cancelled`), cadence occurrence link, and RFC 9073 location, plus add the meeting-status guard on agenda-item moves and optimistic base-version locking on meeting writes.
- **Owner F-master:** Implement `meeting-cadence` (RFC 5545 RRULE evaluation), the pure-code scheduling solver ([D5](../D5-other-effect-modules/README.md)), the durable pre-meeting delivery program ([D4](../D4-durability-cluster-and-workers/README.md)), and close Gap 1 (cadence changed while meetings are booked).
- **Owner F-master:** Rename `SendAgentApproves.cfg`, `SendCancelled.cfg`, `SendLogAfter.cfg`, and `SendStale.cfg` to `MeetingSendBug*.cfg` so `packages/daedalus/scripts/tla.ts` auto-resolves `MeetingSend.tla`.
