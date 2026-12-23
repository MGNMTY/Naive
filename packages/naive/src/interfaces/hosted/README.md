# hosted

Up: [interfaces](../README.md)

## What this is

One box on the hosted Naive platform: a Durable Object that keeps its records as signed lines in its own SQLite, copies each line to R2 before anyone hears of it, and encrypts what the lines say under keys in Workers KV ([EE-344](../../../../../docs/decisions/EE-344.json), [EE-386](../../../../../docs/decisions/EE-386.json)). A Worker in front finds out who is asking. It is the smallest box that founds, writes and reads back, and it is not deployed: nothing in this repository deploys it (not built).

```mermaid
sequenceDiagram
  actor P as A founder's device
  participant W as Worker (front.ts)
  participant B as The box's Durable Object
  participant K as Workers KV (keys)
  participant R as R2 (lines)
  P->>W: POST /b/eu-7k2m.../acts, a signed act
  W->>W: is there an account, and is this a box's id?
  W->>B: the act, as it was sent
  opt the object slept
    B->>R: take back every line it shipped
  end
  B->>B: who signed, is it for this box, does it hold?
  B->>K: the key of whom each part is about
  B->>B: encrypt, append the line, set the alarm
  B->>R: the line, once, under its number
  alt R2 took it
    B-->>P: 200, the receipt
  else R2 does not answer
    B-->>P: 202, it waits: send the same again
    Note over B: the alarm ships it later
  end
```

## Where things are

| Path | Holds |
|---|---|
| [`boxes.ts`](./boxes.ts) | The two kinds of box, what each may hold, and whose key each record is under |
| [`acts.ts`](./acts.ts) | What a person's device makes: box and person ids, signed acts, the two founding acts, and the header of a signed read |
| [`front.ts`](./front.ts), [`accounts.ts`](./accounts.ts) | The Worker in front, and the port `Accounts` that says which account a request comes from |
| [`box-object.ts`](./box-object.ts) | The Durable Object: its bindings, its alarm and the one Effect runtime |
| [`box.ts`](./box.ts) | What a box does with a request and with its alarm, whatever it runs on |
| [`judge.ts`](./judge.ts), [`authority.ts`](./authority.ts), [`world.ts`](./world.ts) | The door: what it decides about one act, who signed it, and what it judges by |
| [`reader.ts`](./reader.ts), [`answers.ts`](./answers.ts) | Who may read, and what each refusal says |
| [`worker.ts`](./worker.ts), [`wrangler.jsonc`](./wrangler.jsonc) | The Worker that would be deployed, and its settings |
| [`tests/`](./tests) | The cases, and the two labs that run them: in this process, and in Cloudflare's own runtime |

## The two kinds of box

A person's own space holds who they are: `workspace-founder`, and `founder-private` with their name, country and time zone. An organization's box holds the `venture` record and its founders. Both hold signing keys. One person has one space and any number of organizations, and nothing in one box says that the other exists.

- **The first act founds the box.** It brings in the box's own record, its first person and that person's key, signed with that key. An id nobody founded answers "there is no business", and stores nothing.
- **A box's id is a region and a random part,** `eu-` or `us-`, made on the person's device. The region picks the bucket and the jurisdiction of the object. Ids are never encrypted, so an id must not name anyone. That is why the `venture` record's id is the box's.
- **What is in the open** on a stored line: ids, record types, event names, times, the signature and digests. Every field of every record is encrypted, under the key of the person it is about or of the business.

## The API

Every request needs an account. A body and every answer is JSON, and a refusal is `{ refused, message }`.

| Request | Answer |
|---|---|
| `POST /b/<box>/acts`, a signed envelope | `{ receipt: { box, seq, recordedAt, hash, outcome } }`, or 202 when it is kept and not confirmed yet |
| `GET /b/<box>/records/<type>/<id>` | `{ record: { id, value, version, line, seen } }`. An act that changes the record states `seen` |
| `GET /b/<box>/records/<type>` | `{ records }`, sorted by id |

- The same act sent again gets the same receipt. An act whose record moved since its signer read it is refused (409).
- A read carries `x-naive-signature`: a statement signed for this box and this path, good for five minutes. Whoever is not in the box is refused, whatever account they have. Within those minutes a stolen statement would be answered again.
- When R2 or the key store does not answer, a box that is awake goes on reading what it shipped, and one that wakes serves nobody (503).

## What the door does, and does not

It is the smallest door that is safe to put a founder in front of, and the kernel's door replaces `judge.ts` and the port in `authority.ts`. That one is pull request 1622, not merged. It checks an Ed25519 signature by a key the box holds, that the act is for this box, each record against its JSON Schema, a signing key by [its own kind](../../engine/kinds/signing-key.ts), and that only a founder acts.

- Limits: one act holds 1 MB, 100 lines may wait to be shipped, one call to R2 or KV may take 10 seconds, and one request may use 30 seconds of processor time. The door reads the first 1,000 people and the first 1,000 keys of a box.
- What a read or a change of one record costs grows with how many lines that record has, not with how many the box has.
- Two uses of the timeline port are about to change there, and each is in one place: `accepts` in `judge.ts`, and the clock, which only the port reads.

## Settings and secrets, by name

Bindings: `BOXES`, `KEYS`, `LINES_EU`, `LINES_US`. The one secret is `KEYS_MASTER`, 32 random bytes in base64. Whoever loses it loses every box, because every key is under it.

## Run and test

- `node packages/naive/src/interfaces/hosted/hosted-test.ts`: the cases in this process. `node test.ts` runs it.
- `node packages/naive/src/interfaces/hosted/tests/run-workerd.ts <folder>`: the same cases in workerd, with local Durable Object storage, R2 and KV, and the kernel's key store cases. `<folder>` is any folder where `npm install wrangler` was run: this repository does not depend on it, so `node test.ts` does not run this.
- `node packages/naive/src/interfaces/hosted/tests/show-workerd.ts <folder>`: plays a founder's first minutes there, and prints what was sent, answered and stored, and how long each step took.

## How it connects

- Called by: whoever is on the network, once it is deployed.
- Calls: the kernel's [host, key store and storage](../../../../kernel/README.md), the [timeline reader and the lookups](../../platform/graph/README.md), the record types' [schemas](../../records/README.md).

## Not built

- Who has an account. The deployed Worker lets nobody in until the sign-up gives it a layer of `Accounts` (not built).
- Acts signed with a passkey's session key: the only keys a box takes are Ed25519 (not built).
- Who sees whose records inside a business. Everyone in a box is a founder and sees all of it (not built).
- Erasing a person. `Keys.destroy` is there, and no act asks for it (not built).
- A receipt someone else can check, drafts, observations, overrides, files, timers and a limit on how often one person acts: the kernel's door brings the first four, and none is built here (not built).
- Changing a business's phase through this door, because its gates are not asked here (not built).
- The Naive platform's own list of boxes (`box/<id>`), closing or deleting a box, and moving one to another region (not built).
- A check that a founder's country and time zone are real: the schema of `founder-private` leaves its fields open (not built).
- Replacing the master key (not built).
