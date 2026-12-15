# Master design, section 4: meetings and scheduling

> MOVED 2026-12-15: this section's pieces now live in [C4](views/C4-meetings-and-scheduling.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Builds on section 1 (the box; mechanisms outside), section 2 (relationships; the engagement program: each round is a meeting node) and section 3 (the four boundary roles; calendars, inboxes and booking tools are mechanisms reached through connections).

## 1. Goal

A meeting is planned, timed, prepared for and followed up by code: when it must happen (an obligation), when it may happen (a window), when it does happen (a booking), what each side asked for and what we will show, and what is sent beforehand. Torian, 2026-12-14 03:43Z: quarterly investor meetings as a record that a meeting must happen so many times a year; "sometime next month" becomes a search across both sides' availability; documents and messages delivered before the meeting at a time we set, by email or another channel.

## 2. Decisions this section rests on

- Code decides, models only answer: a model reads "sometime next month" into a window; a person confirms it; code solves times.
- Only a person contacts a counterpart. A person's single approval of a timed send (exact message, documents, recipient, channel, time) counts as that person contacting them; any change puts the send back to waiting for approval (Torian, card, 2026-12-14 04:29Z).
- Don't build a calendar or a booking page. Calendars (Google, CalDAV), booking tools (Cal.com, Calendly) and mail are mechanisms reached through connections (section 3). Naive reads free/busy only, never event contents.
- Contact details live only in the founder's tools (section 2, Q3).

## 3. Prior art

| Kind | Products | What we take | What none of them do |
|---|---|---|---|
| Booking links | Calendly, Cal.com (open source), SavvyCal | the counterpart picks from offered slots; reminders and files before | tie a meeting to the obligation it meets |
| Calendar solvers | Reclaim, Motion, Clockwise | ranked slots from hard constraints and soft preferences | know why a meeting must happen |
| Sales sequences | HubSpot Sequences, Outreach, Salesloft | timed steps that stop on reply | separate what they asked for from what we offer |
| Board portals | Diligent, BoardEffect, OnBoard | quarterly cadence, board pack, pre-read deadline, minutes, action items | live in the same graph as the cap table and goals |
| Investor updates, document sharing | Visible, Carta, DocSend, Papermark | scheduled updates, view tracking, revocable access | cite the records a document was built from |
| Standards | iCalendar RRULE (RFC 5545), iTIP request, counter, cancel (RFC 5546), iMIP (RFC 6047), CalDAV free/busy (RFC 6638), availability (RFC 7953), locations and participants (RFC 9073) | the data shapes: Naive speaks these, never a vendor's format | |

## 4. First principles: three times, three lists

A meeting has three different times, which today's `meeting` record collapses into none:

1. Obligation: a meeting must happen, with a cadence and a window ("4 per year, within 15 days after each quarter ends"). It usually comes from an authority (a signed investor rights agreement, a board charter, a team rhythm a person set). Record type `meeting-obligation`, owned by the function of the relationship (Finance for investors, Governance for the board, Human Capital for one-on-ones), citing its source. Cadence as an iCalendar RRULE plus a window; evaluated with Effect `DateTime` (time zones) in pure code. Effect `Cron` cannot say "within 15 days after the quarter", so the RRULE is the data and code evaluates it.
2. Window: when it may happen, for one occurrence. From an obligation, or read from words ("sometime next month") by `LanguageModel.generateObject` into `{ from, to, duration, timezone }`, which a person confirms.
3. Booking: the time agreed, with a location (RFC 9073 VLOCATION: a place, or a video link from a connection).

And three lists, which must never mix:

1. Asks (what they asked of us): obligations we owe, each open until delivered, with a due time (before the meeting by default) and the function that produces it. "Send us your cap table" becomes an ask owned by Finance; the cap table document kind is what fulfils it.
2. Offers (what we will show): documents and presentations we choose, each a document kind on the ladder (section 1 of the documents design: reading copy before slides before live).
3. Briefing (for our side only): who they are, the relationship's history, the goals of this round (section 2, 10), open asks both ways. Never sent.

New asks made during the meeting are captured from the minutes or transcript (`TranscriptionModel`, then the existing `meeting-memory.ts` Nouls) as proposed asks; a person accepts each.

## 5. The solver (code)

