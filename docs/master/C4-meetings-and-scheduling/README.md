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
| Function leads (Finance, Operations, Human capital, External relationships) | Producing requested pre-meeting documents via [B8](../B8-inputs-import-fail-request/README.md) requests, keeping asks, offers, and internal briefings strictly separated, and owning `meeting-cadence` records. |
| Builders of Naive | Reconciling the built `meeting` and `meeting-agenda-item` kinds with the full scheduling statechart, implementing the pure-code slot solver, and binding pre-meeting sends to one specific meeting id. |
| Auditors | Verifying via [TLA+](ref:tla-plus) that at most one held meeting counts per occurrence, missed occurrences never fail silently, and only a person proposes, approves, or moves a meeting. |

## Context

The entity of interest is the venture's meeting lifecycle, cadence obligations, pure-code scheduling solver, and pre-meeting delivery protocol. A meeting is planned, timed, prepared for and followed up by code: when it must happen (an obligation), when it may happen (a window), when it does happen (a booking), what each side asked for and what we will show, and what is sent beforehand. Torian, 2026-12-14 03:43Z: quarterly investor meetings as a record that a meeting must happen so many times a year; "sometime next month" becomes a search across both sides' availability; documents and messages delivered before the meeting at a time we set, by email or another channel. Its neighbours:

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
| Authority | Only a person proposes a meeting, confirms a parsed window, approves or re-approves a pre-meeting delivery, calls, starts, closes, or abandons a meeting, or moves an agenda item. Agents draft slots, agendas, briefings, and documents. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). |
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
| Observation | TLC model checks on [models/meetings/Meeting.cfg](models/meetings/Meeting.cfg), [models/meetings/MeetingSend.cfg](models/meetings/MeetingSend.cfg), and [models/meetings/MeetingWalk.cfg](models/meetings/MeetingWalk.cfg), plus tests in the record-door tests and the generator tests. |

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

1. Cadence: a meeting must happen, with a cadence and a window ("4 per year, within 15 days after each quarter ends"). It usually comes from an authority (a signed investor rights agreement, a board charter, a team rhythm a person set). Record type `meeting-cadence` (the RFC 5545 recurrence it holds), owned by the relationship's function, citing the agreement it comes from (decided 2026-12-14 04:30Z): External relationships for investors, Human capital for one-on-ones, the venture for the board (board-meeting is the venture's, [C1](../C1-the-venture-and-the-13-functions/README.md) E4) (confirmed by Torian 04:32Z). Cadence as an iCalendar RRULE plus a window, evaluated in pure code with time zones. A cron expression cannot say "within 15 days after the quarter", so the RRULE is the data and code evaluates it ([D5](../D5-other-effect-modules/README.md)).
2. Window: when it may happen, for one occurrence. From an obligation, or read from words ("sometime next month") by a model generating a typed `{ from, to, duration, timezone }` ([D3](../D3-models-and-ai/README.md)), which a person confirms.
3. Booking: the time agreed, with a location (RFC 9073 VLOCATION: a place, or a video link from a connection).

And three lists, which must never mix:

1. Asks (what they asked of us): each ask is an ask node ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)): open until answered or fulfilled, with a due time (before the meeting by default). "Send us your cap table" becomes an ask; the cap table document kind is what fulfils it, and Finance produces it through a B8 request. What we promise in return is an obligation node (C5).
2. Offers (what we will show): documents and presentations we choose, each a document kind on the ladder (reading copy before slides before live; [B9](../B9-documents-and-snapshots/README.md)).
3. Briefing (for our side only): who they are, the relationship's history, the goals of this round ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) part 10), open asks both ways. Never sent.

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

By design, only a person fires any event of either kind. When an agent writes a meeting move or an agenda item move, the router holds the whole write as a draft. The record stays as stored until a person accepts the draft. This follows section 7 and B12: an agent drafts the agenda, the result of an item or the outcome, and a person acts. The schema refuses a closed meeting that has a pending item or no outcome.

- **Not built:** the code still opens `call`, `start` and the five agenda item events to anyone, so an agent's write moves the record today; narrowing them to a person is one build for every kind, owned by the build-contract tracker.

The built kinds hold none of the scheduling of 6.1. `planned` covers both proposed and booked, `open` and `closed` together are held, and `abandoned` is the nearest state to cancelled. Not built: the proposed, booked and cancelled states on the meeting, its link to a cadence occurrence, and its location.

