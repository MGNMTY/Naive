# hosted

Up: [packages](../README.md)

## What this is

The Naive platform: the one Worker that Naive runs for people, as [the view of the hosted Naive platform](../../docs/master/D13-hosted-platform/README.md) designs it. In front it answers for accounts, with Better Auth hosted by ourselves ([EE-363](../../docs/decisions/EE-363.json)). Behind it are the [boxes](../naive/src/interfaces/hosted/README.md), one Durable Object each ([EE-344](../../docs/decisions/EE-344.json)). A person signs up from the command line, adds a passkey on one small page, and has their own space and their organization as records in their own boxes. An assistant that connects over MCP reads the same boxes after a touch of the passkey. It runs on one machine in Cloudflare's own runtime. It is not deployed.

An installed Naive never carries this package. The command line knows the Naive platform by its contract alone, [`contract.ts`](../naive/src/interfaces/sign-up/contract.ts), and the boxes by the acts it signs.

## How a person signs up

```mermaid
sequenceDiagram
  participant P as Person
  participant C as Command line
  participant B as Page in the browser
  participant W as Worker, in front
  participant O as The Naive platform's object
  participant X as Their boxes
  P->>C: naive sign-up, then an email address
  C->>W: ask for a code
  W-->>P: a mail with six digits
  C->>C: makes this device's key
  P->>C: the code
  C->>W: address, code and the key's public half
  W-->>C: a page address, a code to type there, and what the passkey is about to approve
  C->>B: opens the page
  P->>B: types the code, then touches the passkey (adds it, when the account has none)
  B->>W: the passkey's signature over that statement
  C->>W: collect, every second
  opt the passkey is new
    W-->>C: it waits, and this is its mark
    P->>C: yes, I made that one (no removes it)
  end
  W-->>C: a session, and the passkey's signature
  C->>O: found my space: signed by the device, approved by the passkey
  O->>X: the founding act, as it was sent
  P->>C: name, country, time zone, the organization's name
  C->>X: each answer, as an act this device signs
  P->>C: a second passkey now? (yes, or skip)
```

