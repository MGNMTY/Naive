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

A mail that Naive wrote as a draft waits here too, at `/m/<mail>`, in the same list as the questions.
The page reads it back from Gmail each time and shows from whom, to whom, the subject and every word, in a frame of its own.
A yes covers all of that mail: when anything in it changes, Naive does not send it and it waits here again.
A no deletes the draft.

```mermaid
stateDiagram-v2
    [*] --> waits: Naive writes the draft
    waits --> agreed: a yes to exactly this
    agreed --> waits: it changed in Gmail
    agreed --> sent: whoever wrote it sends it
    waits --> deleted: a no
    waits --> gone: the person sent or deleted it in Gmail
    sent --> [*]
    deleted --> [*]
    gone --> [*]
```

## Where things are

| Path | Holds |
|---|---|
| [`page.sql`](./page.sql), [`tables.ts`](./tables.ts) | The tables of signing in and of what was signed, the role `naive_page`, and the two functions that give a first link and a person's keys. |
| [`sign-in.ts`](./sign-in.ts) | Better Auth and its passkeys on Postgres (EE-363). |
| [`statement.ts`](./statement.ts) | The words a passkey signs, and what the browser and the server say to each other. |
| [`view.ts`](./view.ts) | A question in plain words. |
| [`answers.ts`](./answers.ts) | Look, ask, answer, and what came of an answer. |
| [`accounts.ts`](./accounts.ts) | `/accounts/gmail`: a person connects their own Gmail, sees which mailbox it is, and disconnects it. |
| [`mails.ts`](./mails.ts) | `/m/<mail>`: a person reads a mail that waits in their own Gmail as its reader will get it, and says yes or no to exactly that. |
| [`signing.ts`](./signing.ts) | A touch of the passkey on one exact statement, for an answer, for an account and for a mail. |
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
- `node packages/naive/src/interfaces/tests/page-mail-test.ts` reads, agrees to and turns down mails on the page, with the same stand-in.
  It plays the run that writes a draft and sends it.
  No real mailbox has been read here yet.
- `node test.ts` runs none of the three, because CI has no Postgres.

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
- A run that writes the invitation, waits for this yes and then sends it: not built.
  Until then a yes is written down and nothing sends the mail by itself.
- Changing the words of a mail on the page: not built, so a person changes the draft in Gmail.
- Showing the formatting, links, pictures and files of a mail that was edited in Gmail: not built.
  The page says that they are there.
