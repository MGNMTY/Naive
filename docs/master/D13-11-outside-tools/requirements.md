# D13.11 The hosted Naive platform: what the outside tools layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 62 requirements of the outside tools layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The outside tools layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| OUT-1 | purpose | works | A business works with the accounts it already has: the invitation leaves from the founder's own mailbox, and the answer comes back there. | `Connections`, `draftMail`, `sendMail`, `repliesTo` |
| OUT-2 | purpose | each error | Whatever goes wrong at a tool reaches the founder as a sentence that says what happened and what they can do. | `SignInRefused`, `NotTaken`, `TurnedDown`, `NoAnswer`, `Unclear` |
| OUT-3 | purpose | edges | A founder whose mail is at Outlook can invite people as one with Gmail can. | `Outside`, `GMAIL` |
| OUT-4 | function | works | One mail is drafted, read back, allowed and sent once, however often it is asked for. | `draftMail`, `seeMail`, `permitMail`, `sendMail` |
| OUT-5 | function | each error | A tool that says too many calls, and for how long, is waited for inside the step's time. A longer pause is told to the run. | `NotTaken`, `waitOf`, `ConnectionsLive` |
| OUT-6 | function | each error | A tool that is down is said to be down, nothing is made up, and later the same work goes on. | `NoAnswer`, `Outside`, `nangoOver` |
| OUT-7 | function | each error | When the vendor's key is not set, Naive says which one by its name, and asks nothing outside. | `NotTaken`, `nangoOver` |
| OUT-8 | function | edges | A conversation too long to read to its end, or a mail in parts that cannot be read, says that some of it may be missing. | `repliesTo`, `repliesIn` |
| OUT-9 | function | two at once | Eight steps that send one mail at the same moment send one, and all eight hear the same answer. | `call_begin`, `sendMail` |
| OUT-10 | function | dies halfway | A program that dies in the middle of a call leaves its record, and the next one looks before it does anything. | `call_begin`, `Looked` |
| OUT-11 | authority | works | A change leaves only when its connection may do that job and a person said yes to exactly this. | `permit`, `must_reach`, `permit_change`, `call_begin` |
| OUT-12 | authority | each error | A draft whose address was changed is not sent, whatever the person says yes to. | `sendMail`, `addressIn` |
| OUT-13 | authority | edges | An owner who takes a right away from their own connection is obeyed at once, and does not wait for somebody else's yes. | `must_reach`, `mine_to_decide` |
| OUT-14 | authority | two at once | A connection that is ended while a mail is on its way lets that one be recorded, and no other leaves. | `connect_end`, `call_begin` |
| OUT-15 | authority | dies halfway | An ended connection stays ended whatever dies: its sign-in is deleted at the vendor then, or the next time somebody looks. | `connect_end`, `connect_left` |
| OUT-16 | behavior | works | A connection is declared, connected, failing or revoked, and only signing in, a refused call or its end moves it. | `connect_done`, `connect_seen`, `connect_end`, `status_guard` |
| OUT-17 | behavior | each error | A refused sign-in makes the connection `failing`. Signing in again mends the same one, and the same mail then goes once, with the yes it had. | `SignInRefused`, `connect_seen`, `connect_done` |
| OUT-18 | behavior | edges | A link that ran out says so, and a new one goes on with the same connection. | `connect_ask` |
| OUT-19 | behavior | two at once | Six presses of the button at the same moment make one connection. | `connect_ask` |
| OUT-20 | behavior | dies halfway | A call with no answer is `unclear`. It is looked up only when it can no longer land, and is never made again to be safe. | `Unclear`, `call.lands_by`, `Outside` |
| OUT-21 | structure | works | Each try of a change is one row, written before it leaves, with the tool's own ids as its result and no word and no address. | `call`, `call.key`, `call.state` |
| OUT-22 | structure | each error | What a tool answers is read against the shape it should have. Another shape counts as no answer, and nothing is guessed from it. | `ReadJob`, `ChangeJob`, `NoAnswer` |
| OUT-23 | structure | edges | A new tool is a new list of jobs, and a new vendor is one new adapter. Nothing but the adapter knows the vendor. | `Outside`, `nangoOver` |
| OUT-24 | derivation | works | A reply is a person's, a machine's or a returned mail, by rules over its headers, and it says which. | `repliesIn` |
| OUT-25 | derivation | each error | When Gmail cannot say whether a mail left, a person looks, and what they saw stands. | `call_looked`, `Looked` |
| OUT-26 | derivation | edges | An address with more in it than one mailbox, or a subject of two lines, never becomes a draft. | `addressIn`, `draftMail` |
| OUT-27 | effects | works | One yes, one mail. | `sendMail`, `call_begin` |
| OUT-28 | effects | each error | A mail that is turned down gives the tool's reason and is not tried again. | `TurnedDown`, `whyNot` |
| OUT-29 | effects | edges | A business sends no more than a set number of mails a day, well under what Gmail allows, so that the founder's mailbox is never shut. | `sendMail` |
| OUT-30 | effects | two at once | An answer that arrives while a reminder leaves stops the reminder, or the reminder is known to have left first. | `repliesTo`, `sendMail` |
| OUT-31 | effects | edges | The draft for a guest who said no, or asked to be deleted, is taken out of the mailbox, unless the mail already left. | `dropMail` |
| OUT-32 | effects | dies halfway | A mail that never left is found missing, and is then sent once under a key of its own. | `call_begin`, `Looked` |
| OUT-33 | observation | works | Every call says how it ended in one word, for which job and at which tool. | `ConnectionsLive`, `call.state` |
| OUT-34 | observation | edges | What comes in while Naive is down is found later, once, also when the vendor told nobody. | `repliesTo` |
| OUT-35 | observation | each error | Something that came in is kept only when the vendor's signature on it is right and its time is recent. | `nangoOver` |

