# D13.7 The hosted Naive platform: what the records layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 152 requirements of the records layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The records layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| REC-1 | purpose | works | Every column answers a question the process asks, or carries a rule. A column that does neither is taken out. | `contact.found_through`, `interview.minutes`, `interview.problem_first`, `need.met_when` |
| REC-2 | purpose | each error | When something is refused, the founder reads why in our words, with the rule that refused it, and never the database's own words. | `refuse`, `version.as_columns`, `asRefused` |
| REC-3 | purpose | edges | A business with nothing in it gets an empty answer to every question of the process, and no error. | `contact`, `outreach`, `interview` |
| REC-4 | purpose | two at once | Two businesses asking the same question in the same moment each get only their own answer. | `contact`, `sign_in` |
| REC-5 | purpose | dies halfway | What a business learned from an interview stays when the person asks to be deleted: their name and address go, the code, the counts and the transcript stay. | `forget`, `contact_detail`, `said` |
| REC-6 | function | works | What is read back is letter for letter what was written, in the version and in the row. | `change`, `version.value`, `need` |
| REC-7 | function | each error | Each way a change can be refused has a rule of its own, so the caller can act on it without reading the words. | `refuse`, `change`, `version.as_columns`, `asRefused` |
| REC-8 | function | edges | One value may be 1 MB, and is kept, waits, is approved and is read back whole. | `version.value`, `draft`, `decide` |
| REC-9 | function | edges | A question over 5,000 contacts is answered within half a second, and a whole list of them within one. | `contact`, `i_can`, `shaken`, `RecordsLive` |
| REC-10 | function | two at once | A hundred changes in the same moment through a dozen connections are all kept: those that find no free connection wait. | `change`, `RecordsLive` |
| REC-11 | function | dies halfway | A step that did not hear its change was kept writes it again, and it is kept once. Anybody else who does so is told that the record moved. | `change`, `version.task` |
| REC-12 | authority | works | A person reads and writes only the kinds of record their role allows: an investor who may read needs sees no contact, invitation or interview. | `i_can`, `role_right`, `contact`, `outreach` |
| REC-13 | authority | each error | A refusal never tells whether a hidden record exists. | `must_have_read`, `refuse` |
| REC-14 | authority | edges | A founder's AI may add an address it found, and cannot read any address, not even that one. | `contact_detail`, `through` |
| REC-15 | authority | two at once | A right that is taken away in the same moment as somebody uses it either came first, and they are refused, or came after they were done. | `hold_still`, `rights_changed`, `business` |
| REC-16 | authority | dies halfway | Nothing that was kept can be changed, removed or dated by our own programs, so a program that goes wrong halfway cannot hide it. | `version`, `draft` |
| REC-17 | behavior | works | A record moves only along the states of its kind: an answered invitation never waits for a yes again, and a held interview is never booked again. | `outreach.status`, `interview` |
| REC-18 | behavior | each error | A refused change leaves the version and the row as they were, both or neither. | `change`, `version.as_columns` |
| REC-19 | behavior | edges | A person who agrees in the very second a call starts has agreed. One second later they have not, and nothing they said is kept. | `interview.consent_at`, `with_consent` |
| REC-20 | behavior | two at once | When somebody says no in the same moment as an invitation to them is planned, no invitation is left waiting, whichever came first. | `still_welcome`, `call_off`, `amend`, `contact.said_no_at` |
| REC-21 | behavior | dies halfway | A connection that is cut in the middle of a change leaves neither the version nor the row, and the program goes on over a new connection. | `change`, `keep`, `version.as_columns` |
| REC-22 | structure | works | Each record is one row, and the row is always its newest version. | `version.as_columns`, `version.n`, `contact` |
| REC-23 | structure | each error | A field the table has no column for is refused by name. It is never dropped in silence. | `version.as_columns` |
| REC-24 | structure | edges | An id is a code: never a name, never empty. A contact that an interview still names cannot be taken out. | `contact`, `need`, `version.as_columns` |
| REC-25 | structure | two at once | One person is invited once over one channel, however many programs and people press at once. | `one_invitation` |
| REC-26 | structure | works | Two needs are never both first in one interview, and an interview never points at a need nobody wrote down. | `interview_need` |
| REC-27 | behavior | works | A record that is taken back leaves its table, stays in the history, and can be written again as the next version. | `taken_back`, `version.as_columns` |
| REC-28 | structure | dies halfway | A change to the tables themselves happens whole or not at all, on a database that already holds records, and says which version of the tables is running. | `makeTables` |
| REC-29 | derivation | works | When a record changes, whatever was written from it is marked, and the mark names the record and both versions. | `shaken`, `rests_on` |
| REC-30 | derivation | each error | Nobody can claim to have written something from a version that does not exist or that they may not read. | `must_have_read` |
| REC-31 | derivation | edges | The mark goes through a chain of records, and a circle of records ends. | `shaken` |
| REC-32 | derivation | two at once | A record written while the one beneath it changes is kept, and is marked at once. | `shaken`, `newest` |
| REC-33 | derivation | dies halfway | The rows can be made again from the versions alone, and come out the same. | `version.as_columns`, `version` |
| REC-34 | effects | edges | A deleted person is also gone from the backups, or is deleted again right after a backup is put back. | `forget`, `do_not_contact` |
| REC-35 | observation | works | Each version says who wrote it, through which AI, when, for which step, and from which versions. | `version.person`, `version.via`, `version.at`, `rests_on` |
| REC-36 | observation | each error | A change that was refused can be found afterwards: who tried, what kind of record, and the rule. | `refuse` |
| REC-37 | observation | edges | A deleted person's address is in no version, draft or document. What is kept is a sealed fingerprint, enough to refuse asking them again. | `fingerprint`, `do_not_contact`, `forgotten`, `version` |
| REC-38 | observation | two at once | Versions count up with no hole and their times never go back, also when several people write at once. | `version.n`, `version.at` |
| REC-39 | observation | dies halfway | Everything Naive said it kept is there after Postgres is killed and starts again. | `version`, `outreach` |
| REC-40 | structure | works | Each business has a database of its own. The shared one holds which businesses exist, who may open them, where each is and when it is next due, and no name, address or word of a record. | `makeTables`, `business`, `member` |
| REC-41 | structure | each error | A database whose tables cannot be changed keeps its old ones whole, says so in the shared one, and holds no other business back. | `makeTables` |
| REC-42 | structure | edges | A database that slept through several changes of tables gets them all, in order, before any work, and a program of an older release does not touch it. | `makeTables` |
| REC-43 | structure | dies halfway | A change of tables that is cut in the middle leaves nothing of itself, and the next program makes it. | `makeTables` |

