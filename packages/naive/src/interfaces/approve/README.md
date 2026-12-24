# approve

Up: [interfaces](../README.md)

## What this is

How a person says yes or no to a change that waits for them, without a web app. An AI connects through [`mcp/connect.ts`](../mcp/connect.ts) and writes drafts. `naive approve` lists what waits for a person in plain words, and one small page takes their answer, signed by their own passkey.

An AI can show the link and cannot answer it. The link holds no right: whoever opens it signs in, sees only what they may see, and answers only what is theirs. The passkey signs the change exactly as it was shown, and that signature is kept beside the approval, so anybody can check it again.

There is no yes or no in the terminal. An AI that holds the shell could type it too, and could read any key or password typed or kept there.

```mermaid
stateDiagram-v2
  [*] --> Waits: an AI or a person writes a change
  Waits --> Asked: the person presses yes or no on the page
  Asked --> Waits: five minutes pass, or the change looks different now
  Asked --> Approved: their passkey signs yes
  Asked --> TurnedDown: their passkey signs no
  Approved --> [*]: the next version is saved
  TurnedDown --> [*]: nothing is saved
```

```mermaid
sequenceDiagram
  actor P as Person
  participant T as naive approve
  participant B as Page, in their browser
  participant S as Server (naive_approver)
  participant D as Postgres
  T->>S: what waits for me? (their key, or their AI's)
  S->>D: drafts this person may answer
  S-->>T: the list, in plain words
  P->>T: picks one
  T->>B: opens /approve/<draft>, and waits
  P->>B: signs in with a passkey (Better Auth)
  B->>S: show me the change
  P->>B: presses yes
  B->>S: question: yes, for what I saw (its hash)
  S->>D: keeps the question, for five minutes
  P->>B: touches the passkey, which signs the question
  B->>S: the signed answer
  S->>D: in one transaction: keeps the signature, looks again, sets the verdict, saves the version
  Note over S,D: refused if the change or a record beneath it changed, a right was lost, or it was answered already
  S-->>T: approved
```

## Where things are

| Path | Holds |
|---|---|
| [`approve.sql`](./approve.sql) | What the tables themselves refuse. `naive_app`, which every AI connection uses, can approve nothing. `naive_approver`, which this server uses, can approve only with a passkey's answer kept beside it, and cannot add a passkey. Runs once after [`tables.sql`](../../store/postgres/tables.sql). |
| [`change.ts`](./change.ts) | A change in plain words: what it changes, who wrote it and from which records, and the hash of what was shown. Pure. |
| [`question.ts`](./question.ts) | The words a passkey signs. Pure. |
| [`approvals.ts`](./approvals.ts) | Listing, looking, asking and answering. |
| [`sign-in.ts`](./sign-in.ts) | Signing in with a passkey, and nothing else of Better Auth. |
| [`server.ts`](./server.ts), [`serve.ts`](./serve.ts) | The page and its routes, and the command that serves them. |
| [`page/`](./page) | The page. |
| [`cli.ts`](./cli.ts) | `naive approve`. |
| [`local/`](./local) | A test database with test people on one machine, and a way to add a passkey there. |
| [`model/`](./model) | The TLA+ model, and three configs that take one rule away and break. |
| [`tests/`](./tests) | The attacks, and the walk with pictures. |

## Run and test

Each needs `NAIVE_OWNER_URL`, a Postgres on this machine that may make databases. The organization is Magnanimity, and every person and record is a test.

- `node packages/naive/src/interfaces/approve/local/local.ts` starts it for you to try in your own browser, and prints what to do.
- `node packages/naive/src/interfaces/approve/tests/approve-test.ts` attacks it, in about five seconds.
- `node packages/naive/src/interfaces/approve/tests/walk.ts <folder>` walks it in a terminal and Chromium, and writes a transcript and pictures. `CHROMIUM` names the browser.
- `node packages/daedalus/scripts/tla.ts packages/naive/src/interfaces/approve/model Approve.cfg` says `holds`. The other three configs say `breaks`.

## How it connects

- Called by: [`cli/naive.ts`](../cli/naive.ts).
- Calls: [`store/postgres/records.ts`](../../store/postgres/records.ts), signed in as `naive_approver`.

## What it cannot stop

- A program that controls the person's own browser can change what the page shows. The passkey still needs their touch.
- Whoever holds the database owner's password, or runs the server, can do anything.
