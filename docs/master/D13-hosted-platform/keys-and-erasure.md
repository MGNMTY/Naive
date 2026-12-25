# D13: keys, and erasing a person

Up: [D13 Hosted platform](README.md)

State: written on 2026-12-23, when the designs of the lookups, the search index, the accounts and the reports were joined. Torian has not verified it. That a person is erased by destroying their key is decided ([EE-386](../../decisions/EE-386.json)), and so is where the keys are kept (2026-12-15 21:42Z). The order of the steps, the list of stores and the rules for keys are new. A second key for a record that must be kept was agreed the same day at 07:13Z ([EE-537](../../decisions/EE-537.json)), and [its page](what-stays.md) is not verified. Not built, any of it.

Each of the four designs said what an erasure does in its own store. This page puts them in one order and names every store.

## 1. The key store

One key store holds every key that opens or marks something the Naive platform keeps. It is in Workers KV, because no older copy of it can be put back, and a [spike](README.md#2-deployment) still has to confirm that. It is not the key store on a person's device, which holds the keys that sign acts. Those never come here.

| Key | What it opens or marks | Wrapped by | Destroyed when |
|---|---|---|---|
| the master key, a Worker secret | the keys marked "master" below | none | never |
| a business's data key | that business's lines, files, run journals and archives, where they are about no person | master | the business is deleted, after its grace period |
| a person's key in one business | every part about that person: lines, folded records, files, run journals | the business's data key | the person is erased |
| a second key, one for each record that [stays](what-stays.md) after its person is erased | the copy of that record | the business's data key | nothing keeps the record any more, and a line stored outside the host says so |
| one key for each lookup | the marks of that [lookup](../kernel/projections-and-reads/lookup-details.md#what-a-lookup-holds-and-what-it-gives-away) | the business's data key | the lookup is replaced or gone |
| one key for each copy of the search index | the passages of that [copy](../kernel/projections-and-reads/search.md#the-rules) | the business's data key | the copy is replaced |
| the handle key of a business | the marks of addresses [people write from](../C5-channels-activities-conversations-identity-and-con/activities-and-identity.md#3-identity-linking), and of the ids [vendors have](what-stays.md#6-a-vendor-must-not-bring-them-back) for people who were erased | the business's data key | the business is deleted |
| an account's key | the email address of [one account](accounts-and-businesses.md#6-personal-data) | master | the account is erased |
| the address key | the mark by which an account is found when someone types an address | master | never; replacing it means marking every address again |
| the reference keys of the reports | which business and which founder [a row](reports-across-businesses.md#4-how-a-fact-leaves) stands for | master | the last row under it is gone |

A mark is a keyed hash. It cannot be turned back, and whoever holds its key can test a guess.

1. **To destroy a key is to overwrite its entry with the word "destroyed".** So the store has three answers: a key, "destroyed", or nothing. Nothing always means "not here yet". Workers KV remembers for a while that a key did not exist ([how KV works](https://developers.cloudflare.com/kv/concepts/how-kv-works/), read 2026-12-23), so taking nothing for an erasure would erase someone who had just signed up.
2. **Inside a business the timeline says who is erased, and the key store does not.** After the erasure line nothing about the person is opened, even if their key still answers. Without that line, a missing key is a fault that is tried again. An account is on no timeline, so there the word "destroyed" is the record.
3. **A destroyed key can answer elsewhere for a minute or more.** Cloudflare gives 60 seconds and no upper limit. Rule 2 is why no code of ours uses it.
4. **The keys of a business's lookups and search copies share one entry,** with a number that their rows hold too. An entry with a lower number was read too early, and the host asks again. On waking, the host writes the entry again without any key its rows do not name.
5. **An opened key or record is kept in memory only,** and folding the erasure line drops it.

The key store has no region setting in its documentation. It holds wrapped keys only.

## 2. What an older copy still holds

Cloudflare keeps 30 days of history for every Durable Object and every D1 database, and it cannot be turned off. R2 keeps no older version of an object ([S3 compatibility](https://developers.cloudflare.com/r2/api/s3/api/), read 2026-12-23), and the key store keeps none.

**One rule for all of it. When someone is told that something is gone, no copy of it can be opened. What may stay for 30 days is a mark or a reference, and whoever is told is told that too.** One mark stays longer, so that [a vendor does not bring the person back](what-stays.md#6-a-vendor-must-not-bring-them-back). A record that stays is never said to be gone.

| History of | What an erased person leaves in it | Can it be opened or tested? |
|---|---|---|
| a business's object: lines, folded records, search copies | encrypted text | no, the key is destroyed |
| the same: a lookup marked `personal` | marks | no, the key was replaced |
| the same: any other lookup | marks of ids a system made up | yes, by someone with the history, the key and the exact id, for 30 days |
| a program run's object | encrypted text | no |
| the accounts database, after an account is erased | the address, encrypted; its mark; the public halves of the passkeys | the address no; the mark yes, by someone with the history, the address key and the address, for 30 days |
| the reports database, after a business withdrew | that business's rows, under a reference | yes, by us, for 30 days; [a store that was put back](reports-across-businesses.md#8-the-store-one-more-d1-database) is read by nobody until they are removed again |

The mark of an address could be closed too, by replacing the address key and marking every account again after each erasure. We do not, because it opens and rewrites every account to hide, for 30 days, that an address once had one. That waits for Torian's yes.

**A store that was put back serves nobody until it has been compared with the timelines.** That one rule covers [the host](../kernel/timeline/README.md#how-a-line-is-shipped-and-taken-back), [the accounts](accounts-and-businesses.md#7-putting-d1-back) and [the reports](reports-across-businesses.md#8-the-store-one-more-d1-database).

## 3. Erasing a person

The erasure is one signed act. After it, everything is worked out: code compares the erasure line with what each store says about itself, and does what is missing. Nobody keeps a list of what is left, because a host that is put back would lose the list.

```mermaid
stateDiagram-v2
  [*] --> asked: the person asks
  asked --> refused: a person of the business declines, and says why
  asked --> signed: a person of the business signs
  signed --> stored: the line is also stored outside the host
  stored --> settling: what stays is decided and copied
  settling --> cleaning: the person's key is destroyed
  cleaning --> cleaning: a store is cleaned, or put back and cleaned again
  cleaning --> done: every store says so
  done --> cleaning: a store is put back
  refused --> [*]
```

| # | Store | What happens | It is done when |
|---|---|---|---|
| 1 | the business's timeline | the owner of Risk and Compliance sees the records about the person, which vendor may hold each, and [which periods somebody has entered](what-stays.md#1-where-a-period-comes-from), and signs. A missing period does not stop them. The door appends the erasure line, a tombstone with the person's id, [a mark for each id a vendor has for them](what-stays.md#6-a-vendor-must-not-bring-them-back), and nothing else about them. If they work in the business, the same act removes their person pointer and revokes their session keys | the line is stored outside the host |
| 2 | the business's timeline and R2 | [what stays is decided](what-stays.md#2-what-decides-about-one-record), record by record. Each record that stays is copied under a second key, and a line names what stays and why. A vendor has an hour to answer, and the walk never waits longer | the copies and the line are stored outside the host |
| 3 | the key store | the person's key is destroyed. That closes, in every copy at once, their lines (in the object, its history, R2 and the archive), folded records, files and run journals | the entry says "destroyed" |
| 4 | the lookups | their rows end with the line and are deleted. A `personal` lookup is replaced under a new key, once a day | no row names them, and each `personal` lookup's key is newer than the line |
| 5 | the search index | what is left is copied under a new key, within the hour | the serving copy is newer than the line |
| 6 | the accounts database | the follower removes the row that lists them in this business, and any open invitation | the follower's place is past the line |
| 7 | the reports database | nothing. No fact there is about a person, and a founder's reference stands for an account id that names nobody once [the account is erased](accounts-and-businesses.md#6-personal-data) | always |
| 8 | the business's timeline | **the door reports it done**: it appends a line that cites the erasure line and names what a vendor keeps, [what stays and until when](what-stays.md#5-what-the-person-is-told-and-when), and what stays for 30 days ([section 2](#2-what-an-older-copy-still-holds)) | the owner can tell the person |

Step 1 comes first, then step 2, and step 3 waits for both. If the key went first and the host failed, the records would be unreadable and no line would say why, and what had to stay would be lost. Steps 3 to 6 then run side by side, and each can run twice. A step that keeps failing has a deadline, an hour for the search index and a day for a lookup, after which its key is destroyed anyway. So step 8 comes within two days of step 1, as long as R2, the key store and D1 answer.

- **A file is encrypted under the key of the part that names it.** So a file about a person closes with them. Its unreadable bytes stay in R2 until the business is deleted.
- **A run's journal follows the same rule** as a line: what is about a person is under their key. That is the encrypting Schema of [section 4](README.md#4-export-close-and-delete).
- **A record that has to stay.** Naive never works out that a law asks for it. A connected vendor or a person says how long, and [the record then stays](what-stays.md) under a key of its own until that period ends, when that key is destroyed too. Where nobody has said, it stays until somebody does. The person's own key goes within the hour either way.
- **An account is another matter.** Someone who signs in with Naive has an account of their own, and only they can erase it ([how](accounts-and-businesses.md#6-personal-data)). A business that erases a person leaves the account alone, and erasing an account asks each business but does not wait for them.
- **A whole business** is deleted the same way: the line first, then its data key, which every other key of the business is wrapped by, then [the rest](README.md#4-export-close-and-delete).

### What an erasure does not reach

The report names these, because a person of the business has to deal with them.

- A person's name inside a record about someone else. It is under that other key.
- An id that contains a name, such as `party/ines-duarte`. Ids are not encrypted, on lines, in lookups and in [traces](../D9-observability/README.md). Proposed: a record about a person gets a made-up id when it enters a hosted business, and the name stays inside the record. That waits for Torian's yes.
- What already left: a document that was sent, a folder that was exported, text that a model has read.

### Runtime view: a former customer asks to be erased

Trigger: Ines Duarte, a former customer, writes to the business. Actors: the owner of Risk and Compliance, and the door's code in the business's object.

```mermaid
sequenceDiagram
  actor I as Ines (outside)
  actor O as Owner of Risk and Compliance
  participant H as Door and host (the business's object)
  participant R as R2
  participant K as Key store
  participant X as Lookups and search index
  participant A as Accounts database
  I->>O: please erase my data
  O->>H: erase person p-31 (signed)
  H->>H: append line 1042, the erasure
  H->>R: store line 1042
  Note over H: from here every read of person p-31 answers Erased
  H->>R: copies of what stays, and line 1043 that names it
  par
    H->>K: destroy the key of p-31
  and
    H->>X: end her rows, copy what is left, new keys
    X->>K: destroy the old keys
  and
    H->>A: remove p-31 from the list of members
  end
  H->>H: every store compared with line 1042
  H->>H: append line 1077, erasure done
  H-->>O: done, with what stays, where and until when
  O-->>I: what is gone, and what stays
```

| # | Node and state | What can fail | What happens then |
|---|---|---|---|
| 1 | the request: requested, then approved by the owner | the owner never answers | it stays requested, and shows as overdue |
| 2 | the erasure: signed | the host fails before the line is stored in R2 | nothing was destroyed. The act is sent again |
| 3 | the erasure: settling | a vendor does not answer, or nobody entered a period | after an hour the record stays, and [a person is asked](what-stays.md#7-runtime-view-one-customer-four-records) |
| 4 | the erasure: settling | the key store does not answer | reads already answer `Erased`. The host tries again |
| 5 | the erasure: cleaning | the clean copy of the search index keeps failing | after an hour the old key is destroyed, and the index is built again |
| 6 | the erasure: cleaning | the host is put back to yesterday | it takes back line 1042 from R2, sees what is missing and goes on |
| 7 | the erasure: done | the accounts database is put back | the follower removes her again. The list decides nothing in between |

End state: nobody can open anything about her in this business but what she was told stays, every checkpoint signed before line 1042 still verifies, line 1042 says who erased her and when, and line 1077 says when it was finished.

Failure paths, from the model:

- `keyfirst.cfg`, 2 states: the key is destroyed, the host fails, and there is no line. Her records fail to open, and nobody knows whether that is an erasure or a fault. The design stores the line first (the erasure: stored).
- `earlyreport.cfg`, 4 states: she is told as soon as the line is stored, while a lookup can still be tested for her address. The design reports only at step 8 (the erasure: cleaning until then).
- `remembered.cfg`: a note says that an erasure is under way, the host is put back, and the note is gone. The design works the rest out from line 1042 (the erasure: cleaning).
- `nodeadline.cfg`: one failing store holds the report back for good. The design destroys that store's key after its deadline (the erasure: done).
- `oneshot.cfg`: a store that is put back after the report is never cleaned again. The design compares every time (the erasure: cleaning, then done).

The model is [person-erasure](models/person-erasure/README.md): `design.cfg` holds, with 9,828 distinct states. That the lines themselves become unreadable in every copy is checked by [box-erasure](models/box-erasure/README.md), what stays by [kept-records](models/kept-records/README.md), and each store's own steps by [field-lookup](../kernel/models/field-lookup/README.md), [search-index](../kernel/models/search-index/README.md) and [account-access](models/account-access/README.md).

## 4. The eight aspects

| Aspect | Answer |
|---|---|
| Structure | One key store with ten sorts of key; at least three lines for each erasure: the act, what stays, and the report |
| Behavior | The states of an erasure ([section 3](#3-erasing-a-person)), worked out on every read |
| Function | From one signed act, close everything about a person and say when it is done |
| Effects | Entries overwritten in the key store, rows deleted in D1, indexes copied. Each can run twice |
| Derivation | What is left to do is the difference between the erasure line and what each store says about itself |
| Authority | Only a person of the business signs an erasure, and only the person erases their account. The Naive platform never erases on its own |
| Observation | The erasure line, the report line, and a finding for an erasure older than two days |
| Purpose | A person who asks to be forgotten is, and is told the truth about what is left |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A new store that holds something about people adds a row to the table of [section 3](#3-erasing-a-person), and the report waits for it |
| 2 | answered | A store that is put back is compared again ([section 2](#2-what-an-older-copy-still-holds), `oneshot.cfg`) |
| 3 | answered | A person's signed act starts it, and nothing starts itself ([section 3](#3-erasing-a-person)) |
| 4 | answered | A key that is missing without a line is a fault and is tried again ([section 1](#1-the-key-store), rule 2) |
| 5 | answered | An owner who does not answer leaves the request open and overdue; a store that does not answer holds back the report, not the erasure ([runtime view](#runtime-view-a-former-customer-asks-to-be-erased)) |
| 6 | answered | A second erasure of the same person finds the line and does nothing; each step can run twice ([section 3](#3-erasing-a-person)) |
| 7 | answered | The report compares every store with the line, and an erasure older than two days is a finding ([section 4](#4-the-eight-aspects)) |
| 8 | open | How long it takes with a million records is not measured, and the daily replacement of a `personal` lookup is the slow part; not built |
| 9 | answered | A destroyed key cannot come back, so its line is stored first ([section 3](#3-erasing-a-person), `keyfirst.cfg`); what already left is named in the report ([what it does not reach](#what-an-erasure-does-not-reach)) |
| 10 | answered | One host does one thing at a time, and two erasures share the day's replacement of a lookup ([section 3](#3-erasing-a-person)) |
| 11 | answered | An erasure cannot be cancelled once its line is stored; one cut short goes on from the line ([section 3](#3-erasing-a-person), `remembered.cfg`) |
| 12 | answered | A person of the business signs, the door's code carries it out ([section 4](#4-the-eight-aspects)) |

## Left open

- The erasure act, the key store, the report line and the finding are not built.
- Made-up ids for records about people, and the lasting mark of a vendor's id, wait for Torian's yes. Not built.
- Other views still speak of a keeping rule in the code or a duty found by an agent: [IT 8.4.3](../C2-8-it-apqc-8-0/processes-8-4.md), [Finance 9.6.1.10](../C2-9-finance-apqc-9-0/processes-9-6.md), [Human Capital 7.2.5](../C2-7-human-capital-apqc-7-0/processes-7-2.md) and [7.7.3](../C2-7-human-capital-apqc-7-0/processes-7-7.md), and [Risk and Compliance 11.2.2.2](../C2-11-risk-and-compliance-apqc-11-0/processes-11-2.md). Under EE-537 each means a period that a person or a vendor entered.
- Whether Workers KV keeps an overwritten value anywhere is not stated on the pages that were read. The spike has to ask. Not built.
