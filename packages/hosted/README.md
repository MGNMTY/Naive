# hosted

Up: [packages](../README.md)

## What this is

The Naive platform: the Worker that Naive runs for people, as [the view of the hosted Naive platform](../../docs/master/D13-hosted-platform/README.md) designs it. Today it answers for accounts only, with Better Auth hosted by ourselves ([EE-363](../../docs/decisions/EE-363.json)): a person signs up from the command line, adds a passkey on one small page, and is the same person when an assistant connects over MCP. It runs on one machine in Cloudflare's own runtime. It is not deployed.

An installed Naive never carries this package. The command line knows the Naive platform by its contract alone, [`contract.ts`](../naive/src/interfaces/sign-up/contract.ts).

## How a person signs up

```mermaid
sequenceDiagram
  participant P as Person
  participant C as Command line
  participant W as Worker
  participant B as Page in the browser
  P->>C: naive sign-up, then an email address
  C->>W: ask for a code
  W-->>P: a mail with six digits
  P->>C: the code
  C->>W: address and code
  W-->>C: a page address, a code to compare, a secret to collect with
  C->>B: opens the page
  P->>B: touches the passkey (adds it, when the account has none)
  B->>W: what the passkey signed
  C->>W: collect, every second
  W-->>C: a session, once
  P->>C: name, country, time zone, the organization's name
```

A mailed code opens nothing. It starts a request that only the account's passkey finishes, and the one exception is an account that has never had a passkey: there the page adds the first. An account with a passkey never gets another from a mailed code, however the page is gone round.

## Where things are

| Path | Holds |
|---|---|
| [`src/worker.ts`](./src/worker.ts) | The entry point: which paths are open, the headers on every answer, and the services each request builds |
| [`src/accounts/settings.ts`](./src/accounts/settings.ts) | Better Auth's settings, and the first passkey's rule |
| [`src/accounts/accounts.ts`](./src/accounts/accounts.ts) | The `Accounts` service: ask, start, collect, who, sign out |
| [`src/accounts/api.ts`](./src/accounts/api.ts), [`src/accounts/browser.ts`](./src/accounts/browser.ts), [`src/accounts/mcp.ts`](./src/accounts/mcp.ts) | The three doors: the command line's API, the page's steps, and the MCP endpoint with its one tool, `who_am_i` |
| [`src/accounts/address.ts`](./src/accounts/address.ts), [`src/accounts/seal.ts`](./src/accounts/seal.ts), [`src/accounts/limits.ts`](./src/accounts/limits.ts) | The hash an address is kept as, the seals on everything handed out, and how many codes may be asked for |
| [`src/accounts/mail.ts`](./src/accounts/mail.ts), [`src/accounts/founder-space.ts`](./src/accounts/founder-space.ts) | Two ports: mail, over Cloudflare Email Service or a mailbox in memory, and the person's own space, in memory |
| [`src/accounts/tables.ts`](./src/accounts/tables.ts) | Every table and column of the accounts database, and what each may hold |
| [`src/page/`](./src/page) | The page: its words and look (`html.ts`) and its script (`page.ts`) |
| [`migrations/`](./migrations) | The database: Better Auth's tables, made from the settings, and the Naive platform's own |
| [`local/`](./local) | The Naive platform on one machine: the build, the start, and secrets made at each start |
| [`tests/`](./tests) | A person (`person.ts`) and an assistant (`assistant.ts`) that act on the real thing, the tests, and the founder's run |
| [`wrangler.jsonc`](./wrangler.jsonc) | What Cloudflare needs to know, with every secret by name only |

## Run and test

- `node packages/hosted/local/platform.ts` starts the Naive platform at `http://localhost:8787` and shows the mail it sends. In another terminal, `NAIVE_PLATFORM_URL=http://localhost:8787 node packages/naive/src/interfaces/cli/naive.ts sign-up` signs you up to it, with the passkey of the computer you sit at.
- `node packages/hosted/tests/founder-run.ts <folder>` does a whole sign-up and every refusal as a person would, and writes what was seen, with pictures.
- `node --test packages/hosted/tests/sign-up-test.ts`, and `refusals-test.ts`, `assistant-test.ts` and `tables-test.ts` beside it. They need Chromium, at `/opt/pw-browsers/chromium` or where `CHROMIUM` says, and pass without a run when there is none.
- `node packages/hosted/local/migrations.ts --write` writes the tables again after a change of settings.

## How it connects

- Called by: [`packages/naive/src/interfaces/sign-up/`](../naive/src/interfaces/sign-up), the command line's side, over HTTP.
- Calls: [`packages/kernel`](../kernel/README.md) for files, processes and errors on one machine. The Worker itself calls Better Auth, D1 and the mail binding.

## What a live Worker needs

- Secrets, set by a person and never written in a file: `ACCOUNTS_SECRET` (Better Auth's secret and the key of the seals), `ADDRESS_KEY` (the key of the address hash: changing it makes every account unfindable by its address) and `TOKEN_SIGNING_KEY` (a private Ed25519 key as a JSON Web Key with a `kid`).
- Variables: `PLATFORM_ORIGIN`, `PASSKEY_DOMAIN` and `MAIL_FROM`.
- Bindings: `ACCOUNTS` (D1), `EMAIL` (Email Service, with its sending domain) and `PER_CONNECTION` (a rate limiter).

`PASSKEY_DOMAIN` is a promise. A browser gives a passkey only to the domain it was made for and that domain's subdomains, so a passkey made for one domain never works on another. Choose the domain before the first person signs up.

## Not built

- The object that holds a founder's own space is not built. The names and the organization live in memory here and are gone at a restart, and `src/worker.ts` has no default export until that object exists.
- Adding a second passkey, taking one away, and getting back in after the only passkey is lost are not built. Until they are, a person who loses their only passkey loses the account.
- The address encrypted under the account's own key is not built, so the Naive platform can mail a person only while they are typing their address.
- Changing the address and erasing an account are not built.
- Client ID Metadata Documents, which MCP prefers to an assistant registering itself, are not built.
- The sweep that removes ended codes, requests and sessions is not built. They open nothing, and they stay as rows.
- Tying the browser to the computer the command line runs on is not built. Without it, somebody who gets a person to read out a mailed code and then to touch their passkey on a page they were sent is signed in as them. The page and the mail warn of it.
