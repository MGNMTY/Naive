# Projections and reads: reading a record in detail

Up: [Projections and reads](README.md)

Detail of [the Records service](README.md#the-records-service) and of [a section of a master record](README.md#a-section-of-a-master-record), kept here so the view stays short. Written on 2026-12-23 from what building it showed. Torian has not verified it.

Gap table: covered by [the view's table](README.md#gap-table).

## What a read can answer

| What is true | The answer | What it stops |
|---|---|---|
| the record is there and every part opens | `Live` | nothing |
| the timeline erased the person it is about | `Erased` | nothing |
| a key does not answer, and no line erased its person | `RecordsUnavailable`, which names the key. **Never `Erased`**: a key store that is down for a minute would otherwise look like an erasure, and a program would act on it | this record, and a `list` or `find` of its type |
| a part does not match its digest, or is no longer readable as it was written | `RecordUnreadable`, with the type, the id and the line | the same. A later write to the record does not mend it, because the value is the fold of all its lines |
| a line does not follow the one before it | the line is named. What follows a broken chain cannot be trusted | **every read**, until a person has looked |
| the storage outside is down while the host wakes, or the host stopped | the host serves nothing ([why](../timeline/shipping.md#waking)) | every read |

`version` is worked out from the value and not from the order its fields were written in, so two writers of the same value give the same version.

## An erasure changes the past too

A read as of a past date is worked out from the lines up to that date, so later lines never change it. An erasure is the one exception. **An erased person is erased in every read, whatever date it asks about.** The key is gone, so nothing else is possible, and the answer says `Erased` and not that something is broken. So a read collects the erasures from the whole timeline first, also when it asks what was known a year ago.

## One erased entry in a section with many people

A section can hold many people. `people` is one: a keyed entry for each person who works in the business. When one of them is erased, there were two answers:

1. The whole section is `Erased`. It follows the rule for a record, and it takes the business's whole staff list away because one person left and asked to be forgotten.
2. **The section stays `Live` without that entry, and names the entry as erased.** This is the design.

An entry [is a part of its section with an id, a state and a history of its own](README.md#a-section-of-a-master-record), and it is about its own person. So it is a whole thing that can go, and the others are whole without it. The rule that a value with a hole is never given as whole still holds, at two places:

- An erased part among **the section's own fields** makes the section `Erased`.
- An erased part among several parts **of one entry** makes that entry erased.

The answer names the erased entries, as `erased` beside `value`. A program that finds no entry `p-31` would otherwise create it again. An erased entry's key is never used for another entry.

So a type that keeps people in a plain list inside one section, and not as keyed entries, loses the whole section with one erasure. A check that refuses such a type is not built.

The first code written for this gave the first answer, so it has to change before it is used for such a section (not built).
