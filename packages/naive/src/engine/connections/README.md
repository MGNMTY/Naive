# connections

Up: [engine](../README.md)

## What this is

The one way a step reaches a tool outside the business ([EE-553](../../../../../docs/decisions/EE-553.json), [EE-555](../../../../../docs/decisions/EE-555.json)). A step asks the connection port for a job by its name, such as sending a mail. The port checks that the tool is connected and that a person said yes, writes the call down in Postgres, and only then asks the vendor. Nango is the vendor and Gmail is the one tool. [The design](../../../../../docs/master/C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md) says why.

Its tests run on a real Postgres against a stand-in for Nango and Gmail. None of them reaches the real Gmail, and [what the code expects of it](#what-it-expects-of-gmail-and-nango) is below.

## Where things are

| Path | Holds |
|---|---|
| [`port.ts`](./port.ts) | The port, `Connections`, and the errors a call can end with. `Outside` is what a vendor must do, so another vendor is another adapter. |
| [`nango.ts`](./nango.ts) | The Nango adapter, the only file that knows Nango. It reads `NANGO_API_KEY`. |
| [`gmail.ts`](./gmail.ts) | Gmail: its connection record, its jobs, and `draftMail`, `seeMail`, `permitMail` and `sendMail`. |
| [`reading-mail.ts`](./reading-mail.ts) | The parts, the headers and the one address of a mail as Gmail gives it. Pure. |
| [`../../store/postgres/connections.sql`](../../store/postgres/connections.sql) | The tables, and the functions that decide who may connect, who said yes and whether a change may be made. The app cannot write these tables itself. |
| [`connections-test.ts`](./connections-test.ts), [`business-for-tests.ts`](./business-for-tests.ts), [`nango-for-tests.ts`](./nango-for-tests.ts) | The tests, the business each one starts with, and the stand-in for Nango and Gmail. |

## Signing in

1. `askToSignIn(who, GMAIL)` gives a connection and a link, with the time until which Nango keeps the link open. The link holds a secret: give it to that person, and never store or log it.
2. Ask `signedIn(who, GMAIL, connection)` every few seconds. It says `connected` with the address of the account, `waiting` or `expired`. While the sign-in is of another account than the connection was made with, it fails with `another-account`.
3. Show the address. If it is the wrong account, call `end` and ask again. A connection that is connected gets no new link (`connected-already`), because the link could bring in another account behind it. A sign-in that turns out to be of another account makes the connection `failing`.

The port asks Nango only whether there is a sign-in, so a person's no at Google looks like `waiting` until the link runs out. After `expired`, ask again: the connection stays the same and the link is new.

When the service later refuses the sign-in, the connection becomes `failing` and `failed_why` on its row in `account` says why. Nothing leaves over it until the person signs in again, which clears the reason.

## Sending one mail

`draftMail` puts the draft in the founder's own mailbox. `seeMail` reads it back with a hash of its addresses, its subject, its words and the name, type and size of each file, and `permitMail` keeps their yes to that hash. That a mail needs a yes stands in the connection's record, and only the connection's owner changes that part, in person. `sendMail` reads the draft once more and refuses with `changed-since` when it differs. The caller also gives the one address the mail was planned for, and a draft that goes anywhere else, or to anyone more, is refused with `another-address`, even after a yes. The record of a call keeps ids and hashes, and never an address or a word of the mail.

```mermaid
stateDiagram-v2
  [*] --> Calling: allowed, and written down
  Calling --> Done: Gmail answers
  Calling --> Failed: Gmail turns it down
  Calling --> Unclear: no answer in 60 seconds
  Unclear --> Done: looked, and it is there
  Unclear --> Failed: looked, and it is not
  Done --> [*]
  Failed --> [*]
```

An unclear mail is looked for only once it can no longer land, three minutes after it left. Until then `sendMail` fails with `Unclear`. After that, asking again makes it look first. When Gmail cannot say, or the connection is not connected any more, a person looks, and `looked` keeps what they saw.

A lost draft is looked for by its subject and by a header of our own, `X-Draft-Mark`. The code expects Gmail to drop that header once a person changes the draft, and to find every draft whose subject holds the same words. So one of those with no mark means a person has to look, and no second draft is made. A lost draft whose subject the person changed, or that they sent themselves, is not found, and a second one is made. It waits for a yes like any other.

## What it expects of Gmail and Nango

These are expectations and not findings. The code rests on them, and the stand-in answers this way. No run on a real account has left a receipt, so this folder does not show that any of them is so.

- Gmail replaces a draft's Message-ID with its own, so a draft cannot be found by ours.
- Gmail keeps a header of our own on a draft until a person changes the draft. Then it rewrites the mail without it. It has no search for such a header.
- A search for words in the subject finds every draft whose subject holds them.
- A sent mail is in its draft's own conversation, and the draft waits until the mail has left.
- Too many calls are a 429, or a 403 whose reason says so.
- Nango gives Gmail's own no as a 424 with Gmail's status under `upstream`. When the person took the access away at Google, the same 424 holds Nango's own `invalid_credentials`. A 4xx of Nango's own is for a call that never reached Gmail.
- Nango may still hold a sign-in that Gmail refuses, until the person signs in again.

## Run and test

- `node packages/naive/src/engine/connections/connections-test.ts`: starts a Postgres of its own and prints one line for each test. It needs no key and reaches nothing outside.

## How it connects

- Called by: nothing yet.
- Calls: [`Records`](../../store/postgres/records.ts) for who is asking, and Nango over HTTPS.
- Loaded by: [`makeTables`](../../store/postgres/tables.ts), which makes these tables with the others.

## Not built

- Not built: replies and every other incoming event, so Naive does not notice an answer, a reminder that is due, or a guest who said no.
- Not built: a limit on how many mails leave in a day, and on what the calls cost.
- Not built: Outlook, and any tool other than Gmail.