Pure function: `rankSlots(window, duration, ours: FreeBusy, theirs?: FreeBusy, prefs, location) -> Slot[]`.

- Hard constraints: inside the window; both sides free where theirs is known; the duration fits; inside each attendee's working hours in their own time zone; travel time around a physical location.
- Soft preferences (weights, priors a person replaces): mornings, no Mondays, near other meetings with the same party, keep focus blocks.
- Ours comes from free/busy through the calendar connection. Theirs is usually unknown, so we offer the top slots and they choose (iTIP request, or a Cal.com link built from the same slots). When theirs is known (a shared calendar, an internal team), the solver intersects both.
- Worked case: window 2027-01-01 to 2027-01-15, 45 minutes, founder free 9 to 12 CT, investor in ET known busy Jan 4 and 5. Output: Jan 6 10:00 CT, Jan 7 9:30 CT, Jan 8 10:00 CT, ranked by the mornings preference. Arithmetic and dates only; no model.

## 6. Lifecycles

### 6.1 Occurrence of an obligation

```mermaid
stateDiagram-v2
  [*] --> due: obligation generates it (code, from the RRULE)
  due --> proposed: slots sent (person)
  proposed --> booked: counterpart accepts
  booked --> proposed: reschedule (same occurrence)
  booked --> held: meeting closed
  due --> missed: window passed
  proposed --> missed: window passed
  booked --> missed: window passed
  held --> [*]
  missed --> [*]
```

A missed occurrence raises an overdue cause on the relationship (section 2), never a silent state. A rescheduled meeting keeps its occurrence, so it counts once.

### 6.2 The pre-meeting send

```mermaid
stateDiagram-v2
  [*] --> drafted
  drafted --> approved: person approves exact bytes, recipient, channel, time
  approved --> stale: any document or the message changes
  stale --> approved: person approves again
  approved --> sending: timer fires (intent logged first)
  sending --> sent: delivered via the channel connection, meeting still booked
  sending --> withdrawn: meeting cancelled before delivery
  drafted --> withdrawn: meeting cancelled
  approved --> withdrawn: meeting cancelled
  stale --> withdrawn: meeting cancelled
  sent --> [*]
  withdrawn --> [*]
```

Runs as a durable Effect program: `DurableClock.sleep` until the send time, then an `Activity` that logs the intent (the outbound journal line with an idempotency key), checks again that the bytes are the approved ones and the meeting is still booked, then sends through the channel connection. A restart reads the journal and never sends twice. The meeting itself gains states the meeting kind lacks today: proposed, booked, rescheduled, cancelled, no-show.

### 6.3 Model check (TLC 2.19)

Models in `models/meetings/`.

`Occurrence.tla`: invariants `CountsOnce` (one occurrence counts once toward its obligation), `MissIsSeen` (a miss raises the overdue cause), `OnlyPersonProposes`.

| Config | Change | Result |
|---|---|---|
| `Occurrence.cfg` | the design | no error, 14 distinct states |
| `OccNewKey.cfg` | a reschedule makes a new occurrence | `CountsOnce` breaks: Propose, Book, Reschedule, Hold, HoldExtra |
| `OccSilentMiss.cfg` | a miss raises nothing | `MissIsSeen` breaks: Tick, Tick, Miss |
| `OccAgentProposes.cfg` | an agent sends slots | `OnlyPersonProposes` breaks: Propose |

`MeetingSend.tla`: invariants `SentOnce`, `SentWhatWasApproved` (what was delivered is the approved version, to a meeting still booked), `OnlyPersonApproves`.

| Config | Change | Result |
|---|---|---|
| `MeetingSend.cfg` | the design | no error, 20 distinct states |
| `SendStale.cfg` | the timer does not check for edits | breaks: Approve, Edit, Fire, Deliver (an unapproved draft goes out) |
| `SendLogAfter.cfg` | send first, log after | `SentOnce` breaks: Approve, Fire, Crash, Fire (the investor gets it twice) |
| `SendCancelled.cfg` | delivery does not recheck the meeting | breaks: Approve, Fire, Cancel, Deliver (documents go to a cancelled meeting) |
| `SendAgentApproves.cfg` | an agent approves | `OnlyPersonApproves` breaks: Approve |