Not built: a guard that reads the meeting's status before an agenda item moves. Today an item can move while its meeting is planned, and a skipped item can still be done after the meeting closes or is abandoned.

Not built: a base version on a meeting write, so two writers' edits of fields other than the status are last write wins.

Model: [MeetingWalk](models/meetings/MeetingWalk.tla), one meeting with two agenda items, a person and an agent. Invariants: `OnlyPersonMovesTheMeeting` (every move of the meeting or an item was a person's) and `ClosedLeavesNoPendingItem`.

| Config | Change | Result |
|---|---|---|
| `MeetingWalk.cfg` | the built kinds | no error, 276 distinct states |
| `MeetingWalkBugAgentMoves.cfg` | an agent's write moves the record, as when the senders were anyone | `OnlyPersonMovesTheMeeting` breaks in 1 step: an agent calls a meeting |
| `MeetingWalkBugPendingAtClose.cfg` | the schema does not refuse a pending item on a closed meeting | `ClosedLeavesNoPendingItem` breaks in 4 steps: call, start, close, then add a pending item |

## Relationships

Declared graph dependencies live in [interface.json](interface.json):

- **Uses (graph members):** `B8:request` (requesting pre-meeting documents from owning functions), `B9:document` (offer documents on the document ladder), `B12:permission` (person-only door checks on meeting and agenda-item events), `C1:board-meeting` (venture-owned board meeting cadence under E4), and `C5:connection` (external calendar free/busy, conferencing links, and outbound mail delivery).
- **Off-graph rules:** [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md) (engagement round goals on agendas and missed-occurrence overdue causes on relationships).
- **Binding pointers:** [D3](../D3-models-and-ai/README.md), [D4](../D4-durability-cluster-and-workers/README.md), and [D5](../D5-other-effect-modules/README.md).

## Runtime views

### 7. Runtime view: the quarterly investor meeting

Moved word for word to [quarterly-investor-meeting.md](quarterly-investor-meeting.md) to keep this view README under 32 KB. Walks the quarterly investor meeting scenario including the rebooking bug path (`MeetingBugCheckAnyBooking.cfg`).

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

### 6.3 Model check (TLC, pstack statechart)

Model: [Meeting.tla](models/meetings/Meeting.tla). One cadence occurrence, up to two meetings for it, and one send. The occurrence is derived. Invariants: `CountsOnce` (at most one held meeting counts), `SentToTheMeetingApproved` (a send is delivered only to the meeting it was approved for), `OnlyPersonProposes`, `NoSilentMiss`.

| Config | Change | Result |
|---|---|---|
| `Meeting.cfg` | the design | no error, 292 states |
| `MeetingBugCheckAnyBooking.cfg` | delivery checks only that some meeting is booked | `SentToTheMeetingApproved` breaks in 8 steps: propose, book m2, approve, send time, cancel, propose m1, book m1, deliver |
| `MeetingBugSilentMiss.cfg` | a miss raises nothing | `NoSilentMiss` breaks |
| `MeetingBugAgentProposes.cfg` | an agent sends slots | `OnlyPersonProposes` breaks |

The send's own rules keep their model, `MeetingSend.tla`: `SentOnce`, `SentWhatWasApproved`, `OnlyPersonApproves`, each with its bug config (`SendStale`, `SendLogAfter`, `SendCancelled`, `SendAgentApproves`).

The first bug path above is a design bug the earlier models could not see, because `Occurrence.tla` had no cancel step. The earlier rule rechecked that "the meeting is still booked". After a cancel and a new booking, that check passes, and bytes approved for the old time go to the new meeting. The fix binds the send to its meeting. That path is the runtime view's failure scenario.

TLC runs of [MeetingSend.tla](models/meetings/MeetingSend.tla):

- `MeetingSend.cfg` holds via `tla.ts` (`SentOnce`, `SentWhatWasApproved`, `OnlyPersonApproves`).
- Its four bug configs (`SendAgentApproves.cfg` breaks `OnlyPersonApproves` in 5 states; `SendCancelled.cfg` breaks `SentWhatWasApproved` in 23 states; `SendLogAfter.cfg` breaks `SentOnce` in 31 states; `SendStale.cfg` breaks `SentWhatWasApproved` in 25 states) pass direct TLC against `MeetingSend.tla`; note that `tla.ts` cannot auto-match their `Send*` prefix to `MeetingSend.tla` until renamed to `MeetingSendBug*.cfg`.

The built kinds' model, MeetingWalk, is in [6.4](#64-the-meeting-as-built-and-its-agenda-items).

## Quality

| Property | Target | How enforced |
|---|---|---|
| Send integrity | Pre-meeting packet delivered at most once, with exact approved bytes, to the exact booked meeting | Intent journal with idempotency key, recheck of the approved bytes, and meeting-id binding (`Meeting.tla` and `MeetingSend.tla`). |
| Deterministic scheduling | Slot ranking uses arithmetic and time-zone rules only, never an LLM | Pure solver function in [D5](../D5-other-effect-modules/README.md). |
| Authority safety | Agents never propose slots, approve sends, or move meeting or agenda states | Door checks (`B12:permission`) verified by `OnlyPersonProposes`, `OnlyPersonApproves`, and `OnlyPersonMovesTheMeeting`. |
| Zero silent misses | Every missed cadence window raises an overdue cause on the relationship | Derived occurrence rules verified by `NoSilentMiss`. |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| C4-1 | Until the business sets limits (EE-542), only a person proposes or books a meeting, approves a pre-meeting send, or moves the built meeting or an agenda item. | model invariant | `Meeting.cfg`, `MeetingWalk.cfg`, `MeetingSend.cfg` |
| C4-2 | If a pre-meeting send is scheduled, then delivery logs intent first, rechecks bytes and active booking at send time, and never sends twice or sends for a cancelled meeting. | model invariant | `MeetingSend.cfg` |
| C4-3 | If a meeting is rebooked after a prior booking, then the derived occurrence reflects the current booking without silent misses or stale pending items at close. | model invariant | `Meeting.cfg`, `MeetingWalk.cfg` |
| C4-4 | Obligation owner is the relationship's function citing the agreement, and scheduling reads only the founder's calendar. | person's act | `B6:decision` (decided 2026-12-14 04:30Z, 05:08Z) |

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
- **04:32Z (confirmed by Torian):** the board meeting is the venture's ([C1](../C1-the-venture-and-the-13-functions/README.md) E4).
- **2026-12-15, group C review fixes verified by Torian 14:51Z:** booking state lives on the meeting only (the occurrence is derived); the pre-meeting send is a [C5](../C5-channels-activities-conversations-identity-and-con/README.md) delivery bound to one meeting.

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
| 7 | answered | [6.3](#63-model-check-tlc-pstack-statechart): model Meeting and its three bug paths; [6.4](#64-the-meeting-as-built-and-its-agenda-items): the built kinds, checked by a second model |
| 8 | answered | [section 5](#5-the-solver-code): the solver is code and calls no model |
| 9 | answered | [6.2](#62-the-pre-meeting-send-a-delivery): the send is held until a person approves, and is bound to its meeting (`SentToTheMeetingApproved`) |
| 10 | answered | [6.3](#63-model-check-tlc-pstack-statechart): two meetings for one occurrence, and only one counts |
| 11 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it): the cancelled state; 6.2: a send for a cancelled meeting is withdrawn |
| 12 | answered | [6.1](#61-the-meeting-and-the-occurrence-derived-from-it) and section 7: only a person proposes, books or approves; [6.4](#64-the-meeting-as-built-and-its-agenda-items): only a person moves the built meeting or an agenda item, and an agent's write is a held draft |

## Open work

- **Owner build-contract tracker:** Narrow `call`, `start`, and the five `meeting-agenda-item` events from `anyone` to `person` under EE-348.
- **Owner F-master:** Extend `meeting` with scheduling states (`proposed`, `booked`, `cancelled`), cadence occurrence link, and RFC 9073 location, plus add the meeting-status guard on agenda-item moves and optimistic base-version locking on meeting writes.
- **Owner F-master:** Implement `meeting-cadence` (RFC 5545 RRULE evaluation), the pure-code scheduling solver ([D5](../D5-other-effect-modules/README.md)), the durable pre-meeting delivery program ([D4](../D4-durability-cluster-and-workers/README.md)), and close Gap 1 (cadence changed while meetings are booked).
- **Owner F-master:** Rename `SendAgentApproves.cfg`, `SendCancelled.cfg`, `SendLogAfter.cfg`, and `SendStale.cfg` to `MeetingSendBug*.cfg` so the Daedalus TLC runner auto-resolves `MeetingSend.tla`.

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

- [Runtime view: the quarterly investor meeting](quarterly-investor-meeting.md): subsection 7 moved word for word from Runtime views to keep this view README under 32 KB.