What does not apply here, and why:

- effects, works, each error, two at once, dies halfway: The tables ask nothing of the world outside: whatever leaves the business leaves through the outside tools, which keep a row before and after.

## Identity to records

What passes:

- the key, as text, in `sign_in(key)` at the start of every transaction
- back: business, person, and the AI between them, or no row

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ID-REC-1 | purpose | works | Every act on the records is somebody's: with no key, nothing can be read or written, whatever name the caller gives. | `sign_in`, `who` |
| ID-REC-2 | function | works | A key gives exactly three things: the business, the person, and the AI between them if there is one. | `sign_in`, `me`, `through` |
| ID-REC-3 | function | each error | An unknown key, one that ran out, one of somebody who left and one made up by an attacker are all refused in the same words. | `sign_in`, `present` |
| ID-REC-4 | function | edges | A person in two businesses has a key for each, and each opens only its own. | `access`, `member` |
| ID-REC-5 | function | two at once | Ten people sharing three connections are never taken for each other. | `sign_in`, `sealed` |
| ID-REC-6 | function | two at once | The same is true through Neon's shared address, where a connection changes hands between two statements. | `sign_in`, `sealed` |
| ID-REC-7 | function | dies halfway | Who is asking is said again in every transaction, so a cut connection needs nothing repaired. | `sign_in`, `hold_still` |
| ID-REC-8 | authority | works | An AI's key stays an AI's: it cannot become its person's. | `access.via`, `through` |
| ID-REC-9 | authority | each error | Tables or settings a caller makes for themselves give no right. | `sealed`, `who` |
| ID-REC-10 | authority | edges | A key stops working in the moment it runs out, and in the moment its person leaves. | `access.until`, `member.until`, `present` |
| ID-REC-11 | authority | two at once | Two people who may approve cannot both leave in the same moment and leave nobody. | `still_approved` |
| ID-REC-12 | authority | dies halfway | A sign-in is worth nothing after its transaction, so a program that dies leaves nobody signed in behind it. | `sealed`, `sign_in` |
| ID-REC-13 | behavior | works | Somebody who left sees nothing from then on, not even over a connection that is still open. | `present`, `member.until` |
| ID-REC-14 | behavior | each error | The only person who may approve cannot leave until somebody else may. | `still_approved` |
| ID-REC-15 | behavior | edges | A business changes hands in one step, with no moment in which nobody or both own it. | `still_approved`, `rights_changed` |
| ID-REC-16 | behavior | two at once | A second approver named in the same moment stops the first from approving alone. | `others_approve`, `hold_still` |
| ID-REC-17 | structure | works | Only a hash of a key is kept, and our own programs cannot read even that. | `access.token_sha256` |
| ID-REC-18 | derivation | works | What a person may do is worked out from their roles on each call, and never copied into a session. | `types`, `i_can`, `role_right` |
| ID-REC-19 | derivation | edges | Somebody with several roles may do what any of them may, until that one ends. | `types`, `member` |
| ID-REC-20 | observation | works | The founder can see when each key was last used, and through which AI. | `access` |
| ID-REC-21 | observation | each error | Keys that were refused are counted, so that guessing is noticed. | `sign_in` |
| ID-REC-22 | observation | edges | A key never stands in a trace or a log. | `sign_in`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The reason for passing a key does not change when it fails, is odd, comes twice or is cut off. What then happens is under function and authority.
- behavior, dies halfway: Joining, leaving and changing a role are each one transaction, so there is no half of one to die in.
- structure, each error, edges, two at once, dies halfway: A key is one row that is written once by the owner of the tables and never edited, so its shape has no failure, edge, race or half of its own.
- derivation, each error, two at once, dies halfway: Rights are looked up and not computed from anything that could be wrong, stale or half done. The lock that keeps them still is under authority.
- effects, works, each error, edges, two at once, dies halfway: Checking a key is done inside Postgres and asks nobody. The passkey is checked by the page, before this connection.
- observation, two at once, dies halfway: Seeing keys used is a list of single uses, so a crowd or a crash adds lines to it and no new question.

