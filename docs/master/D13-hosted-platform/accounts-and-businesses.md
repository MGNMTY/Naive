# D13: accounts and the list of businesses

Up: [D13 Hosted platform](README.md)

State: designed on 2026-12-23 and not verified by Torian. He said yes to Cloudflare D1 as the store (message cmsg_01TRojivaFzywKqAKrsycdv842tXGtALxEHYHH5an1SwDa), and not to the lines below. Not built, any of it. Vendor pages were read, and [the prototype](#measured) was run, on that day.

This page says where the Naive platform keeps who can sign in and which businesses exist, what happens when one of two writes fails, and what putting the database back does. Better Auth stays the sign-in software ([EE-363](../../decisions/EE-363.json)).

## 1. The rule

**D1 answers "who is asking, and which businesses can they open?" A business's own timeline answers everything else.**

- The door never reads D1. It reads its own box ([accounts and doors](../A3-the-outside-boundary-roles-system-of-record-capabi/accounts-and-doors.md), AC-1; [the operators view](../B14-operators/README.md#rules), rule 11).
- An open account session gives nothing inside a business. Every read and every act there needs a session key that the business's own door holds ([keys](../B12-authority-and-threat-model/white-box-details.md#55-keys-enrolment-verification-and-recovery)).
- When D1 and a timeline disagree, the timeline is right, and D1 is corrected from it.

| Fact | Kept in | Its owner |
|---|---|---|
| An account: an id, a hash of the email address, the address encrypted | D1 | the person |
| The public half of each passkey that opens the account | D1 | the person |
| An account session, 30 days; a mailed code, 5 minutes; an invitation, 7 days | D1 | the Naive platform |
| Which businesses exist, their state and region | the Naive platform's own timeline, node `box/<id>`; D1 holds a copy | [the `box` kind](README.md#101-the-box-kind) |
| Which account is which person in a business | that business's timeline, the person pointer; D1 holds a copy | [the operators view](../B14-operators/README.md) |
| Names, roles, limits, clearances | that business's timeline | Human capital |
| Keys that sign acts, session keys, the recovery person | that business's timeline | [the authority view](../B12-authority-and-threat-model/README.md) |

**D1 never holds** a business's name or any content, a person's name, a role or a limit, a key that can sign, a password, a token of an outside service, a network address, or an email address anyone can read.

### One passkey, two records

Two decided lines read differently. The outside boundary view keeps passkeys with the account on the Naive platform. The authority view says a person's passkeys are records in the box. Both hold, because one passkey does two jobs:

- The account's record of it answers "who is this?" before any business is chosen. It opens the account and nothing more.
- The business's record of it is what the door checks. It approves the session key that signs acts.

Neither record is read in place of the other. That this is how the two lines are meant waits for Torian's yes. Someone who takes over an account, through its mailbox for example, sees the ids of its businesses and cannot open one.

At the start of a day a person touches their passkey once. That approves one session key for about 12 hours, and each business they open checks the same approval against its own record. The account session lasts longer, so only a new device needs a second touch.

## 2. What the tables hold

Better Auth makes its own tables. Four are ours. D1 enforces the references between them ([foreign keys](https://developers.cloudflare.com/d1/sql-api/foreign-keys/)). One database holds 10 GB and answers one query at a time ([limits](https://developers.cloudflare.com/d1/platform/limits/)). An account is a few small rows, and only sign-in, the list, invitations and founding ask for them.

```sql
create table business (            -- a copy of box/<id>, one row per business that is not deleted
  id text primary key,             -- region and a random part: eu-7k2m...
  state text not null) strict;     -- provisioning, importing, active, suspended or closing
create table member (              -- a copy of a person pointer that is joined
  business text not null references business (id) on delete cascade,
  pointer text not null, account text not null, primary key (business, pointer)) strict;
create table invitation (
  token_hash text primary key, business text not null references business (id) on delete cascade,
  pointer text not null, address_hash text not null, expires_at integer not null) strict;
create table follower (            -- how far each timeline has been copied into the tables above
  source text primary key,         -- "platform", or a business id
  line integer not null) strict;
```

The list shows a business's name by asking its box, with the person's session key. A business whose box does not answer is shown by its state and id.

### What Better Auth would store that we do not want

Read in version 1.7.31, with its passkey and email code plugins, and run on a local D1 ([measured](#measured)).

| By default it stores | What we do |
|---|---|
| The email address in plain text, in `user`, and in `verification` as `sign-in-otp-<address>` while a code is open | The front Worker gives it a keyed hash in the shape of an address, and mails the typed address itself. Verification identifiers are hashed (`storeIdentifier`), and so is the code (`storeOTP`) |
| The person's name and picture | Left empty |
| The network address and browser of each session | Off (`disableIpTracking`, and a hook that empties both). This turns off its own limiter, so the front Worker limits tries |
| Passwords, and access tokens of other sign-in services, in `account` | Neither is offered, so the table stays empty |
| Session data in a signed cookie, if its cookie cache is turned on | Left off, because an ended session keeps working until that cookie runs out |
| With the organization plugin: names, logos, roles, permissions, teams, and invitations with a plain address | The plugin is not installed. It would make a row in D1 say who may do what, which [accounts and doors](../A3-the-outside-boundary-roles-system-of-record-capabi/accounts-and-doors.md) gives to the box |

A check compares the tables and columns of a fresh database with a written list, so an upgrade cannot add one unseen. Not built.

### The two doors to D1

```ts
// The front Worker's Layer provides both. A box's Layer provides ListFollower only, so code in a box that asks
// D1 who someone is does not compile.
export interface AccountsShape {
  readonly who: (request: Headers) => Effect.Effect<Option.Option<AccountId>, AccountsUnavailable>;
  readonly businesses: (account: AccountId) => Effect.Effect<readonly Listed[], AccountsUnavailable>;
  readonly invite: (to: Invitation) => Effect.Effect<void, AccountsUnavailable>;
  readonly erase: (account: AccountId) => Effect.Effect<void, AccountsUnavailable | StillInCharge>;
}
export interface ListFollowerShape {
  readonly place: (source: Source) => Effect.Effect<Option.Option<number>, AccountsUnavailable>;
  /** Changes the list and the place in one transaction, only when the place still says `after`. */
  readonly apply: (source: Source, after: Option.Option<number>, line: number, change: ListChange) =>
    Effect.Effect<"applied" | "not next", AccountsUnavailable>;
}
```

## 3. Which of these are nodes

| Thing | Node on a graph? | Why |
|---|---|---|
| `box/<id>` | Yes, on the Naive platform's own timeline | A business cannot record that it does not exist yet, or that it is deleted |
| Person pointer, signing key, session key | On the business's timeline (the pointer and the session key are not built) | They decide who acts in that business |
| Account, its passkeys, its session, a mailed code | No | A person is outside every business. A timeline never forgets a line, and these must be forgotten. Nothing in a business is decided from them |
| An invitation | No. The person pointer it is for, `invited`, is the node | The row holds only what the mail needs |
| Rows of `business`, `member` and `follower` | No | They are copies, made again from the timelines at any time |

**Where a sign-in is observed.** Opening a session key is a line on the timeline of the business it opens, with the person's signature. Opening the account belongs to no business, so it is on no timeline. It leaves a telemetry span, `account.sign-in`, with the account id and the way used, and no address.

**The Naive platform has one timeline of its own.** It holds the `box` nodes and nothing about sign-in. It is one more Durable Object of the same kind that holds a box, named `platform`, with its lines [shipped to R2](../kernel/timeline/README.md#how-a-line-is-shipped-and-taken-back) in the same way. The actor on a line is an account id, which names nobody once the account is erased. It is not the box of Naive the company. [The box view](../A1-the-box-and-its-zones/README.md#55-machine-and-graph-state-naive-runs-on-naive-amendment-33-2026-12-14-1218z) keeps "facts that belong to no customer" in that box, and the `box` kind, which is later, is kept "outside every box". This page follows the later line, so that putting back or closing Naive's own box never touches another business. That the box view should then say so waits for Torian's yes. What Naive the company does itself, such as [reading a report](reports-across-businesses.md#6-who-may-read), is on its own box's timeline.

## 4. A business is founded and deleted across two stores

The timeline goes first and D1 last. Each step reads what is already there, so any step can run twice.

```mermaid
stateDiagram-v2
  [*] --> founded: found (a person), on the Naive platform's timeline
  founded --> founded: found again under the same id, answered with the first line
  founded --> made: its Durable Object and key exist (the alarm retries)
  made --> open: provisioned (the door)
  open --> closing: close (a person)
  closing --> open: cancel (a person)
  closing --> ended: delete (the cleanup singleton)
  ended --> shredded: data and key gone (the alarm retries)
  shredded --> [*]
```

Beside it, its row in D1 is in one of two states.

```mermaid
stateDiagram-v2
  [*] --> behind
  behind --> behind: D1 does not answer, or a line that is not next arrives
  behind --> matches: the follower applies the last line
  matches --> behind: a new line, or D1 is put back
```

In [the `box` kind](README.md#101-the-box-kind), `founded` and `made` are both `provisioning`, `open` is `active`, and `ended` and `shredded` are both `deleted`. With a folder, `importing` comes before `open`. A suspended business keeps its row, with that state.

1. The page makes the business id and keeps it before it sends anything. The person picks the region, and it cannot change later.
2. The front Worker checks the account session. It passes the signed `found` to the door of the Naive platform's timeline. The act carries the public half of the passkey that approved it, so it proves itself, and the version of the terms the founder accepted.
3. The alarm of the Naive platform's object makes the data key and starts the business's object, which writes the founder's pointer, their first key and [the yes to being billed](reports-across-businesses.md#3-the-sharing-choice) as its first lines. If the object says it has started, nothing is made again. The start names the hash of the key, and the object waits until the key it reads has that hash, because KV can show an old value for a minute or more ([the key store](keys-and-erasure.md#1-the-key-store)).
4. **The follower** copies lines into D1 in order, by [the rule every copy of a timeline follows](../kernel/projections-and-reads/README.md#what-lookups-and-the-search-index-share). It reads its place from D1, applies the next line and moves the place in one transaction. A line that is not the next one changes nothing. The Naive platform's object follows its `box` nodes. Each box follows its own person pointers.
5. A person pointer that is removed or erased takes its row in `member` with it, and any invitation still open for it.
6. A delete is a line first and the shredding second. The follower then removes the business's row, its members, its invitations and its place, in one transaction.

| What fails | What a person sees | How it ends |
|---|---|---|
| The answer to `found` is lost | "Try again" | The same id reaches the same node. One business |
| Making the object or the key | "Setting up" | The alarm tries again until it is there |
| D1, after the business is founded | The business opens at its address. The list lacks it | The follower tries again. Its row appears |
| D1, after a delete | The list shows it as closing. Opening it says it is deleted | The follower removes the row |
| The shredding, after the delete line | Nothing, it is deleted | The alarm shreds what is left |
| Two copies of one write, one slow | Nothing | The slow one is not next, and changes nothing |

A request goes to its box by the id alone. An id nobody founded reaches an empty object, which answers "no such business" and stores nothing.

The model is [business-list](models/business-list/README.md): `design.cfg` holds, with 370 distinct states.

## 5. Sessions, and how fast an ending counts

| What ends | Counts from | How |
|---|---|---|
| A person's place in a business | their next request there | The removal revokes their session keys in the same act. D1 plays no part |
| The same, in the list | seconds later, or when D1 is back | The follower removes the row. Until then, opening the business is refused |
| The account session on one device | the next request that needs the account | Its row is deleted, and every check reads D1's primary copy |
| Every session, after a lost device | the same, and at once in each business they can still sign in to | The page sends each business a signed act that revokes their session keys |
| Session keys nobody revoked | about 12 hours | They run out |

**No stale read.** D1's copies near the reader are off. Cloudflare says a copy "may be arbitrarily out of date", and that only its Sessions API reads copies ([read replication](https://developers.cloudflare.com/d1/best-practices/read-replication/)). Better Auth does not use that API, so its reads go to the primary. If the list is ever slow, the list alone may read a copy. A session check never does.

**A new person.** Someone in the business signs the invitation, and the person pointer is `invited`. Only then does the front Worker write the row and send the mail. If either fails, pressing again sends again. The address goes to the front Worker and never to the box ([EE-412](../../decisions/EE-412.json)). An invitation in a mailbox is not proof of who opens it. So the person signs in, makes a passkey, and the business's door holds it as a proposed key. A person of that business lets it in with their own key, which is [the rule the signing-key kind already has](../B12-authority-and-threat-model/white-box-details.md#56-permission-configurations-and-signing-keys-as-node-kinds). Then the pointer is `joined`.

**When D1 does not answer.** People who are signed in go on working for the rest of their 12 hours, because the box holds their session key and the id says where the box is. New sign-ins, sign-up, invitations, the list and founding wait, and the page says so. A failure here is `AccountsUnavailable`. It is never read as "no such account".

## 6. Personal data

The email address is the only personal detail in D1. It is there twice:

- **A keyed hash,** to find the account when someone types the address. It cannot be turned back into the address, but whoever holds the key can test a guess.
- **Encrypted** under the account's own key, for the few mails nobody asked for, such as the notice of [a recovery](../B12-authority-and-threat-model/white-box-details.md#55-keys-enrolment-verification-and-recovery). That key is wrapped and kept beside the boxes' keys, in [the one key store](keys-and-erasure.md#1-the-key-store).

Cloudflare encrypts all of D1 at rest with keys it manages ([data security](https://developers.cloudflare.com/d1/reference/data-security/)). That does not stop a person with access to our Cloudflare account, and the account's own key does.

**Erasing a person who belongs to several businesses.** The account and each business are separate duties. This is how an account is erased. How a business erases a person, in every store, is [one ordered walk](keys-and-erasure.md#3-erasing-a-person).

1. The person asks, with a fresh touch of their passkey. If they are the only person who can close a business, they are first asked to close it or hand it over.
2. Each business they belong to gets a [request](../B8-inputs-import-fail-request/README.md) to erase them, and the person sees which businesses were asked. Each business's own people answer it, and tell the person [what stays there](what-stays.md).
3. The account's key is destroyed, then its rows are deleted. The address is then unreadable everywhere, D1's 30 days of history included. A daily sweep deletes the rows of an account whose entry in the key store says "destroyed", so a crash between the two ends the same way. An entry that is missing, or a key store that does not answer, is not an erasure.

What stays: the account id, on the timelines it acted on, naming nobody. The hash and the passkeys' public halves stay in D1's history for 30 days, and the person is told so ([what an older copy still holds](keys-and-erasure.md#2-what-an-older-copy-still-holds)).

**Export.** The person can download their address, their passkeys' names and dates, their open sessions and the ids of their businesses. A business's export holds its pointers and never an address.

**Where it is kept.** One D1 database, created in the `eu` jurisdiction. A jurisdiction is set when the database is made and never after ([data location](https://developers.cloudflare.com/d1/configuration/data-location/)), and an account can belong to businesses in two regions. Each box is in the region its founder picked, and its id says which. The key store has no region setting in its documentation. It holds only wrapped keys.

## 7. Putting D1 back

On the paid plan, Cloudflare can put D1 back to any minute of the last 30 days, in place ([Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)). That is for a broken database, never for undoing a release.

| Since that minute | After the restore |
|---|---|
| Businesses founded or deleted, people joined or removed | Copied again from the timelines. The place went back with the rows |
| Sessions ended | They would be open again. So every session is deleted before sign-in serves |
| Accounts erased | They would be back, unreadable. The sweep deletes them before sign-in serves |
| A passkey removed from an account | It opens the account again, until the person removes it. It opens no business that revoked it |
| Accounts made | Gone. The person signs up again and tells each business "this is my account now", signed with the passkey that business holds |
| Invitations and codes sent | Gone. Someone sends them again |

Order: sign-in is turned off, D1 is put back, every session is deleted, the sweep runs, sign-in is turned on, and each follower reads its place and goes on. The same comparison runs once a day, because a box does not know that D1 went back. It and the sweep are jobs woken by a Cron Trigger, like [the view's other shared jobs](README.md#1-tenancy-one-durable-object-per-box-pstack-architect).

No second copy of D1 is kept. If the whole database were lost, no business would lose anything. Everyone would sign up again, as in the table. A second copy of everyone's address is not worth that.

**Changes to the tables.** Better Auth's version is pinned. Its generator writes the SQL for an upgrade, and the file is checked in and read like code. D1 applies the files in order before the new Worker is released ([migrations](https://developers.cloudflare.com/d1/reference/migrations/)). A change first adds, and removes only in a later release, because the old and new Worker run at the same time during a release. A bad change is mended by a new file. D1 has no transaction that waits for the program between statements, so Better Auth's sign-up is several writes. A sign-up cut short is an account with no passkey yet, and the next mailed code goes on from there.

## 8. Runtime views

### A founder founds a business, and D1 does not answer

Trigger: Maya Chen has signed in and presses "Found a business".

```mermaid
sequenceDiagram
  actor F as Maya (page)
  participant W as Front Worker
  participant A as D1
  participant P as The Naive platform's object
  participant B as Object of eu-7k2m
  F->>F: make the id eu-7k2m and keep it
  F->>W: found (signed)
  W->>A: whose session is this?
  A-->>W: account 81
  W->>P: found, account 81
  Note over P: box/eu-7k2m: absent to provisioning
  P-->>F: receipt
  P->>B: make the key, start (alarm)
  Note over B: person pointer: joined. signing key: active. sharing-choice/bill-1: on
  B-->>P: started
  Note over P: box/eu-7k2m: active
  P->>A: line 1 and line 2, in order
  alt D1 does not answer
    A--xP: no answer
    F->>B: open eu-7k2m by its address
    Note over B: serves her. The list lacks it
    P->>A: the same lines again (alarm)
  end
  A-->>P: applied
  Note over A: business eu-7k2m: active, place 2
```

End state: `box/eu-7k2m` is active, and the list shows it.

Failure path (`listfirst.cfg`, 1 step): if the row came first and the Worker died, Maya's list would show a business that was never founded (`box/eu-7k2m`: absent). The design writes the row last.
Failure path (`newid.cfg`, 2 steps): the receipt is lost and Maya presses again. A new id would found a second business. The kept id reaches the same node, which is already `provisioning`.
Failure path (`noresume.cfg`, 6 steps): the Naive platform's object dies after line 1. Without the alarm `box/eu-7k2m` would stay `provisioning` for ever. The alarm goes on from what exists, and it ends `active`.
Failure path (`shredfirst.cfg`, 5 steps): the box is shredded before `delete` is a line, and Maya cancels the close. The box would be open and empty. The design admits `delete` first, so `box/eu-7k2m` is `deleted` and a cancel has no move.

### A person is removed while they are signed in

Trigger: Maya removes Dana Ruiz, who has the business open on her laptop.

1. Maya signs the removal. In one act, Dana's person pointer goes from `joined` to `removed` and her session key from open to revoked.
2. Dana presses a button. The door reads its own box and refuses. Her account session is still open, because she belongs to another business too.
3. The box's follower removes her row. If D1 is away it tries again, and Dana's list shows a business that refuses her until then.

End state: pointer `removed`, session key revoked, row gone, and Dana's other business unaffected.

Failure path (`trustlist.cfg`, 3 steps): if the front Worker let people in by the row in D1, Dana could still read and act between steps 1 and 3. No door reads that row.

### D1 is put back to yesterday

Trigger: a bad change to the tables damages D1. The person on call follows the order in [section 7](#7-putting-d1-back).

1. D1 returns to yesterday noon. The follower's place says line 40, and the Naive platform's timeline is at line 43.
2. Every session is deleted, and the sweep deletes one account that was erased this morning.
3. Sign-in is on. The follower applies lines 41 to 43: two businesses are listed again and one is gone from the list.
4. Omar Haddad joined yesterday evening. His account is gone, his passkey is not. He signs up again and links his new account to his person pointer, which stays `joined`.

End state: every `box` node and pointer is unchanged, the list matches them, and everyone signs in once more.

Failure path (`ownplace.cfg`, 3 steps): a follower that kept its place outside D1 would believe it was done, and the list would stay wrong. The place goes back with the rows.
Failure path (`latecopy.cfg`, 6 steps): a slow copy of an old write would undo a newer one. It is not the next line, so it changes nothing.
Failure path (`oldsessions.cfg`, 4 steps): a session ended on a stolen laptop would open again. Step 2 deletes it.
Failure path (`nosweep.cfg`, 4 steps): the erased account would be back. Step 2 deletes it, and its address was unreadable already. With a plain address (`plainaddress.cfg`, 2 steps) it could be read from D1's history for 30 days.

## 9. The eight aspects

| Aspect | Answer |
|---|---|
| Structure | One D1 database with Better Auth's five tables and our four, one object for the Naive platform's timeline, one key per account ([section 2](#2-what-the-tables-hold)) |
| Behavior | The `box` kind's lifecycle, with a row that is behind or matches ([section 4](#4-a-business-is-founded-and-deleted-across-two-stores)) |
| Function | Sign in, invite, list, found, erase an account; copy timelines into the list |
| Effects | Mail to a typed address; writes to D1 that can run twice; the sweep and the daily comparison |
| Derivation | `business`, `member` and `follower` are worked out from timelines and can be made again |
| Authority | None. D1 decides nothing in a business ([section 1](#1-the-rule)) |
| Observation | A session key's opening on the business's timeline; the span `account.sign-in` ([section 3](#3-which-of-these-are-nodes)) |
| Purpose | None of its own. It serves the view's: every business kept apart, and gone when deleted |

## 10. Why not

- **The organization plugin as the list of members.** Better Auth would then own roles, and the door would have to trust D1.
- **The Naive platform's timeline inside D1.** One store fewer, but putting D1 back would then take back foundings and deletes. An object that wakes takes back its shipped lines. D1 does not.
- **The list only in D1, with no timeline behind it.** After a restore nothing could say which businesses are missing.
- **One D1 per region.** A person in two regions would need two accounts, and one account across several businesses is decided (2026-12-15, 07:41Z).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Tables change by added files, first add and later remove ([section 7](#7-putting-d1-back)) |
| 2 | answered | The list can be behind, and nothing is decided from it ([section 1](#1-the-rule), `trustlist.cfg`) |
| 3 | answered | A person founds; an alarm only finishes what a line started ([section 4](#4-a-business-is-founded-and-deleted-across-two-stores), `noresume.cfg`) |
| 4 | answered | D1 or a key that does not answer is `AccountsUnavailable`, never "no such account" ([section 5](#5-sessions-and-how-fast-an-ending-counts)) |
| 5 | answered | An invitation nobody answers ends after 7 days, and the pointer stays `invited` until a person sends another or withdraws it ([section 1](#1-the-rule)) |
| 6 | answered | The same id reaches the same node, and a line that is not next changes nothing ([section 4](#4-a-business-is-founded-and-deleted-across-two-stores), `newid.cfg`, `latecopy.cfg`) |
| 7 | answered | The daily comparison finds a list that differs from its timelines ([section 7](#7-putting-d1-back)) |
| 8 | open | How many businesses one account may found, and how many tries a sign-in allows, are not set and not built |
| 9 | answered | Mail leaves and cannot be recalled. Erasure deletes the key first ([section 6](#6-personal-data), `plainaddress.cfg`) |
| 10 | answered | One object writes the `box` nodes in order, and one follower per timeline writes its rows ([section 4](#4-a-business-is-founded-and-deleted-across-two-stores)) |
| 11 | answered | A founding or delete cut short is finished by the alarm, and a restore by the followers ([section 7](#7-putting-d1-back), `noresume.cfg`, `ownplace.cfg`) |
| 12 | answered | The person decides about their account, the business's people about membership; Naive staff neither ([section 1](#1-the-rule)) |

## Measured

On 2026-12-23, in the local Cloudflare runtime with no account, in a throwaway Worker:

- Better Auth 1.7.31 ran on D1 as it ships, and made the five tables named above. The organization plugin with teams and custom roles added six more.
- With its defaults, the address, the network address and the browser were stored in plain text. With the settings of [section 2](#2-what-the-tables-hold), none of the three was, and signing in by a mailed code worked.
- Deleting the session's row ended the session at the next request.
- The follower's transaction applied only the next line, ignored a repeat and an early line, and caught up after the rows and the place were set back together. A failed statement undid the whole batch.

Not measured: a real restore, D1's speed from another continent, a passkey in a browser, and how fast KV shows a deleted key elsewhere. Cloudflare says 60 seconds or more ([how KV works](https://developers.cloudflare.com/kv/concepts/how-kv-works/)).

## Left open

- The follower, the four tables, the object `platform`, the daily comparison, the sweep and the restore steps are not built.
- The person pointer and the session key have no kind contract yet, so the two lines this page needs from them, "linked to an account" and "all my session keys revoked", are not built.
- What an account opened by a mailed code may do before a passkey is touched. Proposal: list and add a passkey at once; change the address or erase the account only after a 7-day wait, as in a box's recovery. Not built.
- One account id is on the timeline of every business the person joins, so two businesses that compare exports can see they share a person. A different id per business would hide that and is not designed.
- Whether KV keeps wrapped keys inside a region is not settled.
- The account's bill. The outside boundary view puts subscription billing with the account. No bill or card is in these tables, and where they go is not designed here.
