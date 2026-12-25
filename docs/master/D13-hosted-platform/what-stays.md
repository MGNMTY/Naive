# D13: what stays when a person is erased

Up: [D13 Hosted platform](README.md)

State: written on 2026-12-23. Torian agreed that day at 07:13Z to a second key for a record that must be kept, with a vendor first ([EE-537](../../decisions/EE-537.json)). How it works, on this page, is new and he has not verified it. Not built, any of it.

A business may have to keep an invoice after its customer asks to be erased. **Naive never works out whether a law says so, or for how long.** A connected vendor knows, or a person enters it. This page says what the [erasure](keys-and-erasure.md#3-erasing-a-person) does with each record until then.

## 1. Where a period comes from

A period is an entry in the obligations register of [Risk and Compliance](../C2-11-risk-and-compliance-apqc-11-0/README.md), the `obligation` record that exists today, with a new kind, `keep-records`. The entry names a record type, a length (for example "six years", or "need not be kept"), the date field it counts from, and who said so.

- **It counts only when a person signed it or a connected vendor sent it.** An agent may draft one, and a draft changes nothing. Naive ships no periods and suggests none.
- **The owner of Risk and Compliance enters it,** at any time, or while signing an erasure, for the record types on the list they are shown.
- **Two entries for one type that differ** are both shown, and the longer one holds until the owner settles it.
- **A changed entry works from that day on.** The end of a period is worked out each day from the entry in force, and is stored nowhere. A longer period saves what is still there. It cannot bring back what is gone.

## 2. What decides about one record

One pure function answers for each record about the person, on the day it is asked. The first line that fits decides.

| # | What is true | What happens to Naive's copy | What the person is told |
|---|---|---|---|
| 1 | a [legal hold](../C2-11-risk-and-compliance-apqc-11-0/README.md) on it is in force | it stays until a person lifts the hold | it stays, and no day is set |
| 2 | a vendor said, in this erasure, that it holds the record | it is erased | which vendor still keeps it |
| 3 | an entered period is running | it stays until the period ends | it stays, until which day |
| 4 | an entry says "need not be kept", or the period is over | it is erased | it is gone |
| 5 | none of these: **nobody has said** | it stays | it stays, no day is set, and they will hear |

"Stays" means under a key of its own, which nothing but [section 4](#4-reading-a-record-that-stays) opens. Line 5 is the careful side: a record that stays can be erased tomorrow, and an erased one cannot come back.

**What counts as a vendor's answer.** A record that came from a vendor carries the vendor's id for it. The host asks the vendor for that id, through [the connection](../C5-channels-activities-conversations-identity-and-con/README.md), and only what comes back now counts.

| The vendor | Counts as | Then |
|---|---|---|
| gives the record back | it holds it | line 2 |
| says the id is deleted or unknown | it does not hold it | lines 3 to 5 |
| does not answer for an hour, or the connection is `failing` | no answer. The last sync proves nothing about today (`oldanswer.cfg`) | lines 3 to 5, and it is asked again every day |
| cannot be asked, because the connection is `revoked` | no answer, and none will come | lines 3 to 5. Only an entry, or a new connection, settles it |

A record with no vendor's id, one that was written in Naive, has no vendor to ask.

## 3. The life of one record

```mermaid
stateDiagram-v2
  [*] --> asking: the erasure line is stored outside the host
  asking --> goes: a vendor holds it, or an entry lets it go
  asking --> copied: nothing lets it go, or no answer in an hour
  copied --> stays: the line that says so is stored outside
  stays --> stays: asked again, once a day
  stays --> released: a vendor holds it, or an entry lets it go
  goes --> gone: the person's key is destroyed
  released --> gone: the line is stored outside, then the second key is destroyed
  gone --> [*]
```

1. **The person's key goes whatever the vendor does.** The host waits an hour for answers, then decides with what it has. Everything about the person has answered `Erased` since the erasure line, so the hour shows them nothing.
2. **A copy first.** For a record that stays, the host opens the person's parts of it and writes them, with their salts, to a file outside the host, under a new key for this one record. The salts let anyone who may open the copy prove it against the first line. A file the record names is copied the same way. The host opens the copy once from what it stored, before it goes on (`copylast.cfg`).
3. **Then a line.** One or more lines cite the erasure line and name each record, whether it stays, and why. Only when they are stored outside the host is the person's key destroyed. So a host that is put back in between finds the same decision and does not take another.
4. **Later, once a day,** the host asks the function again for each record that stays. When it may go, a line says so and why. That line is stored outside first, and then the second key is destroyed (`keyfirst.cfg`). This needs no new signature: the person who signed the erasure signed for this too.
5. **Nothing depends on a timer or a note.** What is due is worked out from the lines and the register, so a host that was put back goes on (`noted.cfg`). A second key that no line names, left by a crash, is destroyed at the next daily look.

Each record has a key of its own because each ends on its own day.

## 4. Reading a record that stays

`Records` answers `Erased` for it, as for any part of an erased person. It is in no lookup, search, report, program or document. A person whose role covers it opens it with a signed act that gives the reason, such as a tax audit, and the act is on the timeline. The parts of the record that are about nobody, such as an amount, were never under the person's key. They stay readable, so the books still add up.

## 5. What the person is told, and when

The first message comes when the erasure is done, within two days. It says in plain words what is gone, what a vendor keeps and which vendor, what stays and until when, and what stays with no day set. The text does not name a legal hold, only that no day is set. The signer sees the hold, and decides whether to say so.

They hear again in two cases: a record with no day is settled, or a day they were told moves later. Nothing is sent when a day they were told arrives. To make this possible, the address they wrote from stays as one more record under a second key, and it goes with the last of the others.

**Whether the vendor erases its own copy too** is between the person, the business and the vendor. Naive asks for nothing on its own. The list the signer sees names each vendor, so that they can pass the request on.

## 6. A vendor must not bring them back

A connected vendor sends its customers at every sync, and would send this one again the next morning (`unmarked.cfg`). So the erasure line carries a mark for each vendor's id of the person, a keyed hash under the business's handle key. The import passes over anything about a marked id.

If the person deals with the business again, the vendor shows something that began after the erasure. That is let in, as a new person with a new id, and nothing ties it to the old one but the mark.

The mark stays as long as the business does. It is the one exception to the rule that a mark is gone after [30 days](keys-and-erasure.md#2-what-an-older-copy-still-holds), and the person is told about it. It waits for Torian's yes.

## 7. Runtime view: one customer, four records

Trigger: the owner of Risk and Compliance signs the erasure of person p-31, line 1042. Actors: the owner, the door's code, Stripe.

```mermaid
sequenceDiagram
  actor O as Owner of Risk and Compliance
  participant H as Door and host
  participant V as Stripe
  participant R as R2
  participant K as Key store
  H-->>O: four records: 2 from Stripe, a contract, a support case
  O->>H: erase p-31, contracts six years from their end (signed)
  H->>R: store line 1042, with the mark of her Stripe id
  H->>V: do you hold in_88 and in_91
  alt Stripe answers within an hour
    V-->>H: in_88 yes, in_91 deleted
  else it does not
    H->>H: both count as not answered
  end
  H->>R: copies of what stays, each under a key of its own
  H->>R: line 1043, what stays, what goes, and why
  H->>K: destroy the key of p-31
  H-->>O: done, with the text for her
  loop once a day
    H->>H: what may go today
    H->>R: a line for each, stored first
    H->>K: destroy its second key
  end
```

| # | Node and state | What happens |
|---|---|---|
| 1 | `invoice/in-88`: goes | Stripe gave it back, so Naive's copy closes with her key. She is told that Stripe keeps it |
| 2 | `invoice/in-91`: stays | Stripe says it is deleted, and no entry covers invoices. The owner gets a [request](../B8-inputs-import-fail-request/README.md) to enter a period |
| 3 | `contract/c-12`: stays | the entry the owner just signed is running. She is told the day |
| 4 | `support-case/i-190`: stays | nobody entered anything for support cases. It is in the same request |
| 5 | `obligation/keep-support-cases`: entered a week later, "need not be kept" | the next daily look writes line 1210, destroys that key, and she is told |
| 6 | `contract/c-12`: gone | the period ends, a line says so, the key is destroyed. She had been told the day |

End state: `invoice/in-91` stays until somebody answers the request, and the request shows as overdue. Nothing decides it for them.

Failure paths, from the model:

- `oldanswer.cfg`, 4 states: Stripe is silent, last night's sync says it holds the invoice, and Naive erases the only copy left. The design asks now (the record: asking, then stays).
- `unsetisnone.cfg`, 4 states: nobody entered a period and the record is erased. The design keeps it and asks (stays).
- `copylast.cfg`, 6 states: her key is destroyed before the copy is stored, and the contract is lost. The design opens the stored copy first (copied).
- `waits.cfg`: the connection ends, the walk waits for an answer, and nothing of hers is ever erased. The design goes on after an hour (stays, and her key is gone).
- `fixedend.cfg`, 11 states: the owner makes the period longer and the contract goes on the old day. The design reads the entry in force that day (stays).
- `noted.cfg`: the end was a note on the host, the host is put back, and the contract stays for good. The design works it out from the register (released, then gone).
- `keyfirst.cfg`, 7 states: the second key goes, the host fails, and no line says why. The design stores the line first (released).
- `saysgone.cfg`, 8 states: she is told that all is gone while the contract stays. The design's message is written from the lines (stays).
- `unmarked.cfg`, 4 states: the next sync brings her back. The design passes over the marked id (gone).

The model is [kept-records](models/kept-records/README.md): `design.cfg` holds, with 36,900 distinct states.

## 8. The eight aspects

| Aspect | Answer |
|---|---|
| Structure | One new kind of obligation; one file and one key for each record that stays; lines that name them |
| Behavior | The states of [section 3](#3-the-life-of-one-record), worked out from the lines |
| Function | From a record, the vendor's answer, the entry and today, say whether it stays |
| Effects | One question to a vendor for each record it may hold, a file, a line, a key. Each can run twice |
| Derivation | The end of a period, what is due today and what the person is told are worked out, never stored |
| Authority | A person enters a period, lifts a hold and opens a record that stays. A vendor speaks only for what it holds. Naive decides nothing about the law |
| Observation | The lines, a request for each record type nobody has spoken for, and a finding when that request is overdue |
| Purpose | A person who asks is erased as far as the business can, and is told the truth about the rest |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A new kind of store or vendor changes nothing here: a record has a vendor's id or it has none ([section 2](#2-what-decides-about-one-record)) |
| 2 | answered | An entry or a vendor's answer that changes later counts from the next daily look ([section 3](#3-the-life-of-one-record), `fixedend.cfg`) |
| 3 | answered | The erasure line starts it, and the daily look goes on without anyone ([section 3](#3-the-life-of-one-record)) |
| 4 | answered | No entry and no answer means the record stays and a person is asked ([section 2](#2-what-decides-about-one-record), `unsetisnone.cfg`) |
| 5 | answered | A vendor that is late holds nothing up after an hour; a person who never answers leaves an overdue request ([section 7](#7-runtime-view-one-customer-four-records)) |
| 6 | answered | The lines name what was decided, so a second walk decides nothing again ([section 3](#3-the-life-of-one-record)) |
| 7 | answered | The person's message is written from the lines ([section 5](#5-what-the-person-is-told-and-when), `saysgone.cfg`) |
| 8 | open | A person with ten thousand records means that many questions and keys. It is not measured, and a vendor's own limits may stretch the hour; not built |
| 9 | answered | A key is destroyed only after its line is stored outside; a longer period entered too late is said to be too late ([section 1](#1-where-a-period-comes-from)) |
| 10 | answered | One host does one thing at a time, so an entry and a release have an order ([section 3](#3-the-life-of-one-record)) |
| 11 | answered | Put back at any step, it goes on from the lines ([section 3](#3-the-life-of-one-record), `noted.cfg`) |
| 12 | answered | Who may enter, lift and open is in [section 8](#8-the-eight-aspects) |

## Left open

- Three choices here wait for Torian's yes: that a record stays when nobody has said how long ([section 2](#2-what-decides-about-one-record), line 5), that a signed act with a reason opens it ([section 4](#4-reading-a-record-that-stays)), and the lasting mark ([section 6](#6-a-vendor-must-not-bring-them-back)).
- The new kind of obligation, the question to a vendor, the copy, the daily look and the mark are not built.
- When a whole business is deleted, the records that stay go with it, because every key is wrapped by the business's. Whether its founder must first take them out is a question for a person. Not built.
- No connected vendor hands over keeping periods today, as far as we know. We have not looked for one. Not built.
