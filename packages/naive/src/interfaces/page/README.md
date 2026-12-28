# page

Up: [interfaces](../README.md)

## What this is

Naive's own page, where a person who is asked something signs in with a passkey, reads the question and answers it.
A harness shows its link, `/q/<question>` ([`ask-person.ts`](../mcp/ask-person.ts), EE-554, [talking with a harness](../../../../../docs/master/A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md)).
Everything is kept in Postgres.

The link carries no right of its own.
Signing in lets a person read what waits for them, in all their businesses, and answer it, and nothing of anybody else.

An answer counts as a person's when it comes from this page, in their own live sign-in, and their role in that business allows it.
The page keeps it with the sign-in it came from and the question as the server showed it.
These are refused:

- an answer after signing out, after the sign-in's 12 hours, after an hour without use, or after the person's role ended, also when the page was open before;
- an answer sent from another site;
- an assistant's own key;
- an answer to a question that changed since it was shown.

An assistant that drives the person's own signed-in browser can press yes, and nothing here stops it.
What to do about that is an open question for a person to decide.

```mermaid
stateDiagram-v2
    [*] --> open: a run asks
    open --> kept: a button is pressed in a live sign-in
    kept --> taken: the run records it as the person
    kept --> not_taken: it changed, was answered elsewhere, or was sent back
    not_taken --> open: it still waits
    taken --> [*]
```

A mail that Naive wrote as a draft waits here too, at `/m/<mail>`, in the same list as the questions.
An answer to it is kept with the sign-in it came from and a hash of the mail, and never with its words.
The page reads the mail back from Gmail each time and shows from whom, to whom, the subject and every word, in a frame of its own.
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