## Harness to records

What passes:

- a change: kind, id, the version it was written from, the value as JSON, and the versions that were read
- back: kept as version n, unchanged, or waiting as draft and its id
- a question: SQL over the tables, as the AI, or `list`
- a refusal: a rule and a sentence

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| HAR-REC-1 | purpose | works | The founder's AI can answer every question of the process from the records, and no answer holds an address. | `contact`, `outreach`, `need`, `contact_detail` |
| HAR-REC-2 | function | works | An AI plans an invitation through the one door for changes, which knows the kind of record and checks it. | `RecordsLive`, `RecordsShape` |
| HAR-REC-3 | function | each error | When the records cannot be reached, the AI hears that nothing was finished and that it may try again, in one plain sentence. | `signedInWith`, `told` |
| HAR-REC-4 | function | edges | An answer that is too long for a harness is cut at a known place, and says how to get the rest. | `RecordsShape` |
| HAR-REC-5 | function | two at once | When a founder and their AI write from the same version, one is kept and the other is told that it moved. | `change` |
| HAR-REC-6 | function | dies halfway | A harness window that is closed loses nothing the AI handed in: another program finds it and shows it to the founder. | `draft`, `RecordsLive` |
| HAR-REC-7 | authority | works | Of all AIs, only the founder's own may read transcripts. A helper's AI and a run may not, whatever their person may do. | `said`, `through`, `member` |
| HAR-REC-8 | authority | works | An AI has no way to approve, by any call or any SQL. | `decide`, `through` |
| HAR-REC-9 | authority | each error | An AI that may send its own SQL still cannot get the address a mail goes to. Only the program that writes the draft can. | `address_for` |
| HAR-REC-10 | authority | edges | Handing in an approved record again, word for word, neither clears its mark nor tells a stranger its words. | `change` |
| HAR-REC-11 | behavior | works | Where the business says a person decides, an AI's change is a draft and no row, until a person says yes. | `change`, `draft`, `decide` |
| HAR-REC-12 | behavior | each error | An AI that hands in something else while a draft waits is told which draft waits. | `change`, `one_open_draft` |
| HAR-REC-13 | behavior | two at once | Two AIs that hand in the same record at once make one draft. | `one_open_draft` |
| HAR-REC-14 | structure | works | A record an AI wrote is its person's, and says that it came through the AI. | `version.person`, `version.via` |
| HAR-REC-15 | structure | each error | Words that look like SQL are kept as words. | `change` |
| HAR-REC-16 | derivation | works | A record an AI writes names what it was written from. One that names nothing is refused, or is marked as resting on nothing. | `must_have_read`, `rests_on` |
| HAR-REC-17 | derivation | each error | Nobody can add to what an approved record rests on, afterwards. | `rests_on` |
| HAR-REC-18 | observation | works | A version an AI wrote names the tool call that wrote it, so the founder can open the conversation it came from. | `version` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: An AI asks the records for the founder's sake however the call ends. The endings are under function.
- authority, two at once, dies halfway: An AI's rights are its person's without the yes, so a crowd or a crash is already answered where a person's rights are.
- behavior, edges, dies halfway: A draft is waiting or decided and nothing between, and handing one in is one transaction.
- structure, edges, two at once, dies halfway: An AI's record has the same shape as a person's, so its edges, races and halves are those of the layer itself.
- derivation, edges, two at once, dies halfway: What an AI read is a list it hands in with the change, in the same transaction, so it cannot be half there or raced by itself.
- effects, works, each error, edges, two at once, dies halfway: A harness reaches the records and nothing beyond them on this connection. What an AI asks an outside tool to do goes through the outside tools.
- observation, each error, edges, two at once, dies halfway: Refused, odd, doubled and broken calls are seen in the traces, which the last connection on this page asks for.