What does not apply here, and why:

- purpose, two at once, dies halfway: That two calls or a dead program never make two mails is asked where it is decided, under function and effects.
- structure, two at once, dies halfway: One key and the number of the try are unique together, so no second row for one try can be written, by two programs or after a crash.
- derivation, two at once, dies halfway: What a reply is depends on that reply alone, and is worked out again each time it is read.
- observation, two at once, dies halfway: The record of a call is written before and after it. What two programs or a crash do to it is asked under function and behavior.

## Identity to outside tools

What passes:

- the person's session: business, person, and the AI or run between them
- back: a link for that person alone, or a refusal

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-OUT-1 | purpose | works | Naive reaches a mailbox because its owner signed in to it, and for no other reason. | `connect_ask`, `connect_done` |
| ID-OUT-2 | function | works | The person signs in at Google itself. Naive sees neither their password nor the key that Google gives. | `Outside`, `account.outside` |
| ID-OUT-3 | function | each error | Somebody who signs in to another mailbox than before is told, and the connection stays with the first one. | `connect_done`, `account.account_hash` |
| ID-OUT-4 | function | edges | The vendor is told a random word for the person, and neither their name nor their business. | `account.ref` |
| ID-OUT-5 | authority | works | Two founders have two connections, and neither writes in the other's mailbox. | `must_reach` |
| ID-OUT-6 | authority | each error | An AI or a run can neither connect an account, nor end one, nor say yes to a mail. | `through`, `connect_ask`, `permit_change` |
| ID-OUT-7 | authority | edges | Another business that knows a connection's name is refused, and the tool is not asked. | `must_reach`, `present` |
| ID-OUT-8 | authority | two at once | When a person leaves the business, their mailbox is not used for it again, also by a run they started. | `present`, `must_reach` |
| ID-OUT-9 | authority | dies halfway | A run that goes on by itself uses its starter's mailbox only for the jobs it was given when it started. | `must_reach`, `call_begin` |
| ID-OUT-10 | structure | works | The address of a mailbox is kept only as a hash that nobody can turn back, enough to know it again. | `account`, `account.account_hash` |
| ID-OUT-11 | effects | works | A connection that was ended is also deleted at the vendor. | `connect_end`, `connect_left` |
| ID-OUT-12 | observation | works | The business can see who connected which service, who ended it and when. | `connect_done`, `connect_end` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: Who may reach a mailbox has one purpose. Each way it can go wrong is a refusal, and those are under authority.
- function, two at once, dies halfway: Signing in is one act of one person in one browser. Two at once, or one broken off, is asked under behavior of the layer.
- behavior, works, each error, edges, two at once, dies halfway: Who a person is does not change with a connection. The states of the connection itself are asked in the layer.
- structure, each error, edges, two at once, dies halfway: One row for one connection, with one owner, whose key is the business and the connection.
- derivation, works, each error, edges, two at once, dies halfway: Nothing about a person is worked out from their accounts.
- effects, each error, edges, two at once, dies halfway: A deletion that failed at the vendor stays on the list of what is left, and is tried again. The layer's authority asks it.
- observation, each error, edges, two at once, dies halfway: A refused sign-in is a state of the connection, and is seen there.

## Screens to outside tools

What passes:

