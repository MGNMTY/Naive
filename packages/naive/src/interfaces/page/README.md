# page

Up: [interfaces](../README.md)

## What this is

Naive's own page, where a person who is asked something signs in with a passkey, reads the question and answers it.
A harness shows its link, `/q/<question>` ([`ask-person.ts`](../mcp/ask-person.ts), EE-554, [talking with a harness](../../../../../docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md)).
Everything is kept in Postgres.

The link carries no right of its own.
Signing in lets a person read what waits for them, in all their businesses, and nothing of anybody else.
Each answer asks for the passkey again, and the passkey signs that exact answer to that exact sight of the question, so an assistant that holds a signed-in browser answers nothing.

```mermaid
stateDiagram-v2
    [*] --> open: a run asks
    open --> asked: a button is pressed
    asked --> open: no touch in 5 minutes
    asked --> signed: the passkey signs this answer
    signed --> taken: the run records it as the person
    signed --> not_taken: it changed, was answered elsewhere, or was sent back
    not_taken --> open: it still waits
    taken --> [*]
```

## A guest's agreement

The guest was invited by the business, so nothing they see on this page names Naive. The page's script still does.

`/agree#<secret>` is for somebody invited to a talk.
It has one box, that the talk is recorded and the recording and transcript kept, and it is never ticked beforehand. The business's privacy policy opens under it, from the same words the guest answers to, so a business needs no website and an answer always leads back to the policy that was read.
The answer goes to the database, where [`consent.sql`](../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.sql) refuses a recording, a transcript or a quote of a guest who did not agree before the talk began. The founder's own findings from the talk need no yes.
The words are in [`consent.ts`](../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.ts): no link is made for a business until a person there agrees them, the policy included. Torian agreed the policy's words on 2026-12-26, for Magnanimity's interviews (EE-563).

```mermaid
stateDiagram-v2
    [*] --> unanswered: the link is opened
    unanswered --> answered: the box is saved, ticked or not
    answered --> answered: changed before the talk begins
    answered --> begun: the talk begins
    begun --> begun: a yes is taken back, never given
```

Whoever can read the invitation can answer it, and that includes the founder, whose sent mail holds the link.
What was kept stays after a no and after the guest's name and address are deleted.

## Where things are

| Path | Holds |
|---|---|
| [`page.sql`](./page.sql), [`tables.ts`](./tables.ts) | The tables of signing in and of what was signed, the role `naive_page`, and the two functions that give a first link and a person's keys. |
| [`sign-in.ts`](./sign-in.ts) | Better Auth and its passkeys on Postgres (EE-363). |
| [`statement.ts`](./statement.ts) | The words a passkey signs, and what the browser and the server say to each other. |
| [`view.ts`](./view.ts) | A question in plain words. |
| [`answers.ts`](./answers.ts) | Look, ask, answer, and what came of an answer. |
| [`accounts.ts`](./accounts.ts) | `/accounts/gmail`: a person connects their own Gmail, sees which mailbox it is, and disconnects it. |
| [`guest.ts`](./guest.ts) | `/agree`: a guest with no account says whether a talk may be recorded and kept. |
| [`signing.ts`](./signing.ts) | A touch of the passkey on one exact statement, for an answer and for an account. |
| [`server.ts`](./server.ts), [`serve.ts`](./serve.ts) | The routes, and the command that serves them. |
| [`first-passkey.ts`](./first-passkey.ts) | Gives a person the link that adds their first passkey. |
| [`browser/`](./browser) | The one HTML page, its style and its script. |

## Run and test

- `node packages/naive/src/interfaces/page/serve.ts` serves the page.
  It reads `NAIVE_PAGE_URL`, `NAIVE_PAGE_DATABASE_URL` (as `naive_page`), `NAIVE_SIGN_IN_SECRET`, `NAIVE_DATABASE_URL` (as `naive_app`) and `NAIVE_JOBS_URL` (as `naive_jobs`).
  To connect Gmail it also reads `NANGO_API_KEY`.
  `NAIVE_PAGE_DATABASE_URL` can act as anybody, so it stays on the server and no assistant gets it.
- `node packages/naive/src/interfaces/page/first-passkey.ts` prints a person's link, from their own `NAIVE_KEY`.
- `node packages/naive/src/interfaces/tests/page-test.ts` runs the real MCP server, the real process 1.1.1 and the page on a local Postgres, and opens it in Chromium with a virtual passkey.
  With `--pictures <folder>` it keeps a picture of each screen.
- `node packages/naive/src/interfaces/tests/page-gmail-test.ts` connects a Gmail on the page, with [a stand-in for Nango and Google](../../engine/connections/nango-for-tests.ts).
  No real account has signed in here yet.
- `node packages/naive/src/interfaces/tests/page-agree-test.ts` answers as a guest in Chromium and looks in the database. It takes `--pictures <folder>` too.
- `node test.ts` runs none of them, because CI has no Postgres.

## How it connects

- Calls: [`signed-in.ts`](../signed-in.ts) with a short key of the signed-in person, so the tables decide what they see and change, and [`handOver`](../cli/process.ts), which the terminal uses too.
- Connects accounts through [the connection port](../../engine/connections/README.md). The link to Google holds a secret, so it goes to the browser that signed for it and is not kept.
- An answer goes on by itself once it is signed.
  The person may close the page, and `sign_in.answer` keeps what came of it.

## Not built

- Whoever holds a person's own key before they have a passkey can add the first one: not built is a code to their email that proves it is them, as the hosted sign-up does.
- A second passkey, and a way back when the only one is lost: not built.
- Telling the founder that somebody else opened the link, and the email after 15 minutes: not built.
- A limit on how often one browser may ask: not built.
- A question that asks for an account by itself, so that a harness opens this screen when a step needs a mailbox: not built.
- Showing a mail and taking the yes to send it: not built.
- The guest's link in the invitation mail, and a mail to the guest that says what was answered: not built.
- Stopping a meeting tool from recording: not built. The database refuses to keep the recording.