## Runtime to records

What passes:

- the same change, with `run:<run>/<step>` as its task
- a finished step and the versions it read, in `task_done`
- one open row in `run`, and the line it leaves when it ends

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUN-REC-1 | purpose | works | Whatever a run learns that the business needs is in the records when the run ends, and nothing of it only in the run's own journal. | `outreach`, `version` |
| RUN-REC-2 | function | works | A run keeps what it makes through the same door as a person, and gets back whether it was kept or waits. | `postgresKeeper`, `Change` |
| RUN-REC-3 | function | each error | When the database goes away, a run stops with a plain sentence. What was kept stays, and the run goes on when the database is back. | `postgresKeeper`, `told` |
| RUN-REC-4 | function | edges | A run that asks for a kind of record nobody knows is refused by name before it does anything. | `RecordsLive` |
| RUN-REC-5 | function | two at once | Three programs that start the same process make one run. | `one_open_run`, `run` |
| RUN-REC-6 | function | dies halfway | A run killed after its change was kept, and before it heard so, goes on without writing it a second time. | `change`, `version.task` |
| RUN-REC-7 | authority | works | A run acts as itself, with only the rights its starter gave it when it started. It needs nobody's key, it never says yes, and what it writes says that a run wrote it. | `run`, `sign_in`, `through` |
| RUN-REC-8 | authority | each error | A run whose key ended while it slept is refused, and nothing is written. | `RecordsLive`, `present`, `access.until` |
| RUN-REC-9 | authority | each error | A run that is over can do nothing more, and only our own server can say that it works for a run. | `run`, `present` |
| RUN-REC-10 | authority | edges | Nobody gives a run more than they may do themselves, nobody gives it the right to approve, and it does nothing more once its starter has left the business. | `run`, `types`, `member` |
| RUN-REC-11 | authority | two at once | A right lost while a run's draft waits is lost: the draft cannot be approved by them any more. | `mine_to_decide`, `hold_still` |
| RUN-REC-12 | authority | dies halfway | What the engine writes down so that it can go on is hidden from other businesses, like every record. | `makeJobTables` |
| RUN-REC-13 | behavior | works | A person's yes and the waking of the run that waits for it are one act. | `permit`, `run` |
| RUN-REC-14 | behavior | each error | A run that is told a record moved reads it again and thinks again. It never writes over what a person changed. | `postgresKeeper`, `change` |
| RUN-REC-15 | behavior | edges | A run that waits for days needs no program and no open connection. | `run` |
| RUN-REC-16 | behavior | two at once | Two programs that go on with the same run plan one draft and send one mail. | `one_open_run`, `call` |
| RUN-REC-17 | behavior | dies halfway | A run that writes a record again, before anybody answered, takes its own earlier draft back, and the record says so. | `change`, `draft.verdict` |
| RUN-REC-18 | structure | works | An open run names its process, the version of the process, and the kinds of record it reads. | `run` |
| RUN-REC-19 | derivation | works | A step counts as done for exactly the versions it read. When one of them changes, it is due again. | `task_done` |
| RUN-REC-20 | derivation | each error | A yes is for one exact version. A newer version has no answer until somebody is asked again. | `answer` |
| RUN-REC-21 | observation | works | Each version a run wrote names the run and the step. | `version.task`, `run_ended` |
| RUN-REC-22 | observation | works | What a run wrote says that a run wrote it, also when it runs on a person's own key. | `version.via`, `sign_in` |
| RUN-REC-23 | observation | each error | A run that failed leaves a line that says at which step and why, and the founder can read it. | `run_ended`, `run` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A run writes its findings into the records for the same reason however it goes. How it goes is under function and behavior.
- structure, each error, edges, two at once, dies halfway: A run is one row with one open copy. A second copy is refused under function, and there is no other odd shape it can take.
- derivation, edges, two at once, dies halfway: Whether a step is due is one lookup of the versions it would read now. It has no error, race or half that reading the records does not already have.
- effects, works, each error, edges, two at once, dies halfway: A run's changes to the records stay inside. Its mail goes over the connection from the outside tools, below.
- observation, edges, two at once, dies halfway: A run leaves one line when it ends. How long it waited, who else tried and where it was killed are read from its trace.

