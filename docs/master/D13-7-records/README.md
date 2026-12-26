# D13.7 The hosted Naive platform: the records layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 152 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [the runtime view](#runtime-view-the-invitation-and-where-it-can-break). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 152 requirements, 93 held, 21 held only against a stand-in, 18 failed and 20 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD5, FD3 |

## What it is

This layer is where a business's facts live: Postgres tables, the one function that writes to them, and the rules Postgres holds even when our own code is wrong. Eleven other layers touch it. This view follows one invitation to an interview.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Reads and changes the business's facts, and is asked before anything that needs a person. |
| Guest | Can ask to be deleted, and their name and address then go. |
| The founder's AI | Reads and plans, and can approve nothing and read no address. |
| Auditor | Every version of every record is kept, with who wrote it and from what. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Records"]
  work_catalogue["Work catalogue"] --> me
  decisions["Decisions"] --> me
  me --> rules["Rules"]
  state["State"] --> me
  identity["Identity"] --> me
  harness["Harness"] --> me
  runtime["Runtime"] --> me
  screens["Screens"] --> me
  outside_tools["Outside tools"] --> me
  me --> traces["Traces"]
  web_search["Web search"] --> me
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Every column answers a question the process asks, or carries a rule. A column that does neither is taken out. (REC-1) | The questions each process asks of its data. |
| Function | What is read back is letter for letter what was written, in the version and in the row. (REC-6) | A change: the kind, the id, the version it was written from and the value. |
| Authority | A person reads and writes only the kinds of record their role allows: an investor who may read needs sees no contact, invitation or interview. (REC-12) | Who is asking, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | A record moves only along the states of its kind: an answered invitation never waits for a yes again, and a held interview is never booked again. (REC-17) A record that is taken back leaves its table, stays in the history, and can be written again as the next version. (REC-27) | The chart of the kind, from the [state layer](../D13-5-state/README.md). |
| Structure | Each record is one row, and the row is always its newest version. (REC-22) Two needs are never both first in one interview, and an interview never points at a need nobody wrote down. (REC-26) Each business has a database of its own. The shared one holds which businesses exist, who may open them, where each is and when it is next due, and no name, address or word of a record. (REC-40) | None. |
| Derivation | When a record changes, whatever was written from it is marked, and the mark names the record and both versions. (REC-29) | The versions a record was written from. |
| Effects | Not applicable: the tables ask nothing of the world outside: whatever leaves the business leaves through the outside tools, which keep a row before and after. | None. |
| Observation | Each version says who wrote it, through which AI, when, for which step, and from which versions. (REC-35) | The run and the step, from the [runtime layer](../D13-6-runtime/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | A real table for each kind of record, with a column for whatever a process filters, links, counts or decides on. | none: the tables wait on pull requests 1709 and 1738 |
| Function | One function writes the version and the row in one transaction. | none: that function waits on pull request 1709 |
| Authority | Postgres itself checks each row against the person's roles, and refuses an AI's yes. | none: the policies wait on pull request 1709 |
| Behavior | A record moves only along the states of its kind, and a refused change leaves nothing. | none: the guard on moves is not on main |
| Structure | The tables of the business in its own database, reached over Effect's Postgres client. The version table is the history, and each record's own table is its newest version. | `repos/effect/packages/sql/pg/src/PgClient.ts` |
| Derivation | Whatever was written from an older version is marked, and the rows can be made again from the versions. | none: the marks wait on pull request 1709 |
| Effects | Whatever leaves the business leaves through the outside tools, which keep a row before and after. | none: this layer has no effect outside |
| Observation | Each version names who wrote it, through which AI, when and for which step. | none: the version table waits on pull request 1709 |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [work catalogue](../D13-1-work-catalogue/README.md) to records | the kinds of record that an element writes | [4](../D13-1-work-catalogue/requirements.md#work-catalogue-to-records) |
| [decisions](../D13-3-decisions/README.md) to records | the table, its version, the row, the facts and the answer; the run and the step; back: the answer that was kept first | [7](../D13-3-decisions/requirements.md#decisions-to-records) |
| records to [rules](../D13-4-rules/README.md) | the rows of the tables a rule names, with only the columns it names; the foreign keys, as links | [8](../D13-4-rules/requirements.md#records-to-rules) |
| [state](../D13-5-state/README.md) to records | the list of moves: kind, state before, event, state after, and who may; back: the versions of a row, as a walk | [6](../D13-5-state/requirements.md#state-to-records) |
| [identity](../D13-8-identity/README.md) to records | the key, as text, in `sign_in(key)` at the start of every transaction; back: business, person, and the AI between them, or no row | [22](requirements.md#identity-to-records) |
| [harness](../D13-10-harness/README.md) to records | a change: kind, id, the version it was written from, the value as JSON, and the versions that were read; back: kept as version n, unchanged, or waiting as draft and its id; a question: SQL over the tables, as the AI, or `list`; a refusal: a rule and a sentence | [18](requirements.md#harness-to-records) |
| [runtime](../D13-6-runtime/README.md) to records | the same change, with `run:<run>/<step>` as its task; a finished step and the versions it read, in `task_done`; one open row in `run`, and the line it leaves when it ends | [23](requirements.md#runtime-to-records) |
| [screens](../D13-9-screens/README.md) to records | a decision: the draft's uuid, yes or no, the reason, the person's own words if they changed any, and which revision they saw; the statement a passkey signed, as JSON text; back: what waits, with who wrote it and whether it is theirs to answer | [15](requirements.md#screens-to-records) |
| [outside tools](../D13-11-outside-tools/README.md) to records | a question for one address: `address_for('o-1')`, and back one email address; the start and the end of a call: key, hashes of what was asked and allowed, state, outcome with the tool's own ids; a yes: the hash of exactly what was seen; a reply: the mail's id at Gmail, its time, and what it answers, without its words | [24](requirements.md#outside-tools-to-records) |
| records to [traces](../D13-15-traces/README.md) | a span for each statement: the SQL with $1 in place of every value, how long it took, and whether it failed | [7](requirements.md#records-to-traces) |
| [web search](../D13-13-web-search/README.md) to records | the address of a page and the words read there; one row for each search: service, request, pages, cost, run | [5](../D13-13-web-search/requirements.md#web-search-to-records) |

## One invitation, as rows

These are the rows one run left behind. The guest is a test person. The founder's AI planned the mail, the founder said yes, Gmail's stand-in sent it, and the guest replied.

`contact`: who may be asked. A code, never a name.

| business | id | customer_type | found_through | said_no_at | n |
|---|---|---|---|---|---|
| test-a | p-1 | test | introduced | | 1 |

`contact_detail`: who the code stands for. The founder reads it. An AI can add to it and gets no rows back when it reads.

| contact | kind | value | via |
|---|---|---|---|
| p-1 | email | test-guest-1@example.com | their AI |

`outreach`: every message to or from a contact.

| id | contact | channel | direction | purpose | status | answer | call | reply_to | message_ref | n |
|---|---|---|---|---|---|---|---|---|---|---|
| o-1 | p-1 | email | out | invite | sent | | 616e4f78 | | | 3 |
| r-r1 | p-1 | email | in | reply | answered | yes | | o-1 | r1 | 2 |

`version`: every version of every record, never changed. The tables above hold only the newest one.

| type | id | n | status in it | person | via |
|---|---|---|---|---|---|
| outreach | o-1 | 1 | waiting-for-yes | test-founder | their AI |
| outreach | o-1 | 2 | sending | test-founder | |
| outreach | o-1 | 3 | sent | test-founder | |
| outreach | r-r1 | 1 | received | test-founder | |
| outreach | r-r1 | 2 | answered | test-founder | |

`permit` is the founder's yes to the exact words. `call` is each try at a tool, written before it starts.

| table | key | job | state | what the tool said |
|---|---|---|---|---|
| call | o-1/draft | mail-draft | done | draft t2, thread t3 |
| permit | o-1/send | mail-send | | |
| call | o-1/send | mail-send | done | mail t4, thread t3 |

One write goes one way. `change('outreach', 'o-1', 0, {…})` adds a row to `version`, and a trigger, `as_columns`, puts the same values in `outreach` in the same transaction. Postgres then checks the links, the one-invitation rule and the no of a guest. If any of them refuses, neither row is there.

## One database for each business

Torian decided on 2026-12-25 22:32Z that each business has a database of its own, with one small shared one. How they work together, below, is proposed. This is the whole shared database, with two businesses in it:

`business`

| id | place | tables | due | turn | trouble |
|---|---|---|---|---|---|
| test-a | DB_TEST_A | 2 | 2026-12-30 09:00 | 7 | |
| test-b | DB_TEST_B | 1 | | 1 | tables-stuck |

`member`: test-a, ada. `working`: test-a, program p4, until 22:51.

Three questions came with it. Each answer was tried on real local databases, and none on Neon.

1. **How does a sleeping business's timer wake it?** `due` is the time of its next timer. One schedule reads the shared database alone and opens only the databases that are due. Postgres's own count of sessions shows that the others were not opened once.
2. **What if a program dies before it writes `due`?** It writes a row in `working` before it opens the business's database, and takes it out after `due` is right. A row whose time has passed sends the next program there. A model of three programs that may die at any step finds no way to lose a timer. Without `working`, or without `turn`, it finds one.
3. **How does a change to the tables reach every database?** Each keeps the number of its last change. Every program brings a database up to date before it works in it, one change at a time, each whole or not at all. After a release, one pass visits all of them, so that a change that fails is known that day.

What it costs on Neon is read from their price page and not measured: a schedule every 15 minutes keeps a shared Neon database awake for about 8 dollars a month. A shared database on Cloudflare D1 has no such cost. A business whose timer is not due costs its storage alone.

The code of pull request 1709 has none of this: `makeTables` makes one database's tables once. The four requirements about it that held did so in a draft, on test databases with a table or two and the engine's own tables.

Limits read from the same pages: 100 projects on the Launch plan and 1,000 on Scale, which Neon raises on request.

## Runtime view: the invitation, and where it can break

```mermaid
sequenceDiagram
  participant F as Founder on Naive's page
  participant A as Their AI, in a harness
  participant R as Run (Effect workflow)
  participant P as Records (Postgres)
  participant G as Gmail through Nango
  A->>P: change contact p-1, outreach o-1
  P-->>A: kept, o-1 is waiting-for-yes
  R->>P: address_for(o-1)
  P-->>R: one address
  R->>P: call_begin o-1/draft
  R->>G: write a draft
  G-->>R: draft t2
  R->>P: call_end, done
  Note over R: no program runs while it waits
  F->>P: permit, the hash of the words they saw
  F->>R: wake (a second write, in another place)
  R->>P: call_begin o-1/send
  Note over P: o-1 becomes sending, or is refused if the guest said no
  R->>G: send
  alt Gmail answers
    G-->>R: mail t4
    R->>P: call_end, o-1 becomes sent
  else the program dies here
    Note over P: o-1 stays sending
    R->>G: another program looks for the mail
    G-->>R: it left
    R->>P: call_looked, o-1 becomes sent, one mail
  end
  R->>G: any reply?
  G-->>R: mail r1
  R->>P: change outreach r-r1, received
  F->>P: change r-r1, answered yes
```

1. **Start.** The AI writes `contact` and `outreach` with its own key. Both are records of the business on the graph, `contact/p-1` and `outreach/o-1`. The invitation is in the state `waiting-for-yes`.
2. **The draft.** The run asks for one address, writes a `call` row, and writes the draft in the founder's mailbox. The row `call o-1/draft` goes from `calling` to `done`.
3. **The person decides.** The founder says yes to the exact words. `permit` keeps a hash of them. An AI's yes is refused with the rule `person-only`.
4. **The send.** `call o-1/send` starts, and the invitation becomes `sending` in the same transaction. If the guest said no a moment before, that transaction is refused and nothing leaves.
5. **Failure path.** A program that dies after Gmail sent the mail leaves `sending`. The next program looks in Gmail first, finds the mail, and writes `sent`. One mail left.
6. **Failure path that is still open.** The founder's yes and the wake of the run are two writes. A program that dies between them leaves the yes in place and the run asleep for good. A fix is drafted and tried, on [the runtime page](../D13-6-runtime/README.md#what-was-found-by-running-it).
7. **End.** The invitation is `sent`, the reply is `answered`, the run is over. A cancelled invitation ends as `cancelled`, and its draft is left in the mailbox today.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | When something is refused, the founder reads why in our words, with the rule that refused it, and never the database's own words. (REC-2) Each way a change can be refused has a rule of its own, so the caller can act on it without reading the words. (REC-7) A refusal never tells whether a hidden record exists. (REC-13) And 5 more in [the requirements](requirements.md#the-records-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | A business with nothing in it gets an empty answer to every question of the process, and no error. (REC-3) One value may be 1 MB, and is kept, waits, is approved and is read back whole. (REC-8) A question over 5,000 contacts is answered within half a second, and a whole list of them within one. (REC-9) And 7 more in [the requirements](requirements.md#the-records-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | Two businesses asking the same question in the same moment each get only their own answer. (REC-4) A hundred changes in the same moment through a dozen connections are all kept: those that find no free connection wait. (REC-10) A right that is taken away in the same moment as somebody uses it either came first, and they are refused, or came after they were done. (REC-15) And 4 more in [the requirements](requirements.md#the-records-layer-itself). |
| Reliability: recoverability | What if it dies halfway? | What a business learned from an interview stays when the person asks to be deleted: their name and address go, the code, the counts and the transcript stay. (REC-5) A step that did not hear its change was kept writes it again, and it is kept once. Anybody else who does so is told that the record moved. (REC-11) Nothing that was kept can be changed, removed or dated by our own programs, so a program that goes wrong halfway cannot hide it. (REC-16) And 5 more in [the requirements](requirements.md#the-records-layer-itself). |

## Standards

- SQL as PostgreSQL implements it. Row level security, triggers, constraints and unique indexes are Postgres's own, and nothing here copies them.
- [PROV-O](ref:prov-o) for the idea that a record names what it was made from. The columns are ours.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Records live in Postgres, on Neon | [EE-546](../../decisions/EE-546.json) |
| Each business has a database of its own, with one small shared one for sign-ins, memberships and where each business is. The business stays on every row as a second lock | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC. This replaces the one shared database that EE-546 recommended and left open |
| Real tables with real columns, and the history kept | Torian, 2026-12-25 20:54Z, message cmsg_01TRojivaFzywKqAKrsycdv8CEfzoSWRpMdTCWHFK4hZaL |
| Names, emails and phone numbers are kept, in one table that no AI reads. When a person asks to be deleted, theirs go and the business's records stay | Torian, 2026-12-25 21:03Z, message cmsg_01TRojivaFzywKqAKrsycdv848bjLVrrUP2n6XKgfcFQs9 |
| Transcripts are company records and are never deleted. A guest agrees before the call | Torian, 2026-12-25 21:14Z, message cmsg_01TRojivaFzywKqAKrsycdv8Bb6jfaWMbShg2Hnh6Aixwy |
| An AI reads a guest's reply. A clear no counts at once, and the founder confirms the rest | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |
| Only the founder's own AI reads transcripts | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |
| A run acts as itself, with the rights given at its start | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Where the small shared database runs | Cloudflare D1, which costs nothing while idle, or a small Neon project. D1 is recommended. The tables are written so that both can hold them. |
| Whether a run may read a transcript | Today's decision says no, because a run is not the founder's own AI. Recommended to Torian: yes, inside a step the founder started, only to draw needs out of it, with each read recorded. |
| What the shared database may hold | Which businesses exist, who may open them, where each is and when it is next due. Also proposed: the founder's own email address. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the records layer.

| # | State | Answer |
|---|---|---|
| 1 | open | not built: changing the tables of a database that holds records. It is drafted and tried: [one database for each business](#one-database-for-each-business) |
| 2 | answered | whatever was written from an older version is marked, through any number of steps: [the records layer itself](requirements.md#the-records-layer-itself) |
| 3 | answered | only a call with a key starts a write, and a trigger never starts one for another record except a no and what it cancels: [the records layer itself](requirements.md#the-records-layer-itself) |
| 4 | answered | a record that names something that is not there is refused with the rule `no-record`: [the records layer itself](requirements.md#the-records-layer-itself) |
| 5 | answered | a draft waits as a row for as long as it takes, with no program running: [runtime to records](requirements.md#runtime-to-records) |
| 6 | answered | the same step's write is kept once, and the same reply is one row: [the records layer itself](requirements.md#the-records-layer-itself) |
| 7 | open | not built: which state may follow which. A wrong value is caught only by its type and its links. Nothing stops an answered invitation from waiting again: [the records layer itself](requirements.md#the-records-layer-itself) |
| 8 | open | not built: a quick answer over many records. A question over 5,000 contacts takes about 3 seconds and a full list about 13. Asking for the right once in each statement made the first ten times faster: [the records layer itself](requirements.md#the-records-layer-itself) |
| 9 | answered | nothing leaves from here. A deletion cannot be undone, and only a person can do it: [the records layer itself](requirements.md#the-records-layer-itself) |
| 10 | answered | the version number and unique indexes let one of two writers through and tell the other: [the records layer itself](requirements.md#the-records-layer-itself) |
| 11 | open | not built: one act for a yes and the wake of its run. A change is whole or not there, but the yes and the wake are two writes: [runtime to records](requirements.md#runtime-to-records) |
| 12 | answered | a person's role, looked up on every call, and only a person decides: [identity to records](requirements.md#identity-to-records) |

## Open work

| What | Who has it |
|---|---|
| Changing the tables of a database that already holds records | the build of this layer |
| Which state may follow which | the [state layer](../D13-5-state/README.md) |
| A quick answer over many records | the build of this layer |
| One act for a person's yes and the wake of the run | the [runtime layer](../D13-6-runtime/README.md) |
| The run on Neon itself, of the tests that only Neon can prove | the build of this layer, when Torian turns Neon on |
