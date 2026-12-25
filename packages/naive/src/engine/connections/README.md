# connections

Up: [engine](../README.md)

## What this is

The one way a step reaches a tool outside the business ([EE-553](../../../../../docs/decisions/EE-553.json), [EE-555](../../../../../docs/decisions/EE-555.json)). A step asks the connection port for a job by its name, such as sending a mail. The port checks that the tool is connected and that a person said yes, writes the call down in Postgres, and only then asks the vendor. Nango is the vendor and Gmail is the one tool. [The design](../../../../../docs/master/C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md) says why.

It has run against a stand-in for Nango and Gmail on a real Postgres. No real mail has been sent.

## Where things are

| Path | Holds |
|---|---|
| [`port.ts`](./port.ts) | The port, `Connections`, and the errors a call can end with. `Outside` is what a vendor must do, so another vendor is another adapter. |
| [`nango.ts`](./nango.ts) | The Nango adapter, the only file that knows Nango. It reads `NANGO_API_KEY`. |
| [`gmail.ts`](./gmail.ts) | Gmail: its connection record, its jobs, and `draftMail`, `seeMail`, `permitMail` and `sendMail`. |
| [`../../store/postgres/connections.sql`](../../store/postgres/connections.sql) | The tables, and the functions that decide who may connect, who said yes and whether a change may be made. The app cannot write these tables itself. |
| [`connections-test.ts`](./connections-test.ts), [`nango-for-tests.ts`](./nango-for-tests.ts) | The tests, and the stand-in for Nango and Gmail they share with the page's. |
| [`on-real-gmail.ts`](./on-real-gmail.ts) | The same on two real test accounts, run by a person. |

## Signing in

1. `askToSignIn(who, GMAIL)` gives a connection and a link that is good for half an hour. The link holds a secret: give it to that person, and never store or log it.
2. Ask `signedIn(who, GMAIL, connection)` every few seconds. It says `connected` with the address of the account, `waiting` or `expired`.
3. Show the address. If it is the wrong account, call `end` and ask again.

Nango sends nothing when a person says no at Google, so a no looks like `waiting` until the link runs out. After `expired`, ask again: the connection stays the same and the link is new.

## Sending one mail

`draftMail` puts the draft in the founder's own mailbox. `seeMail` reads it back with a hash of everything the founder sees, and `permitMail` keeps their yes to that hash. `sendMail` reads the draft once more and refuses with `changed-since` when it differs. The business keeps ids and hashes, and never an address or a word of the mail.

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

## Run and test

- `node packages/naive/src/engine/connections/connections-test.ts`: starts a Postgres of its own and prints one line for each test. It needs no key and reaches nothing outside.
- `node packages/naive/src/engine/connections/on-real-gmail.ts <private folder>`: writes one sign-in link for each of two test accounts into the folder, waits for both, then sends mail from the first to the second. It loses one answer on purpose, so it takes about five minutes.

## How it connects

- Called by: [Naive's page](../../interfaces/page/accounts.ts), where a person connects their Gmail. No step sends mail with it yet.
- Calls: [`Records`](../../store/postgres/records.ts) for who is asking, and Nango over HTTPS.
- Loaded by: [`makeTables`](../../store/postgres/tables.ts), which makes these tables with the others.

## Not built

- Not built: replies and every other incoming event, so Naive does not notice an answer, a reminder that is due, or a guest who said no.
- Not built: a limit on how many mails leave in a day, and on what the calls cost.
- Not built: Outlook, and any tool other than Gmail.