- a signed wish: connect or disconnect, the business and the connection
- back: the link to sign in, then the mailbox's address to show, or why not

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| SCR-OUT-1 | purpose | works | A founder connects their Gmail in one place, sees which mailbox it is, and can change or end it there. | `Accounts`, `Account` |
| SCR-OUT-2 | purpose | edges | Somebody who may not connect accounts gets no button for it. | `Accounts` |
| SCR-OUT-3 | function | works | The wish to connect or to end is signed with a touch, and only then is a link made. | `Wish`, `connect_ask` |
| SCR-OUT-4 | function | each error | A Google that does not answer, a sign-in that broke and the wrong mailbox are each said in words of their own. | `Accounts`, `SignInRefused` |
| SCR-OUT-5 | function | edges | A person who says no at Google, or closes that window, sees the old state and can start again. | `Accounts` |
| SCR-OUT-6 | authority | works | The link to sign in holds a secret. It is given to that person's browser, and stands in no row and no log. | `Accounts`, `Outside` |
| SCR-OUT-7 | authority | each error | Asking about somebody else's connection says nothing, not even that it is there. | `Accounts` |
| SCR-OUT-8 | structure | works | What passes is a wish: connect or disconnect, a business and a connection, and nothing else. | `Wish` |
| SCR-OUT-9 | derivation | works | The address on the screen is asked of the tool each time, and is not kept. | `Account`, `Accounts` |
| SCR-OUT-10 | observation | works | A founder whose connection became `failing` is told on the page and in the harness, without looking for it. | `Accounts`, `connect_seen` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: The screen is there for one thing. How it can fail is asked under function.
- function, two at once, dies halfway: The page keeps nothing. It reads the state of the connection each time, so a second window or a closed one shows the same.
- authority, edges, two at once, dies halfway: Each request to the page is checked by itself, with the person's session. There is no edge that an earlier request could leave open.
- behavior, works, each error, edges, two at once, dies halfway: The states belong to the connection. The page shows them and has none of its own.
- structure, each error, edges, two at once, dies halfway: Three fields with fixed shapes. Anything else is refused before it is read.
- derivation, each error, edges, two at once, dies halfway: When the tool cannot be asked, the screen says so. That is asked under function.
- effects, works, each error, edges, two at once, dies halfway: The page changes nothing outside by itself. The port does, and the layer answers for it.
- observation, each error, edges, two at once, dies halfway: What a person pressed is kept as a signed statement, which the records layer answers for.

## Outside tools to traces

What passes:

- a span for each call: service, job, read or change, the row it wrote, how it ended
- a span for each request to the vendor: its status and its id for the call

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| OUT-TRA-1 | purpose | works | From the span of a call one finds its row, and from the row its trace. | `call`, `naiveTracer` |
| OUT-TRA-2 | function | works | Each request to the vendor is a span, with the vendor's status and its own id for the call. | `nangoOver` |
| OUT-TRA-3 | function | edges | The vendor's own half of the trace can be joined to ours. | `nangoOver` |
| OUT-TRA-4 | authority | works | No span holds a word of a mail, an address, a key or a link. | `ConnectionsLive`, `nangoOver` |
| OUT-TRA-5 | effects | works | Our trace goes to nobody outside with a call. | `nangoOver` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The two names tie a call to its trace, or they do not. There is nothing between.
- function, each error, two at once, dies halfway: A failed call ends its span with the kind of failure. A killed program leaves no span, and the row in `call` tells what it was doing.
- authority, each error, edges, two at once, dies halfway: Who may open a trace is not decided yet, and is the first question of the traces layer.
- behavior, works, each error, edges, two at once, dies halfway: A span is written once, when the call ends, and has no states.
- structure, works, each error, edges, two at once, dies halfway: The span of a call has the one shape that the traces layer gives every span.
- derivation, works, each error, edges, two at once, dies halfway: Nothing is worked out here. How long a call took is in the span's own times.
- effects, each error, edges, two at once, dies halfway: There is one place where a call leaves, and the line above covers it.
- observation, works, each error, edges, two at once, dies halfway: This is how the calls are seen. Whether traces arrive at all belongs to the traces layer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| engine/connections/port.ts | `ConnectionsLive`, `Connections`, `Outside`, `ReadJob`, `ChangeJob`, `Looked`, `SignInRefused`, `TurnedDown`, `NotTaken`, `NoAnswer`, `Unclear` | pull requests 1708 and 1712 |
| engine/connections/gmail.ts | `draftMail`, `seeMail`, `permitMail`, `sendMail`, `repliesTo`, `dropMail`, `GMAIL` | pull requests 1708 and 1712 |
| engine/connections/reading-mail.ts | `repliesIn`, `addressIn` | pull requests 1708 and 1712 |
| engine/connections/nango.ts | `nangoOver`, `waitOf`, `whyNot` | pull requests 1708 and 1712 |
| store/postgres/connections.sql | `account`, `permit`, `call`, `account.ref`, `account.outside`, `account.account_hash`, `call.lands_by`, `call.state`, `call.key`, `connect_ask`, `connect_done`, `connect_seen`, `connect_end`, `connect_left`, `must_reach`, `call_begin`, `call_looked`, `status_guard`, `permit_change` | pull requests 1708 and 1712 |
| store/postgres/tables.sql | `through`, `present`, `mine_to_decide` | pull request 1709 |
| interfaces/page/accounts.ts | `Accounts` | pull request 1711 |
| interfaces/page/statement.ts | `Wish`, `Account` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