The first run of the design itself broke `SentWhatWasApproved` along Approve, Fire, Cancel, Deliver: a cancel landing after the intent was logged still delivered. Fix in the design: delivery rechecks the meeting, and a cancelled meeting withdraws a send in flight (`Abort`). That path is the runtime view's failure scenario.

## 7. Runtime view: the quarterly investor meeting

Trigger: the clock passes the end of Q4; the obligation `investor-acme-quarterly` (4 per year, within 15 days after quarter end, cited from the side letter) generates its occurrence. Actors: founder and investor (outside), Finance function agent, the scheduling solver, the send program. Runs on the founder's laptop through the harness, or hosted; calendar and mail are outside, through connections.

1. Code generates `occurrence/acme-2027-q1` (due). Route `meetings/[id]`: open. The relationship `relationship/acme/investor` is engaged.
2. The solver reads the founder's free/busy (calendar connection, free/busy only) and ranks slots in the window. Nothing is sent.
3. An agent drafts the slot email; the founder approves and sends it (person): due to proposed. An agent's send is refused.
4. The investor picks a slot (iTIP reply or the booking link): proposed to booked. Meeting `m-2027-q1`: booked, location a video link from the conferencing connection.
5. The investor's reply asks for "updated cap table and runway": two asks, owned by Finance, due one day before. Our offers: the quarterly update (document kind `board-update`) and a product demo deck. The briefing is drafted for the founder only.
6. Finance produces the cap table and runway documents from records (each section cites its records). The founder approves the send: message, three documents, investor's email via the mail connection, at 9:00 two days before. Send: drafted to approved.
7. An agent revises the runway figure after a new expense: the runway document moves, the send goes approved to stale. The founder approves again.
8. The timer fires: intent logged, versions and meeting checked, delivered: sending to sent. The asks are delivered.
9. The meeting is held and closed; new asks from the transcript are proposed; the occurrence is held and counts once.

Failure path (the TLC bug path): at step 8 the investor cancels after the intent is logged. Delivery rechecks, finds the meeting cancelled, and withdraws the send; nothing goes out, and the occurrence returns to due for a new booking. If the window passes, it is missed and the relationship gets an overdue cause.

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
  Note over O: clock passes quarter end, occurrence due
  S->>Cal: free/busy (connection)
  S-->>F: ranked slots
  F->>I: send slots (person)
  Note over O: due to proposed
  I-->>M: accepts slot
  Note over M,O: booked
  I-->>Fin: asks: cap table, runway
  Fin->>Fin: build documents from records
  F->>P: approve message, docs, channel, time
  Note over P: drafted to approved
  Fin->>P: runway changed
  Note over P: approved to stale
  F->>P: approve again
  P->>P: DurableClock.sleep until send time
  P->>P: log intent (idempotency key)
  alt meeting still booked and versions match
    P->>Mail: deliver (connection)
    Note over P: sending to sent
  else cancelled after intent
    Note over P: sending to withdrawn, nothing delivered
  end
  M->>O: held, counts once
  Note over O,P: not built: obligation, solver, occurrence, send program
```

## 8. Where today's code disagrees

| Finding | Where |
|---|---|
| A meeting has one `goal` string, no booking time, location, asks or offers | `records/meeting.schema.json` |
| Meeting states are planned, open, closed, abandoned: no proposed, booked, rescheduled, cancelled, no-show | same |
| No meeting obligation or occurrence | not built |
| No solver, no free/busy read | not built |
| No outbound send with a durable timer; the fold design's notifier (send-before-log bug) is the nearest | `docs/design/APQC_SCAFFOLD_ON_THE_GRAPH_MACHINE_2026-12-13.md` |
| Meeting memory reads transcripts but proposes no asks | `engine/meeting-memory.ts` |

## 9. Questions answered by Torian

1. Decided 2026-12-14 (Torian): a meeting obligation belongs to the function that holds the relationship (Finance for investors, Human Capital for one-on-ones, Governance for the board), citing the agreement it comes from as its control.
2. Decided 2026-12-14 (Torian): both, picked per role by the founder. The default is the person's message with the solver's top times and an iCalendar invite (iTIP) for the chosen one; a founder may set a booking link (Cal.com, limited to the solver's slots) for a role, such as customers.
3. Decided 2026-12-14 (Torian): opt-in per send and disclosed in the message. A tracked link's opens come back as a source signal on the relationship, never a state change.