## Screens to records

What passes:

- a decision: the draft's uuid, yes or no, the reason, the person's own words if they changed any, and which revision they saw
- the statement a passkey signed, as JSON text
- back: what waits, with who wrote it and whether it is theirs to answer

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| SCR-REC-1 | purpose | works | The founder sees everything that waits for them in one place, a mail that waits for their yes included. | `RecordsShape`, `AnswersLive`, `outreach.status` |
| SCR-REC-2 | function | works | One yes makes one version, and both are kept together or not at all. | `decide`, `keep` |
| SCR-REC-3 | function | each error | A yes to something that changed since the person read it is refused, and they are shown it again. | `draft.rev`, `decide` |
| SCR-REC-4 | function | edges | A person may put their own words in with the yes. The record holds their words, and the draft still holds what was asked. | `decide`, `draft.value` |
| SCR-REC-5 | function | two at once | Two people who approve the same thing at once make one version, and the second is told. | `decide`, `version` |
| SCR-REC-6 | function | dies halfway | A page that is closed right after the touch loses nothing: the answer is kept before the work starts. | `answer`, `AnswersLive` |
| SCR-REC-7 | authority | works | A yes from the page counts only with a touch of the person's own passkey over the exact answer. | `Statement`, `answer` |
| SCR-REC-8 | authority | each error | Nobody approves their own work while somebody else may, and the record never hides that they did it alone. | `mine_to_decide`, `others_approve` |
| SCR-REC-9 | authority | edges | A person may approve something that rests on what they may not read, without being shown it. | `decide`, `must_have_read` |
| SCR-REC-10 | behavior | works | The founder says yes or no to an invitation on the same page as to any other question. | `AnswersLive`, `permit_change` |
| SCR-REC-11 | behavior | each error | A no from a person comes with their reason, and what wrote the draft can read it. | `decide`, `draft.verdict` |
| SCR-REC-12 | behavior | two at once | A question that was answered in the terminal first takes nothing from the page. | `decide`, `AnswersLive` |
| SCR-REC-13 | structure | works | What a person signed is kept word for word, beside the version it made. | `answer`, `Statement` |
| SCR-REC-14 | derivation | works | A screen shows the mark on a record that may no longer hold, and names what changed beneath it. | `Kept`, `shaken` |
| SCR-REC-15 | observation | works | The statement a passkey signed holds the person's own words, and a hash of what they had in front of them. | `Statement`, `draft.rev` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: What a screen is for stays the same when it fails to load, is empty, is open twice or is closed. Each of those is under function or behavior.
- authority, two at once, dies halfway: The page holds no rights of its own: it passes a person's key on, and the races and crashes of a key are under identity.
- behavior, edges, dies halfway: An answer is not yet given or given. There is no edge between them, and the crash after the touch is under function.
- structure, each error, edges, two at once, dies halfway: A signed statement is written once and never edited, so it cannot be malformed later, doubled or half written.
- derivation, each error, edges, two at once, dies halfway: A screen repeats what the records worked out and computes nothing, so its failures, edges and races are those of `shaken`.
- effects, works, each error, edges, two at once, dies halfway: A screen writes to the records and nowhere else. A yes on it lets a mail go, and the outside tools send it.
- observation, each error, edges, two at once, dies halfway: What was refused, odd or cut off on a screen is seen in the page's traces. The records keep only answers that were given.

