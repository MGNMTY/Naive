# connections

Up: [engine](../README.md)

## What this is

The one way a step reaches a tool outside the business ([EE-553](../../../../../docs/decisions/EE-553.json), [EE-555](../../../../../docs/decisions/EE-555.json)). A step asks the connection port for a job by its name, such as sending a mail. The port checks that the tool is connected and that a person said yes, writes the call down in Postgres, and only then asks the vendor. Nango is the vendor and Gmail is the one tool. [The design](../../../../../docs/master/C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md) says why.

Its tests run on a real Postgres against a stand-in for Nango and Gmail. On 2026-12-25 it also ran on two real Gmail accounts of one person, and [what that showed](#what-the-real-run-showed) is below.

## Where things are

| Path | Holds |
|---|---|
| [`port.ts`](./port.ts) | The port, `Connections`, and the errors a call can end with. `Outside` is what a vendor must do, so another vendor is another adapter. |
| [`nango.ts`](./nango.ts) | The Nango adapter, the only file that knows Nango. It reads `NANGO_API_KEY`. |
| [`gmail.ts`](./gmail.ts) | Gmail: its connection record, its jobs, and `draftMail`, `seeMail`, `permitMail`, `sendMail`, `repliesTo` and `dropMail`. |
| [`reading-mail.ts`](./reading-mail.ts) | What a mail says, and whether a person or a machine wrote it. Pure. |
| [`../../store/postgres/connections.sql`](../../store/postgres/connections.sql) | The tables, and the functions that decide who may connect, who said yes and whether a change may be made. The app cannot write these tables itself. |
| [`connections-test.ts`](./connections-test.ts), [`replies-test.ts`](./replies-test.ts), [`business-for-tests.ts`](./business-for-tests.ts), [`nango-for-tests.ts`](./nango-for-tests.ts) | The tests, the business each one starts with, and the stand-in for Nango and Gmail that they share with the page's. |
| [`on-real-gmail-for-tests.ts`](./on-real-gmail-for-tests.ts) | The same on two real test accounts, run by a person. |

## Signing in

1. `askToSignIn(who, GMAIL)` gives a connection and a link that is good for half an hour. The link holds a secret: give it to that person, and never store or log it.
2. Ask `signedIn(who, GMAIL, connection)` every few seconds. It says `connected` with the address of the account, `waiting` or `expired`.
3. Show the address. If it is the wrong account, call `end` and ask again.

Nango sends nothing when a person says no at Google, so a no looks like `waiting` until the link runs out. After `expired`, ask again: the connection stays the same and the link is new.

When the service later refuses the sign-in, the connection becomes `failing` and `failed_why` on its row in `account` says why. Nothing leaves over it until the person signs in again, which clears the reason.

## Sending one mail

`draftMail` puts the draft in the founder's own mailbox. `seeMail` reads it back with a hash of everything the founder sees, and `permitMail` keeps their yes to that hash. `sendMail` reads the draft once more and refuses with `changed-since` when it differs. The caller also gives the one address the mail was planned for, and a draft that goes anywhere else, or to anyone more, is refused with `another-address`, even after a yes. The record of a call keeps ids and hashes, and never an address or a word of the mail.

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

An unclear mail is looked for only once it can no longer land, three minutes after it left. Until then `sendMail` fails with `Unclear`. After that, asking again makes it look first. When Gmail cannot say, a person looks, and `looked` keeps what they saw.

A lost draft is looked for by its subject and by a header of our own, `X-Draft-Mark`. Gmail drops that header once a person changes the draft. So a draft with the same subject and no mark means a person has to look, and no second draft is made.

## What came back

`repliesTo` reads the conversation of a mail that Naive sent, and no other. Each reply has its mail id, its time, its words, how many files it has, and a kind:

- `person`: somebody wrote it, or nothing says otherwise.
- `automatic`: a machine answered, such as "I am away" or a notice that the mail is late.
- `returned`: the mail did not arrive.

`sameAddress` is false when it came from another address than the mail went to. The words hold whatever of the earlier mail the writer left under theirs. `whole` is false when some of it may be missing: a text that Gmail keeps apart or that cannot be read, a conversation of a hundred mails, or one the sent mail is no longer in. A reply that Gmail put in another conversation is not found at all, and nothing says so.

## Deleting a draft

`dropMail` deletes a draft that Naive made and that never left, for a person who said no or asked to be deleted. It needs no yes. It says `deleted`, `gone`, `sent` or `never-made`. While a mail or a draft may still land it fails with `Unclear` and deletes nothing, so ask again after the time it names. The caller gives the subject, which is used only to find a draft whose own answer was lost.

## What the real run showed

- A draft reads back as it was written, and without a yes it was not sent. With a yes, asked for twice, one mail arrived.
- One send had its answer thrown away, and one program was killed right after its send. Both mails were found and not sent again.
- One draft had its answer thrown away. It was found by its mark, and no second one was made. A lost draft that a person has changed was tried with the stand-in only.
- A draft that a person changed in Gmail was held back with `changed-since`, and sent after a new yes. Gmail had rewritten it as `multipart/alternative`, without our header.
- A sent mail is in its draft's own conversation. An answer written by hand was read once, as a person's.
- The run kept none of the ids Gmail gave out, so it has no receipt.
- Gmail replaces a draft's Message-ID with its own, so a draft cannot be found by ours.
- Once the person took the access away at Google, the next call said `SignInRefused`, the connection became `failing`, and nothing more left over it. Ending both connections left no sign-in at Nango.
- Nango gives Gmail's own no as a 424 with Gmail's status under `upstream`. A 404 was seen. Access taken away comes as Nango's own `invalid_credentials` inside the same 424, and Gmail's 401 was never seen.

## Run and test

- `node packages/naive/src/engine/connections/connections-test.ts` and `replies-test.ts` beside it: each starts a Postgres of its own and prints one line for each test. They need no key and reach nothing outside.
- `node packages/naive/src/engine/connections/on-real-gmail-for-tests.ts <step> <private folder>`: the same on two real accounts, on the Postgres at `NAIVE_OWNER_URL`. The steps are `links`, `mails`, `by-hand` and `ended`, and the top of the file says what a person does between them. Mail goes only between the two accounts. `mails` loses two answers and kills one program on purpose, so it takes about eight minutes.

## How it connects

- Called by: [Naive's page](../../interfaces/page/accounts.ts), where a person connects their Gmail. No step calls it yet.
- Calls: [`Records`](../../store/postgres/records.ts) for who is asking, and Nango over HTTPS.
- Loaded by: [`makeTables`](../../store/postgres/tables.ts), which makes these tables with the others.

## Not built

- Not built: a look for replies that starts by itself, and events that Gmail sends. A reply is found when a step asks, and nobody is reminded.
- Not built: a limit on how many mails leave in a day, and on what the calls cost.
- Not built: Outlook, and any tool other than Gmail.
