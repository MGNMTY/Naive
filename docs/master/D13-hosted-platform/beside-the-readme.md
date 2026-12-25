# D13 Hosted platform: detail kept beside the README

Up: [D13 Hosted platform](README.md)

The view's README is over its size budget and may only get smaller, so parts of it live here.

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

## The laptop working copy: deleted

The `sync-copy` kind and its offline sync client kept a laptop folder of a business's records in two-way sync with a business store (EE-174, EE-178). That made a second live copy of a box, which the box-only-hosted rule forbids. They were deleted on 2026-12-16 (EE-350), with their TLC models (`models/sync/`, `models/plugin-setup/sync/`). A business keeps records before it has a box in a one-way business folder ([B18](../B18-the-business-folder/README.md)), and moves them into a box by uploading it ([section 10](README.md#10-provisioning-from-a-business-folder-and-the-box-kind)). The rules that said which files of a folder are records stay, in `packages/naive/src/engine/folder-files.ts`.

## Folded out of the view

- Torian's yes 2026-12-17 09:02Z (EE-384): section 11, the standard for each part of the timeline.
- A1 said a laptop was another deployment of the Naive platform, which contradicted the 07:33Z rule that boxes live only on the hosted platform. Torian chose to delete it (21:16Z). A1, A3, C2.3, C2.9, C3 and C4 no longer name a laptop deployment. A laptop runs clients (the CLI, a harness with the plugin).
- The compute vendor: Torian chose Cloudflare (21:37Z, EE-344), superseding Fly.io (EE-343), which stays the fallback with one Neon Postgres per box. Encore was weighed and not chosen: it is a backend framework that would sit beside Effect.
- The earlier Postgres-per-box tenancy, its shared cluster journal and the BoxLifecycle model (noshred, noexport) are replaced by sections 1 to 7 and BoxLifecycleDO; they survive only as the fallback named in EE-344.
- 2026-12-17 (EE-406): the sections of a complete view added around the numbered sections, which are unchanged.
- 2026-12-25 (EE-546): Neon replaces Cloudflare Durable Objects and the Fly.io fallback, so one object per box, its SQLite, R2 and Cron Triggers left the view.