## Outside tools to records

What passes:

- a question for one address: `address_for('o-1')`, and back one email address
- the start and the end of a call: key, hashes of what was asked and allowed, state, outcome with the tool's own ids
- a yes: the hash of exactly what was seen
- a reply: the mail's id at Gmail, its time, and what it answers, without its words

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| OUT-REC-1 | purpose | works | The invitation's row says `sent` only because Gmail said so. | `outreach.status`, `call.state` |
| OUT-REC-2 | function | works | The program that writes the draft gets the one address of the one mail it writes. A guest with no address is said so. | `address_for`, `contact_detail.value` |
| OUT-REC-3 | function | each error | When Google no longer takes the sign-in, the connection's row says `failing`, and nothing leaves. | `connect_seen`, `account` |
| OUT-REC-4 | function | edges | A guest who said no between the plan and the draft gets no draft, and their address is not given out. | `address_for`, `contact.said_no_at`, `call_off` |
| OUT-REC-5 | authority | works | A mail leaves only after a person said yes to it. An AI's yes is refused. | `permit`, `permit_change` |
| OUT-REC-6 | authority | each error | Nobody can write by hand that a mail left: not an AI, not a person who names a call, not one who forges the seal. | `truly_sent`, `outreach.call` |
| OUT-REC-7 | authority | edges | Only the person who owns a mailbox uses it, also when somebody else in the business may do everything. | `account`, `permit` |
| OUT-REC-8 | behavior | works | The invitation follows its call and nothing else: `sending` when the call starts, then `sent`, `failed` or `maybe-sent`. | `call_has_outreach`, `outreach.status`, `call.state` |
| OUT-REC-9 | behavior | each error | A mail Gmail turned down gives the reason and is not tried again. One turned down for too many calls may be. | `call_end`, `call.state` |
| OUT-REC-10 | behavior | edges | When Gmail cannot say whether a mail left, the row says `maybe-sent` until a person looked, and what they saw stands. | `call_looked`, `outreach.status` |
| OUT-REC-11 | behavior | two at once | Two programs that send the same invitation make one call. | `call_begin`, `call` |
| OUT-REC-12 | behavior | dies halfway | A program that dies during a call leaves `sending`. The next one looks in Gmail before it does anything. | `call.lands_by`, `call_begin` |
| OUT-REC-13 | structure | works | An invitation names the one call that carried it, and a reply names the mail it answers and where its words are. | `outreach.call`, `outreach.reply_to`, `outreach.message_ref` |
| OUT-REC-14 | structure | edges | The founder's own address is kept only as a sealed hash, enough to notice another mailbox. | `account.account_hash`, `keyed` |
| OUT-REC-15 | derivation | works | A yes covers the exact words that were seen. When the draft changes, the yes no longer counts. | `permit.covers`, `call_stands` |
| OUT-REC-16 | derivation | each error | An AI reads a guest's reply and says how it reads it. A clear no counts at once. A yes, a later or an unclear one counts only when a person has confirmed it. | `outreach.answer`, `outreach.reply_to` |
| OUT-REC-17 | derivation | each error | A no that was read wrongly is taken back by a person, and never by an AI or a run. | `contact.said_no_at` |
| OUT-REC-18 | effects | works | The mail leaves once, and its row is written before it leaves and after. | `call_begin`, `call_end` |
| OUT-REC-19 | effects | each error | A mail that never left is found to be missing, and is then sent once. | `call_looked`, `call.n` |
| OUT-REC-20 | effects | edges | When a guest is deleted, their address also goes from the draft in the founder's mailbox. | `forget` |
| OUT-REC-21 | effects | two at once | Eight programs sending the same mail at once send one. | `call_begin` |
| OUT-REC-22 | effects | dies halfway | A mail that left before we heard so is found in Gmail, and never sent a second time. | `call.state`, `call_looked` |
| OUT-REC-23 | observation | works | Each call keeps who asked, through which AI, for which mail, when it ended and what the tool said, without a word of the mail. | `call`, `call.outcome`, `call.via` |
| OUT-REC-24 | observation | each error | A call that failed keeps the tool's own reason. | `call.state`, `call.outcome` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The row tells the truth about the mail in every case, or it is of no use. Each case is under effects.
- function, two at once, dies halfway: A second or a cut-off call to a tool is a question about what left the business, and is answered under effects.
- authority, two at once, dies halfway: A yes is one row, written once. When it is used twice or cut off, the row that is counted is the call, not the yes.
- structure, each error, two at once, dies halfway: One key and one number for each try make a second row for the same try impossible. That try's failures are under behavior.
- derivation, edges, two at once, dies halfway: What a yes covers is one hash compared with one hash. It is equal or it is not.
- observation, edges, two at once, dies halfway: Every try has a row of its own from before it starts, so odd, doubled and dead calls are seen the same way as good ones.