- **A mailed code opens nothing.** It starts a request that only the account's passkey finishes. The one exception is an account that has never had a passkey: there the page adds the first. An account with a passkey never gets another from a mailed code, however the page is gone round.
- **The page's address opens nothing.** Other programs on the computer can read it, so the page asks for a code that only the terminal shows. A passkey that was just made counts only after a yes at the terminal, which shows the passkey's mark. [How a person signs in](../../docs/master/D13-hosted-platform/signing-in.md) has the states, the limits and the models.
- **A second passkey** is offered at the end of sign-up, and later with `naive passkey add`. An account has five at most and keeps its last one. An earlier passkey says yes to each change, and every box the person is in checks that answer itself ([B12](../../docs/master/B12-authority-and-threat-model/white-box-details.md#a-persons-passkeys-across-their-boxes)). Removing one ends every sign-in and assistant it let in.
- **How many codes are mailed** is limited for one address, one place, all new addresses together and the day ([`limits.ts`](./src/accounts/limits.ts)). Part of the day's mail is kept for people who have an account.
- **The Worker in front cannot act for anyone.** The device's key is made on the device and stays there. The passkey approves that key for 12 hours, and each box checks the passkey's signature itself.
- **Which organizations a person has** stands in their own space and in no organization's box. The Naive platform's object knows which account founded which box, and not what it is called.
- **A second computer** signs in with the address, a mailed code and the same passkey, and gets a key of its own. After 12 hours the passkey is asked again, and only the page's code is typed.
- **An assistant** is let in on the same page, for 30 days, to read. It has three tools: `who_am_i`, `my_organizations` and `read_record`. Writing through an assistant is not built, because each write must first ask the person.

## Where things are

| Path | Holds |
|---|---|
| [`src/worker.ts`](./src/worker.ts) | The entry point: which paths are open, the headers on every answer, the services each request builds, and the class of the boxes |
| [`src/accounts/settings.ts`](./src/accounts/settings.ts) | Better Auth's settings, and the first passkey's rule |
| [`src/accounts/accounts.ts`](./src/accounts/accounts.ts) | The `Accounts` service: ask, start, approve, say yes to a new passkey, collect, who, let an assistant in, sign out |
| [`src/accounts/passkeys.ts`](./src/accounts/passkeys.ts) | A person's passkeys: which count, which waits, and every change with the answer that allowed it |
| [`src/accounts/api.ts`](./src/accounts/api.ts), [`src/accounts/browser.ts`](./src/accounts/browser.ts), [`src/accounts/mcp.ts`](./src/accounts/mcp.ts) | The three doors: the command line's API, the page's steps, and the MCP endpoint |
| [`src/accounts/boxes.ts`](./src/accounts/boxes.ts) | What the front may ask of the boxes itself: which space an account founded, and a read an assistant shows its approval for |
| [`src/accounts/address.ts`](./src/accounts/address.ts), [`src/accounts/seal.ts`](./src/accounts/seal.ts), [`src/accounts/limits.ts`](./src/accounts/limits.ts), [`src/accounts/place.ts`](./src/accounts/place.ts), [`src/accounts/passkey-key.ts`](./src/accounts/passkey-key.ts) | The hash an address is kept as, the seals on everything handed out, how many codes may be asked for, which network a request comes from, and a passkey's public half in the form a box reads |
| [`src/accounts/mail.ts`](./src/accounts/mail.ts), [`src/accounts/rows.ts`](./src/accounts/rows.ts) | Two ports: mail, over Cloudflare Email Service or a mailbox in memory, and the few rows this package writes beside Better Auth |
| [`src/accounts/sweep.ts`](./src/accounts/sweep.ts), [`src/accounts/later.ts`](./src/accounts/later.ts) | What removes ended rows, and work done after the answer went out |
| [`src/accounts/tables.ts`](./src/accounts/tables.ts) | Every table and column of the accounts database, and what each may hold |
| [`src/page/`](./src/page) | The page: its words and look (`html.ts`) and its script (`page.ts`) |
| [`migrations/`](./migrations) | The database: Better Auth's tables, made from the settings, and the Naive platform's own |
| [`local/`](./local) | The Naive platform on one machine: the build, the start, and secrets made at each start |
| [`deploy.ts`](./deploy.ts), [`wrangler.jsonc`](./wrangler.jsonc) | Publishing it, and what Cloudflare needs to know, with every secret by name only |
| [`tests/`](./tests) | A person (`person.ts`) and an assistant (`assistant.ts`) that act on the real thing, the tests, and the founder's run |

## Run and test

- `node packages/hosted/local/platform.ts` starts the Naive platform at `http://localhost:8787` and shows the mail it sends. In another terminal, `NAIVE_PLATFORM_URL=http://localhost:8787 node packages/naive/src/interfaces/cli/naive.ts sign-up` signs you up to it, with the passkey of the computer you sit at.
- `node packages/hosted/tests/founder-run.ts <folder>` does a whole sign-up and every refusal as a person would, reads the records back after everything stopped and started, and writes what was seen, with pictures.
- `node --test packages/hosted/tests/sign-up-test.ts`, and beside it `refusals-test.ts`, `limits-test.ts`, `passkeys-test.ts`, `devices-test.ts`, `assistant-test.ts`, `tables-test.ts`, `boxes-test.ts` and `deploy-test.ts`. All but `limits-test.ts` and the last two need Chromium, at `/opt/pw-browsers/chromium` or where `CHROMIUM` says, and pass without a run when there is none.
- `node packages/hosted/local/migrations.ts --write` writes the tables again after a change of settings.

## How it connects

- Called by: [`packages/naive/src/interfaces/sign-up/`](../naive/src/interfaces/sign-up), the command line's side, over HTTP.
- Calls: [the boxes](../naive/src/interfaces/hosted/README.md), which it carries as one class, and [`packages/kernel`](../kernel/README.md). In the Worker it also calls Better Auth, D1 and the mail binding.

## Publishing it

`node packages/hosted/deploy.ts` prints the plan: every store, table, setting, secret name and address, and the command that makes each. It starts no program and needs no account. `node packages/hosted/deploy.ts --apply` does it, only from its owner's own terminal. Run again after a failure, it goes on where it stopped. It deletes nothing and replaces no secret.

- Secrets: `ACCOUNTS_SECRET` (Better Auth's secret and the key of the seals), `TOKEN_SIGNING_KEY` (a private Ed25519 key as a JSON Web Key with a `kid`), `KEYS_MASTER` (every box's keys are under it) and `ADDRESS_KEY` (the key of the address hash: changing it makes every account unfindable by its address).
- They go to Cloudflare through a pipe, never into a file, a command line or a log. `KEYS_MASTER` is shown once, on the terminal's second screen, and nothing is published until its owner pastes it back from where they keep it. `ADDRESS_KEY` is made from it, so that the one key a person keeps brings back both what cannot be made again.
- A digest of `KEYS_MASTER` stands beside the boxes' keys. When the Worker is gone and its stores are not, the script asks for the kept key, refuses a wrong one, and never makes a new one.
- Variables: `PLATFORM_ORIGIN`, `PASSKEY_DOMAIN` and `MAIL_FROM`.
- Bindings: `ACCOUNTS` (D1), `EMAIL` (Email Service, with its sending domain), `PER_CONNECTION` (a rate limiter), `BOXES` (the Durable Objects), `LINES_EU` and `LINES_US` (R2) and `KEYS` (Workers KV).

`PASSKEY_DOMAIN` is a promise. A browser gives a passkey only to the domain it was made for and that domain's subdomains, so a passkey made for one domain never works on another. Choose the domain before the first person signs up.

## Not built

- Getting back in after the only passkey is lost is not built. A person who loses their only passkey loses the account and their boxes, and the page says so.
- Taking a passkey out of one box is not built. Whoever holds a stolen passkey can let one of their own into a box without the accounts hearing of it. The command line finds it after the next change of the person's passkeys, and says so.
- Telling a person by mail that their passkeys changed is not built, and neither is a wait before a removal counts.
- A puzzle or Cloudflare Turnstile before the first code is not built, so somebody with hundreds of networks can use up what is open for new addresses, hour after hour.
- Linking accounts to their boxes again after the accounts database is lost is not built, and no copy of that database is made outside Cloudflare's own.
- The address encrypted under the account's own key is not built, so the Naive platform can mail a person only while they are typing their address.
- Changing the address and erasing an account are not built.
- Client ID Metadata Documents, which MCP prefers to an assistant registering itself, are not built.
- Keeping the device's key in the operating system's key store is not built: it is a file that only its owner may read.
- An answer that only the computer itself can take, on an address of its own (RFC 8252), is not built. Without it, somebody who talks a person into reading out a mailed code, and then into typing another code and touching their passkey on a page they were sent, is signed in as them. The page and the mail warn of it.
