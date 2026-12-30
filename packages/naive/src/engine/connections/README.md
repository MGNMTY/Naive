# connections

Up: [engine](../README.md)

## What this is

The one way a step reaches a tool outside the business ([EE-553](../../../../../docs/decisions/EE-553.json), [EE-555](../../../../../docs/decisions/EE-555.json)). A step asks the connection port for a job by its name, such as sending a mail. For a change the port checks that the tool is connected and that a person said yes where one is needed, and writes the call down in Postgres before the change goes to the vendor. Nango is the vendor and Gmail is the one tool. [The design](../../../../../docs/master/C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md) says why.

Its tests run on a real Postgres against a stand-in for Nango and Gmail. None of them reaches the real Gmail, and [how the code reads an answer](#how-the-code-reads-an-answer) is below.

## Where things are

| Path | Holds |
|---|---|
| [`port.ts`](./port.ts) | The port, `Connections`, and the errors a call can end with. `Outside` is what a vendor must do, so another vendor is another adapter. |
| [`nango.ts`](./nango.ts) | The Nango adapter, the only file that calls Nango. It reads `NANGO_API_KEY`. |
| [`gmail.ts`](./gmail.ts) | Gmail: its connection record, its jobs, and `draftMail`, `seeMail`, `permitMail`, `sendMail`, `repliesTo` and `dropMail`. |
| [`reading-mail.ts`](./reading-mail.ts) | What a mail says, and whether a person or a machine wrote it. Pure. |
| [`../../store/postgres/connections.sql`](../../store/postgres/connections.sql) | The tables, and the functions that decide who may connect, who said yes and whether a change may be made. The app cannot write these tables itself. |
| [`connections-test.ts`](./connections-test.ts), [`replies-test.ts`](./replies-test.ts), [`too-many-calls-test.ts`](./too-many-calls-test.ts), [`business-for-tests.ts`](./business-for-tests.ts), [`nango-for-tests.ts`](./nango-for-tests.ts) | The tests, the business each one starts with, and the stand-in for Nango and Gmail. |
| [`on-real-gmail-for-tests.ts`](./on-real-gmail-for-tests.ts) | A script that a person runs on two real accounts of their own. |

## Signing in

1. `askToSignIn(who, GMAIL)` gives a connection and a link, with the time that Nango gives as the link's end. Treat the link as a secret: give it to that person, and never store or log it.
2. Ask `signedIn(who, GMAIL, connection)` every few seconds. It says `connected` with the address of the account, `waiting` or `expired`. While the sign-in is of another account than the connection was made with, it fails with `another-account`.
3. Show the address. If it is the wrong account, call `end` and ask again. A connection that is connected gets no new link (`connected-already`), because the link could bring in another account behind it. A sign-in that turns out to be of another account makes the connection `failing`.

The port asks Nango whether there is a sign-in, and is not told of a person's no. After `expired`, ask again: the connection stays the same and the link is new.

When the service later refuses the sign-in, the connection becomes `failing` and `failed_why` on its row in `outside_account` says why. No draft is made and no mail is sent over it until it is connected again, which clears the reason.

## Sending one mail

`draftMail` puts the draft in the founder's own mailbox. `seeMail` reads it back with a hash of its addresses, its subject, its words and the name, type and size of each file, and `permitMail` keeps their yes to that hash. That a mail needs a yes stands in the connection's record, and only the connection's owner changes that part, in person. `sendMail` reads the draft once more and refuses with `changed-since` when it differs. The caller also gives the one address the mail was planned for, and a draft that goes anywhere else, or to anyone more, is refused with `another-address`, even after a yes. The record of a call keeps ids and hashes, and never an address or a word of the mail.

```mermaid
stateDiagram-v2
  [*] --> Calling: allowed, and written down
  Calling --> Done: Gmail answers
  Calling --> Failed: the answer says no
  Calling --> Unclear: no answer settles it
  Unclear --> Done: looked, and it is there
  Unclear --> Failed: looked, and it is not
  Done --> [*]
  Failed --> [*]
```

When the tool says "too many calls" and how long to wait, the port waits up to 20 seconds and tries again, twice at most. What the change reads before it leaves is waited for in the same way. Each call that leaves with the change is written down as one of its own. A longer wait, or one with no time, is told as `NotTaken`, and asking again later sends the same mail once. Somebody who asks for the same change while a try of it is under way is told of the change once it is made. If that try ends with nothing made they are told `NotTaken`, or `TurnedDown` when the tool turned it down for good. Each asker keeps the wait for themselves, so somebody who asks during it reaches the tool at once.

An unclear mail is looked for only three minutes after it left, when Naive takes it that it can no longer land. Until then `sendMail` fails with `Unclear`. After that, asking again makes it look first. When Gmail cannot say, or the connection is not connected any more, a person looks, and `looked` keeps what they saw.

A lost draft is looked for by its subject and by a header of our own, `X-Draft-Mark`. When none it finds has our mark and one has no such header, that one may be ours and changed by a person. So a person has to look, and no second draft is made. A lost draft whose subject no longer holds those words, or that they sent themselves, is not found, and a second one can be made. It waits for a yes like any other.

## What came back

`repliesTo` reads the conversation of a mail that Naive sent, and no other. Each reply has its mail id, its time, its words, how many files it has, and a kind:

- `person`: somebody wrote it, or nothing says otherwise.
- `automatic`: a machine answered, such as "I am away" or a notice that the mail is late.
- `returned`: it looks like a notice that the mail did not arrive.

`sameAddress` is true only when it came from the address that the mail went to. The words hold whatever of the earlier mail the writer left under theirs. `whole` is false when some of it may be missing: the text to read, the plain one or else the HTML, is missing or cannot be read, a conversation of a hundred mails, or one the sent mail is no longer in. A reply in another conversation is not found at all, and nothing says so.

## Deleting a draft

`dropMail` deletes a draft that Naive made and that never left, for a person who said no or asked to be deleted. It needs no yes. It says `deleted`, `gone`, `sent` or `never-made`. While a call for it is unanswered, it waits or fails with `Unclear`: ask again later. `never-made` says that none was found: a lost draft whose subject no longer holds the words is not found, and can stay in the mailbox. The caller gives the subject, which is used only to find a draft whose own answer was lost.

## How the code reads an answer

What an answer that is no result counts as is decided by `send` and `whyNot` in [`nango.ts`](./nango.ts). What a look at the mailbox counts as is decided by the `look` functions in [`gmail.ts`](./gmail.ts), and what came back is read in [`reading-mail.ts`](./reading-mail.ts). Which answers the real Gmail and Nango give is not shown here, and not claimed.

## Run and test

- `node packages/naive/src/engine/connections/connections-test.ts`, and `replies-test.ts` and `too-many-calls-test.ts` beside it: each starts a Postgres of its own and prints one line for each test. They need no key and reach nothing outside.
- `node packages/naive/src/engine/connections/on-real-gmail-for-tests.ts <step> <private folder>`: a run on two real accounts, on the Postgres at `NAIVE_OWNER_URL`. The steps are `links`, `mails`, `by-hand` and `ended`, and the top of the file says what a person does between them. Mail goes only between the two accounts. `mails` loses two answers and kills one program on purpose, so it takes several minutes.

## How it connects

- Called by: nothing yet.
- Calls: [`Records`](../../store/postgres/records.ts) for who is asking, and Nango over HTTPS.
- Loaded by: [`makeTables`](../../store/postgres/tables.ts), which makes these tables with the others.

## Not built

- Not built: a look for replies that starts by itself, and events that Gmail sends. A reply is found when a step asks, and nobody is reminded.
- Not built: a limit on how many mails leave in a day, and on what the calls cost.
- Not built: Outlook, and any tool other than Gmail.