## Records to traces

What passes:

- a span for each statement: the SQL with $1 in place of every value, how long it took, and whether it failed

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| REC-TRA-1 | purpose | works | From an invitation's row the founder can open everything that happened to it, from the plan to the reply. | `version`, `draft`, `call` |
| REC-TRA-2 | function | works | Each change makes one span that names the kind of record, its id, its version and the person's code. | `RecordsLive` |
| REC-TRA-3 | function | each error | A trace that cannot be written never stops or undoes a change. | `naiveTracer` |
| REC-TRA-4 | authority | works | Only those who may read a record may read its trace, and nobody reads another business's. | `naiveTracer` |
| REC-TRA-5 | structure | works | No span holds a value, an address or a key, whatever the record says. | `naiveTracer`, `RecordsLive` |
| REC-TRA-6 | structure | each error | A refused change makes a span that ends in the rule's name and not in the refused words. | `asRefused` |
| REC-TRA-7 | observation | works | One invitation is one trace, also when three programs carried it over several days. | `version`, `run` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A trace explains a row, whatever happened to the row. Whether the trace is there is under function.
- function, edges, two at once, dies halfway: A span is handed over after the change is kept. A long, crowded or broken trace can only lose lines of the trace.
- authority, each error, edges, two at once, dies halfway: Until it is decided where traces are kept, there is no right to refuse, stretch, race or lose.
- behavior, works, each error, edges, two at once, dies halfway: A span has no states of its own on this connection: it is opened and closed by the call it describes.
- structure, edges, two at once, dies halfway: Spans carry ids of a fixed form and the shape of the statement, so length, number and cuts do not change what may be in them.
- derivation, works, each error, edges, two at once, dies halfway: Nothing is worked out from a trace here. When a number is wanted, such as how many were invited, it is counted from the rows.
- effects, works, each error, edges, two at once, dies halfway: Traces stay on our own side today. Sending them to a service would be an outside effect, and is part of the traces layer.
- observation, each error, edges, two at once, dies halfway: This connection is itself how everything else is seen. Seeing the traces fail belongs to the traces layer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| store/postgres/tables.sql | `version`, `rests_on`, `draft`, `taken_back`, `version.n`, `version.value`, `version.person`, `version.via`, `version.at`, `version.task`, `draft.rev`, `draft.verdict`, `draft.value`, `change`, `decide`, `keep`, `refuse`, `hold_still`, `must_have_read`, `shaken`, `newest`, `mine_to_decide`, `others_approve`, `one_open_draft`, `access`, `member`, `role_right`, `business`, `access.token_sha256`, `access.until`, `access.via`, `member.until`, `sign_in`, `sealed`, `who`, `me`, `through`, `present`, `types`, `i_can`, `still_approved`, `rights_changed`, `run`, `task_done`, `answer`, `one_open_run`, `run_ended` | pull request 1709 |
| store/postgres/records.ts | `RecordsLive`, `asRefused`, `RecordsShape`, `Kept`, `Change` | pull request 1709 |
| store/postgres/tables.ts | `makeTables` | pull request 1709 |
| invitation/tables.sql | `contact`, `contact_detail`, `outreach`, `interview`, `need`, `interview_need`, `said`, `do_not_contact`, `outreach.status`, `outreach.call`, `outreach.message_ref`, `outreach.reply_to`, `outreach.answer`, `contact.said_no_at`, `contact.found_through`, `interview.minutes`, `interview.problem_first`, `need.met_when`, `interview.consent_at`, `contact_detail.value`, `one_invitation`, `version.as_columns`, `call_off`, `forgotten`, `still_welcome`, `truly_sent`, `with_consent`, `amend`, `address_for`, `forget`, `fingerprint`, `call_has_outreach` | a draft, on no branch |
| store/postgres/jobs.ts | `makeJobTables` | pull request 1709 |
| engine/program/postgres-keeper.ts | `postgresKeeper`, `told` | pull request 1709 |
| interfaces/signed-in.ts | `signedInWith` | pull request 1709 |
| interfaces/page/answers.ts | `AnswersLive` | pull request 1710 |
| interfaces/page/statement.ts | `Statement` | pull request 1710 |
| interfaces/page/page.sql | `answer` | pull request 1710 |
| store/postgres/connections.sql | `account`, `permit`, `call`, `account.account_hash`, `permit.covers`, `call.state`, `call.outcome`, `call.n`, `call.via`, `call.lands_by`, `call_begin`, `call_end`, `call_looked`, `connect_seen`, `permit_change`, `call_stands`, `keyed` | pull requests 1708 and 1712 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
