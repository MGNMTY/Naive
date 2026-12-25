# D13 Hosted platform: detail kept beside the README

Up: [D13 Hosted platform](README.md)

The view's README is over its size budget and may only get smaller, so parts of it live here, word for word.

Gap table: covered by [the view's table](README.md#8-gap-table).

## The twelve answers for the `box` kind

The README's table for the kind links each row here.

### Row 1

The node keeps nothing but its logged events, which replay under the table of the day, and a checkpoint cut under another table is not read, because the machine's sha keys it ([section 10.1](README.md#101-the-box-kind)).

### Row 2

The guards read only the node's own data and the event's payload: the close right and the instant are what the door read when it admitted the act, so a right taken away later does not undo a close already admitted ([section 10.1](README.md#101-the-box-kind)).

### Row 3

A person's signed `found` starts a node, and nothing starts itself: the kind has no timer, and the delete is the cleanup singleton's act once the grace period is over ([runtime view](README.md#runtime-view-a-founder-uploads-a-folder-closes-the-box-and-leaves)).

### Row 4

A found or close without the instant the door admits it, an act without the close right and a delete before the final archive are each refused by a guard that names why ([what TLC checked](README.md#what-tlc-checked-for-the-kind)).

### Row 5

A person who never cancels lets the 30 days run out, and the cleanup singleton deletes once the final archive is written; a person who never founds leaves no node, which reads no box ([section 4](README.md#4-export-close-and-delete), [section 10.1](README.md#101-the-box-kind)).

### Row 6

A second `found` has a row only from absent, so one business id has one box (section 8, row 6); a second `close` has no row from closing, and a second `archived` keeps the box closing ([section 10.1](README.md#101-the-box-kind)).

### Row 7

Each TLC bug config is replayed at the door by the build's frozen tests, the generated Lean cases check the table against the Lean machine, and a refused event names its rule, authority, guard or no row ([what TLC checked](README.md#what-tlc-checked-for-the-kind)).

### Row 8

One step reads the node's data and the payload, and the read of a box replays that one node's events up to an instant; the grace period is 30 days ([section 10.1](README.md#101-the-box-kind)).

### Row 9

The delete, which crypto-shreds the box and is absorbing, waits for the grace period and for an archive written after the current close ([section 4](README.md#4-export-close-and-delete), [what TLC checked](README.md#what-tlc-checked-for-the-kind)).

### Row 10

One node per business id admits one event at a time, so of a late cancel and the delete, whichever lands first wins ([section 10.1](README.md#101-the-box-kind)).

### Row 11

A refused import goes back to absent and founds nothing, a cancel goes back to active and clears the close and its archive, and deleted is absorbing ([what TLC checked](README.md#what-tlc-checked-for-the-kind)).

### Row 12

`found`, `suspend`, `resume`, `close` and `cancel` are the founder's or a holder of the close right's ([B14](../B14-operators/README.md)), the door's code reports, and the cleanup singleton alone deletes; Naive staff never act in a box ([B12](../B12-authority-and-threat-model/README.md), [section 10.1](README.md#101-the-box-kind)).

## Folded out of the view

- Torian's yes 2026-12-17 09:02Z (EE-384): section 11, the standard for each part of the timeline.
- A1 said a laptop was another deployment of the Naive platform, which contradicted the 07:33Z rule that boxes live only on the hosted platform. Torian chose to delete it (21:16Z). A1, A3, C2.3, C2.9, C3 and C4 no longer name a laptop deployment. A laptop runs clients (the CLI, a harness with the plugin).
- The compute vendor: Torian chose Cloudflare (21:37Z, EE-344), superseding Fly.io (EE-343), which stays the fallback with one Neon Postgres per box. Encore was weighed and not chosen: it is a backend framework that would sit beside Effect.
- The earlier Postgres-per-box tenancy, its shared cluster journal and the BoxLifecycle model (noshred, noexport) are replaced by sections 1 to 7 and BoxLifecycleDO; they survive only as the fallback named in EE-344.
- 2026-12-17 (EE-406): the sections of a complete view added around the numbered sections, which are unchanged.

## The laptop working copy: deleted

Moved word for word out of section 9.

The `sync-copy` kind and its offline sync client kept a laptop folder of a business's records in two-way sync with a business store (EE-174, EE-178). That made a second live copy of a box, which the box-only-hosted rule forbids. They were deleted on 2026-12-16 (EE-350), with their TLC models (`models/sync/`, `models/plugin-setup/sync/`). A business keeps records before it has a box in a one-way business folder ([B18](../B18-the-business-folder/README.md)), and moves them into a box by uploading it ([section 10](#10-provisioning-from-a-business-folder-and-the-box-kind)). The rules that said which files of a folder are records stay, in `packages/naive/src/engine/folder-files.ts`.

## The yes to the storage lines

Torian agreed to them 2026-12-23 05:32Z (chat message `cmsg_01TRojivaFzywKqAKrsycdv842tXGtALxEHYHH5an1SwDa`), as part of a summary of nine storage changes. He agreed to the summary and has not read every line. The decisions are [EE-533](../../decisions/EE-533.json), [EE-534](../../decisions/EE-534.json) and [EE-535](../../decisions/EE-535.json). On 2026-12-23 07:13Z he agreed to a second key for a record that must be kept, with a vendor first (chat message `cmsg_01TRojivaFzywKqAKrsycdv8W2G5nYWC3ysVeS5D1X23io`, [EE-537](../../decisions/EE-537.json)); [the page that works it out](what-stays.md) is not verified.

## The alternatives for the store

Moved word for word out of section 11.

The alternatives for the store were XTDB (bitemporal SQL), Datomic (an accumulate-only database with as-of reads) and KurrentDB (an event store). Each is one shared service across tenants. That makes per-box isolation and per-box key shredding the service's job and not the box's, so each stays an alternative and none is adopted.

## What was measured for a line

On 2026-12-23, with a throwaway adapter in the local Cloudflare runtime and no account:

In the local Cloudflare runtime a value of 7 MB was stored and one of 9 MB refused. A line with 1 KB of content took about 2.1 KB, so 10 GB holds about 4.7 million of them. Shipping costs one R2 write per line. 2,000 appends took 1.1 seconds in all. Speed on Cloudflare's own network, and its 30-day restore, cannot be measured locally.

## Three choices for the `box` kind

Moved word for word out of section 10.1.

Three choices of the 2026-12-16 design pass for the build, confirmed by a person on 2026-12-16 at 22:09Z. `provisioned` and `archived` are added to the events agreed at 17:26Z, because nothing moved a box out of provisioning, and the delete needs a fact to read that the final archive was written after the close. `suspend` and `resume` are a person's acts with the close right: the design names no cause for the Naive platform to suspend a box, and Naive staff never act in a box ([B12](../B12-authority-and-threat-model/README.md)). A close may be cancelled after the 30 days until the cleanup singleton deletes, because the node admits one event at a time and whichever lands first wins.

## More limits, and cost

Moved word for word out of section 5.

- Startup: the cluster initializer must finish within 15 seconds.
- A box near 10 GB keeps blobs in R2 already; if records alone approach the cap, the box's storage splits by function (one DO per function under the box); that split is not built and not designed.
- An idle box costs storage only. An active box pays for requests and CPU while its acts and runs execute, plus model spend metered per run ([B11](../B11-outcomes-and-cost-metering/README.md)). Prices at 10, 100 and 1,000 boxes come from the Cloudflare spike; a cost table here is not built.

## The fallback host

Moved word for word out of section 2.

Fallback (EE-344): Fly.io runners plus one Neon Postgres per box. The Effect programs are the same; only the cluster, storage and health layers change.

## Reading the `box` node

Moved word for word out of section 10.1.

The box was born at `found`. "Does this business have a box, and since when" is one read of this node. Without a node the answer is "no box". The offline checker ([B18 section 4](../B18-the-business-folder/README.md#4-the-offline-checker)) answers what the folder is.

## Why a box can start from a folder

Moved word for word out of section 10.

Sections 1 to 6 provision a box empty at sign-up, or restore one from its own signed archive. A business that kept a folder before it had a box ([B18](../B18-the-business-folder/README.md)) needs a third way in: provision from the folder.

## How far one box is from another

Moved word for word out of section 1.

Isolation is physical per box, like shape B on main, without running a fleet of Postgres databases.

## An act is admitted, corrected and audited

Moved out of section 11.1. Step 3 was corrected on 2026-12-23: the receipt waits until the line is stored outside the host.

1. A person signs an act in a harness and sends it to the box's door. The box node is `active`.
2. The door checks the act ([B12](../B12-authority-and-threat-model/README.md)) and sets its record time. The actor cannot set it. The act's valid time is the one the actor states, or the record time.
3. The door appends the line to the Merkle log in the box's Durable Object and [stores it in R2](../kernel/timeline/README.md#how-a-line-is-shipped-and-taken-back). Only then does it return a signed receipt, a checkpoint that includes the line, to the actor.
4. Signed checkpoints go out to the owner's archive bucket on a schedule.
5. Later the person corrects the fact. The correction is a new act with an earlier valid time. No line is changed.
6. An auditor holds a receipt or a checkpoint. They ask the box for a consistency proof against the current checkpoint and accept the log only when the proof holds.

## Where a search index is kept

Design of 2026-12-23, not verified by Torian and not built. [Search](../kernel/projections-and-reads/search.md) says what the index holds and how it lives. This says where it is kept on Cloudflare, and why not in Vectorize, which was named as the fit at first.

**In the box's own Durable Object**, in the same SQLite as the timeline, as blocks of 256 passages. A search opens each block and compares every passage in it. There is no second store.

| | The box's own object | Vectorize, one index per business | Vectorize, one namespace per business | Vectorize, a metadata filter |
|---|---|---|---|---|
| Can one business see another's? | No. The other business's rows are in another object, and no query names it | Only through a wrong index name. A binding names one index at deploy, so reaching an index per business takes the account's own API and a token that opens all of them | Yes, when a query leaves out `namespace`, which is optional | Yes, when a query leaves out `filter`, or the property had no index when the vector went in |
| Limits that matter | 10 GB for the object; our own line is 50,000 passages | 50,000 indexes in an account, then $0.10 a month each | 50,000 namespaces and 20 million vectors in an index, so 400 vectors for each business in a full one | 10 filtered properties, 64 bytes each |
| Who can open a vector | Whoever has the index's key, which the business's data key wraps | Cloudflare. The pages offer no key of ours, and an encrypted vector could not be compared | the same | the same |
| Erasing a person | A new key, and the old one is deleted. The 30 days of restorable history are covered | A delete that is seen "typically" after a few seconds. The pages say nothing about older copies | the same | the same |
| Kept in one region | Yes: the European Union, the United States or FedRAMP | No regional service | No | No |
| Fifty thousand passages, 10,000 searches a month | about $0.03 | about $0.64 | the same | the same |

Read on 2026-12-23: Vectorize [limits](https://developers.cloudflare.com/vectorize/platform/limits/), [prices](https://developers.cloudflare.com/vectorize/platform/pricing/), [API](https://developers.cloudflare.com/vectorize/reference/client-api/) and [namespaces](https://developers.cloudflare.com/vectorize/best-practices/insert-vectors/); [what is kept in a region](https://developers.cloudflare.com/data-localization/compatibility/); Durable Objects [limits](https://developers.cloudflare.com/durable-objects/platform/limits/), [prices](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [regions](https://developers.cloudflare.com/durable-objects/reference/data-location/). The prices are worked out from those pages, without the free allowance.

**Why not SQLite's own word index.** Durable Objects have FTS5, and it ran in the local runtime. But it needs the words unencrypted in the database, and [section 4](README.md#4-export-close-and-delete) rules that out, because the 30 days of history would keep them. After a row was deleted, its word still stood in FTS5's own table. So words are matched in memory, on the opened block.

### What was measured for a search

A throwaway worker in the local Cloudflare runtime, on a machine with four 2.3 GHz cores, 2026-12-23. Each passage is 1,024 one-byte numbers and 1,200 characters. Seven runs, the middle one given, with the lowest and highest.

| Passages | In the database | Search by meaning and words | Of which reading and opening the blocks |
|---|---|---|---|
| 10,240 | 22 MB | 57 ms (56 to 66) | 17 ms |
| 51,200 | 109 MB | 271 ms (253 to 273) | 54 ms |
| 102,400 | 217 MB | 540 ms (531 to 556) | 138 ms |

- The time is the comparing, on one core, and it grows in step with the passages. The words were common ones, 956,908 matches at 51,200, which is the slow case. The text was made up and the numbers were random, so this says nothing about finding the right record.
- **A search does not let other requests in by itself.** A request sent during a search waited for all of it, 241 to 281 ms. With a pause after every ten blocks, it waited 38 to 47 ms and the search took no longer. So the index pauses, and the door is never held for a whole search.
- Copying 51,200 passages under a new key took 339 to 420 ms, five runs.
- Cloudflare's own machines were not measured.

**Past 50,000 passages** a finding tells a person. The index then moves into objects of its own, one for each 50,000 passages of that business, each scanned at the same time by the same code. That step is not built and not designed further. How many passages a real business has is not known; nobody has counted.

### The model and the key

- `@cf/baai/bge-m3` on Workers AI costs $0.0118 for a million tokens ([its page](https://developers.cloudflare.com/workers-ai/models/bge-m3/), read 2026-12-23), so reading 50,000 passages once is about $0.18. Its [card](https://huggingface.co/BAAI/bge-m3) gives 1,024 numbers, over 100 languages, 8,192 tokens and the MIT license. `@cf/google/embeddinggemma-2` is seven times cheaper and `@cf/qwen/qwen3-embedding-0.6b` costs the same; both want an instruction in front of the text. The test set decides between them, and it has not been run.
- Cloudflare says Workers AI keeps no text after the answer and trains on none ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/), read 2026-12-23). It has no regional service, so for a business whose data must stay in one region, search stays by words.
- The vendored Effect packages have no `EmbeddingModel` for Workers AI. It is a small adapter: `EmbeddingModel.make` over the Worker's `AI` binding, which needs no token. Not built.
- The index's keys sit in one entry of the key store, with the lookups' keys, under [the rules for every key](keys-and-erasure.md#1-the-key-store).