Somebody with no account signs up here, at `/sign-up`, and their business begins.
Nothing of a business is written until the passkey is made, and then all of it is written at once: the business, its founder, and [the business's own record](../../store/postgres/begin.ts) in Discovery.

```mermaid
sequenceDiagram
    participant F as Founder's browser
    participant S as Page's server, as naive_page
    participant B as naive_begin
    participant R as Process 1.1.1
    F->>S: an address
    S-->>F: a letter with six digits, or that the address has an account
    F->>S: the digits, then a name and the business's name
    F->>S: a new passkey
    S->>B: let them in
    alt the half hour is over, or the address signed up elsewhere
        B-->>F: why, and nothing is written
    else
        B->>B: business, founder and record, in one write
        F->>S: a touch, to sign in
        S->>R: start, once
        R-->>F: the first questions
    end
```

The page answers the same for an address that has an account, so nobody learns from it who is here.
A sign-up that stops after the business began goes on with a new code to the same address.
The first process is started once, and again after two minutes if it asked nothing, as after a server that stopped.
The time zone comes from the browser.
The country is asked with the business's legal details.

## Where things are

| Path | Holds |
|---|---|
| [`page.sql`](./page.sql), [`tables.ts`](./tables.ts) | The tables of signing in and of the answers, the role `naive_page`, and the two functions that give a first link and a person's keys. |
| [`sign-in.ts`](./sign-in.ts) | Better Auth and its passkeys on Postgres (EE-363). |
| [`statement.ts`](./statement.ts) | What the browser and the server say to each other, and what is kept of an answer. |
| [`view.ts`](./view.ts) | A question in plain words. |
| [`answers.ts`](./answers.ts) | Look, answer, and what came of an answer. |
| [`who.ts`](./who.ts) | Who is signed in, and the short keys that open their businesses. |
| [`accounts.ts`](./accounts.ts) | `/accounts/gmail`: a person connects their own Gmail, sees which mailbox it is, and disconnects it. |
| [`mails.ts`](./mails.ts) | `/m/<mail>`: a person reads a mail that waits in their own Gmail as its reader will get it, and says yes or no to exactly that. |
| [`server.ts`](./server.ts), [`serve.ts`](./serve.ts) | The routes, and the command that serves them. |
| [`sign-up.ts`](./sign-up.ts), [`sign-up.sql`](./sign-up.sql) | Signing up: the code, who is coming, letting them in, and starting the first process. |
| [`post.ts`](./post.ts) | The letters that signing up sends, and where they go. |
| [`first-passkey.ts`](./first-passkey.ts) | Gives a person the link that adds their first passkey. |
| [`browser/`](./browser) | The one HTML page, its style and its script. |

## Run and test

- `node packages/naive/src/interfaces/page/serve.ts` serves the page.
  It reads `NAIVE_PAGE_URL`, `NAIVE_PAGE_DATABASE_URL` (as `naive_page`), `NAIVE_SIGN_IN_SECRET`, `NAIVE_DATABASE_URL` (as `naive_app`) and `NAIVE_JOBS_URL` (as `naive_jobs`).
  For people to sign up it also reads `NAIVE_BEGIN_DATABASE_URL` (as `naive_begin`, which can begin a business and do nothing else) and `NAIVE_MAIL`.
  To connect Gmail it also reads `NANGO_API_KEY`.
  `NAIVE_PAGE_DATABASE_URL` can act as anybody, so it stays on the server and no assistant gets it.
- `node packages/naive/src/interfaces/page/first-passkey.ts` prints a person's link, from their own `NAIVE_KEY`.
- `node packages/naive/src/interfaces/tests/page-test.ts` runs the real MCP server, the real process 1.1.1 and the page on a local Postgres, and opens it in Chromium with a virtual passkey.
  With `--pictures <folder>` it keeps a picture of each screen.
- `node packages/naive/src/interfaces/tests/page-gmail-test.ts` connects a Gmail on the page, with [a stand-in for Nango and Google](../../engine/connections/nango-for-tests.ts).
  No real account has signed in through this page yet.
- `node packages/naive/src/interfaces/tests/page-mail-test.ts` reads, agrees to and turns down mails on the page, with the same stand-in.
  It plays the run that writes a draft and sends it.
  No real mailbox has been read here yet.
- `node packages/naive/src/interfaces/tests/page-sign-up-test.ts` signs founders up on an empty Naive, up to the first question and its answer.
  The mail is a stand-in: the server prints each letter.
- `node packages/naive/src/interfaces/tests/page-sign-up-opens-test.ts` tries, for a business that just began, 25 writes that a business folder refuses.
- All five need [Postgres 18](../../store/postgres/README.md) and Chromium or Chrome.

## How it connects

- Calls: [`signed-in.ts`](../signed-in.ts) with a short key of the signed-in person, so the tables decide what they see and change, and [`handOver`](../cli/process.ts), which the terminal uses too.
- Connects accounts through [the connection port](../../engine/connections/README.md), as the person who is signed in.
  The link to Google holds a secret, so it goes to the browser that asked for it and is not kept.
- An answer goes on by itself once it is kept.
  The person may close the page, and `sign_in.answer` keeps what came of it.

## Not built

- A code to their email when a person adds a first passkey with their own key, so whoever holds that key can add it: not built.
- Mailing the letters of signing up: not built, so nobody can sign up on a server where `NAIVE_MAIL` is not `terminal`.
- A limit on how many codes one network may ask for, and a share of the day's mail kept for people with an account: not built.
  One address gets five an hour, and all of them together 900 a day.
- A database of its own for each business, made in the region the founder chose: not built.
  The choice is kept with the business, and every business still shares one database, so this page must not go live before that.
- Renaming a business on the page, and a second business for the same person: not built.
- A second passkey, and a way back when the only one is lost: not built.
- Telling the founder that somebody else opened the link, and the email after 15 minutes: not built.
- A limit on how often one browser may ask: not built.
- A question that asks for an account by itself, so that a harness opens this screen when a step needs a mailbox: not built.
- A run that writes the invitation, waits for this yes and then sends it: not built.
  Until then a yes is written down and nothing sends the mail by itself.
- Changing the words of a mail on the page: not built, so a person changes the draft in Gmail.
- Showing the formatting, links, pictures and files of a mail that was edited in Gmail: not built.
  The page says that they are there.
