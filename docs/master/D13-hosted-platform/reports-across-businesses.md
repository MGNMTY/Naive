# D13 Hosted platform: reports across businesses

Up: [D13 Hosted platform](README.md)

Designed on 2026-12-23, when Torian asked that it be designed now (message cmsg_01TRojivaFzywKqAKrsycdv842tXGtALxEHYHH5an1SwDa). He has not verified this page. Nothing on it is built (not built, owner F-master).

Every business is walled off from every other: one box, one Durable Object, one key ([section 1](README.md#1-tenancy-one-durable-object-per-box-pstack-architect)). A report across businesses is the first thing that crosses that wall. So this page answers two questions before it names a store: what may leave a business at all, and who may read it.

The rule is short. **A business's records never leave. Three kinds of small typed fact may leave, each is written on the business's own timeline first, and all but the bill are off until a person of that business turns them on.**

Two names are used here and are proposed nouns ([B17](../B17-nouns-definitions-and-metrics/README.md)). A *sharing choice* is one business's yes to one purpose. The *reports store* is where the facts that left are kept. "Consent" stays the word for a customer's yes to a channel ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)).

## 1. Four purposes, and what each one needs

| Purpose | What leaves a business | Named, pseudonymous or counted | Who decides |
|---|---|---|---|
| Bill the business | `usage-month` | named, because a bill has an addressee | the founder, by accepting the terms in the founding act. It ends with the box |
| Is the Naive platform healthy | nothing | the Naive platform's own counters, by route, release and region | nobody has to: no fact of a business is read |
| Do businesses reach a phase, or stay stuck | `phase-entered` | pseudonymous in the store, counted in the report | the business. Off until a person turns it on |
| Benchmarks offered back | `benchmark-reading` | pseudonymous in the store, quartiles in the release | the business. Off until a person turns it on |

No purpose needs content. A report never reads a record, a document, a message, a name, a customer or a sentence somebody typed.

**Health needs no fact.** The front Worker and the host count their own requests, refusals, errors and seconds. How many businesses were founded, are active or have closed is read from the `box` nodes ([section 10.1](README.md#101-the-box-kind)), which are the Naive platform's own. Traces follow [D9](../D9-observability/README.md), and D9's rule stands: no bill and no report is ever worked out from telemetry.

**The bill needs amounts only.** Which meters are charged for is a price plan, and no price plan is decided. The three meters below are the two costs the Naive platform carries for a business and the number of its people. A meter the business's terms do not name is not sent.

## 2. The closed list of facts

This is the whole list. Every field is a month, a whole number, a figure, or a word from a list the Naive platform keeps. No field takes free text, so no field can carry a name.

```ts
const OutgoingFact = Schema.TaggedUnion({
  "usage-month": { month: Month, meter: Schema.Literals(["stored-gb", "model-spend-cents", "people"]), quantity: Count },
  "phase-entered": {
    phase: Phase, entered: HalfYear,
    before: Schema.NullOr(Schema.Struct({ phase: Phase, entered: HalfYear, months: Count })),
  },
  "benchmark-reading": {
    quarter: Quarter, measure: TemplateMetric, process: ApqcProcess, definition: Count,
    value: Schema.Finite, sector: Naics2, size: Schema.Literals(["1", "2-9", "10-49", "50+"]),
  },
});
const decode = Schema.decodeUnknownEffect(OutgoingFact, { onExcessProperty: "error" });
```

| Fact | One per | Worked out from | Left out on purpose |
|---|---|---|---|
| `usage-month` | business, month and meter | cost entries on the timeline ([B11](../B11-outcomes-and-cost-metering/README.md)), bytes held, active person pointers | days, runs, models, who used what. The box shows its own running total and keeps its own budget |
| `phase-entered` | business and phase, the first time only | the move of the phase field | the date, the evidence, the gate's reasons |
| `benchmark-reading` | business, quarter, measure and process | the metric's reading ([B17](../B17-nouns-definitions-and-metrics/README.md)), rounded to two digits | the number of runs, the region, any metric the business defined itself, because its name is content |

`TemplateMetric` is the five metrics every element has (cost per run, cycle time, throughput, first-try met rate, escalations). `ApqcProcess` is an element id of the shipped framework.

**Everything else is refused by construction, not by a filter.**

1. The relay to the reports store takes an `OutgoingFact` and nothing else, so other data does not compile.
2. The store decodes each message again with the same schema. An unknown kind, an extra field or text where a month belongs is refused. This was tried on 2026-12-23 with the pinned Effect: three good facts passed, and an extra field, an extra field one level down, an unknown kind and free text were all refused.
3. A new kind or a new field is a new version of the shape. A business stays on the version its person agreed to until a person agrees to the next one.
4. The route exists for these facts only. What a harness, a model or a connector may be sent is another question with its own answer ([B12 part 5.7](../B12-authority-and-threat-model/white-box-details.md#57-what-may-leave-the-box-outside-services-are-audiences)).

## 3. The sharing choice

One node per yes, on the business's own timeline: `sharing-choice/<purpose>-<n>`. No node means off. Every fact that leaves is a line on that node, so "what has left my business" is a read of the node: each line holds the exact fact, when it was written and whether it arrived.

```mermaid
stateDiagram-v2
  [*] --> on: turn on (a person)
  on --> on: agree to a new shape (a person)
  on --> on: fact written (the door)
  on --> withdrawing: withdraw (a person) [not the bill]
  on --> withdrawing: the box starts to close (the door) [not the bill]
  on --> [*]: the box is deleted, and its timeline with it [the bill]
  withdrawing --> withdrawn: rows removed (the door)
  withdrawn --> [*]
```

| Event | Sent by | Guards |
|---|---|---|
| `turn-on` | a person: the founder, or a holder of the share right | the act names the purpose and the version of the shape, after the page showed the fields and an example made from the business's own figures |
| `agree` | the same | a higher version than the one agreed |
| `fact` | the door's code, as an observation that cites the `turn-on` or `agree` act | the choice is on; the fact is in the agreed version |
| `withdraw` | the same people as `turn-on`, in one step, with no reason asked | the purpose is not the bill |
| `closing` | the door's code, when the box starts to close ([section 4](README.md#4-export-close-and-delete)) | the purpose is not the bill |
| `removed` | the door's code, when the store says the rows are gone | |

- An agent may propose turning sharing on. The door holds that as a draft for a person ([B12](../B12-authority-and-threat-model/README.md)). The Naive platform never asks again for a purpose a person declined.
- Withdrawn is final, as it is for a customer's consent. A later yes is a new node.
- Cancelling the close of a box turns nothing back on.
- The bill's node is turned on by the founding act. It has no `withdraw`: stopping the bill is closing the box. It stays on while the box is closing, because a cancelled close goes on being a business, and it ends when the box is deleted. Its facts up to the close are written before the final archive, so the archive holds them.
- Nothing in the product depends on the optional choices. A business that shares nothing sees the same benchmarks.

### One kind for every standing yes

A business can say yes to more than a report. Today such a yes is a field in a settings file, one for each use, with the name of the person typed beside it. Proposed: each is a sharing choice, so a founder sees on one page everything that may leave, who said yes and when, and withdraws any of it in the same way. The two settings that are built would move, so this waits for Torian's yes. Until then `judge.send` and `search.send` stay settings.

| Purpose | What leaves, and to whom | The yes today | After it is withdrawn |
|---|---|---|---|
| bill | usage, to the Naive platform | none | it ends only with the box |
| phases, benchmarks | the typed facts of section 2, to the reports store | none | the rows are removed |
| judge | the text of one question, to a model | `judge.send`, built (EE-252) | nothing more is sent |
| search | the text of searched fields and of questions, to a model | `search.send`, designed ([Models and AI](../D3-models-and-ai/README.md#2d-text-that-leaves-to-be-searched-by-meaning)) | nothing more is sent, the vectors are dropped, and search goes on by words |
| product telemetry | which features were used, to Naive | `telemetry.send`, built | nothing more is sent |

- The choice says whether something leaves. Which fields a model may then see is still set by [its clearance](../B12-authority-and-threat-model/white-box-details.md#57-what-may-leave-the-box-outside-services-are-audiences).
- Only the typed facts are written on the timeline one by one. Text that goes to a model is counted and not copied there.
- A business kept in a folder has no timeline, so there the settings stay. An import shows each as a proposal, and the founder signs the ones they want.

## 4. How a fact leaves

A fact travels as a message does (EE-389, EE-502): a line first, then the relay, then a receiver that keeps it once.

1. The door's code works out the fact and appends it as a line. The line is stored outside the object before anything else happens to it ([how a line is shipped](../kernel/timeline/README.md#how-a-line-is-shipped-and-taken-back)).
2. The relay reads the choice again in the same turn in which it sends. The Durable Object handles one thing at a time, so no withdrawal can fall between the two.
3. The relay replaces the business with a reference: a keyed hash of the business and the choice, under a key that [the key store](keys-and-erasure.md#1-the-key-store) gives to the relay alone, and a different key per purpose. Two purposes can therefore not be joined. The bill alone keeps the business id. For the two optional facts it adds a second hash, of the founding account, whose key changes every quarter. Section 5 needs it to count founders.
4. The store keeps one row per choice, kind and subject (the month and meter, the phase, or the quarter, measure and process). The same fact again changes nothing. A corrected figure is a new line with the next revision, and the highest revision wins, whatever order they arrive in.
5. The answer to the relay is one word: kept, refused or not now. No row and no figure ever travels back into a box.

**Late facts.** A month's bill facts are written on the third day after the month. A cost that is reconciled later is a new revision, and a bill already sent is put right on the next one. A benchmark reading is written by day 20 after the quarter and the release is made on day 45. A reading that arrives after its release is refused as "period released". A relay that has given up after seven days is not a question for the business's people: the store's monthly check asks that box for the missing line again.

## 5. What a report may show

Nobody queries the rows. One program, the *release*, reads them on a fixed date, applies the rules below and writes figures that never change.

1. **Ten or nothing.** A figure needs at least ten businesses with different founders. European statistical offices commonly use three (the handbook in [Sources](#sources)). We use ten because we publish quartiles and not totals: with ten, at least two businesses lie outside each quartile. Founders are counted by the second hash of section 4, so one person with ten boxes counts once.
2. **Quartiles and shares only.** A benchmark shows the median and the two quartiles, to two digits. The phase report shows the share that left a phase within six months, to the nearest five points. No minimum, maximum, total, average or exact count of businesses is shown.
3. **One cut at a time.** All businesses, or by sector, or by size. Never sector and size together.
4. **Nothing by subtraction.** A figure is held back when its group differs from another released group, or from any union of them, by one to nine businesses. When one sector is held back for being small, the next smallest is held back too, or the total would give it away.
5. **Once.** A period's figure is worked out once. A withdrawal changes later releases and never an earlier one, because two versions of one figure show what the business that left had contributed.
6. **Lowering the ten** is a new shape. Every business is asked again.

A small platform publishes nothing, and that is the right answer. The first benchmark needs ten sharing founders.

A released benchmark is public. That keeps the control of [13.7.2](../C2-13-capabilities-apqc-13-0/processes-13-7.md) true, which allows public sources only, and it is safe because rules 1 to 5 already assume that a competitor reads every figure.

EE-389 says that a figure consolidated across boxes is never stored. A release is a frozen snapshot of the kind [B9](../B9-documents-and-snapshots/README.md) describes. It is never read back as a fact. Working it out afresh on every read is what rule 5 forbids. This exception waits for Torian's yes.

## 6. Who may read

| What | Who | How it is recorded |
|---|---|---|
| A business's own lines | the people of that business | it is their timeline |
| Usage rows | the billing program, and named finance people of the Naive company, one business at a time | a line per read |
| Phase and benchmark rows | the release program. No person | a line per release, with the rules it applied and what it held back |
| The phase report | named people of the Naive company who hold the role for it | a line per read |
| Released benchmarks | anyone | none |

"Named" means a holding of a role in the Naive company's own box, given by a person and ending on a date ([B14](../B14-operators/README.md)). The line for a read goes on that box's timeline: who, what, when.

**An agent working for a business can never read the store.** Its door opens one box. The store is bound to the reports Worker only, no box and no run object has a route to it, and the relay's answer is one word. An agent of the Naive company may read what is released and nothing else.

What this cannot stop: a person with administrator access to the Cloudflare account can open the database. The rows they would see hold references and no names, except the usage rows. Keeping that list of people short is a matter for the company and not for this design.

## 7. A reference is not anonymity

A row with a reference and no name can still be tied back by whoever holds the key, and we hold it. EU data protection law treats such data about a person as personal data (Regulation 2016/679, recital 26), and the European Data Protection Board says so even when the key is held elsewhere. A company's figures are not personal data (recital 14), but a one-person business's figures can be, and any company's figures are confidential under its agreement with us. So the rows get one treatment, the stricter one: a purpose, a yes, a date of deletion. Only a release that passes section 5 is treated as anonymous.

| Fact | Basis, as we read it | Kept |
|---|---|---|
| `usage-month` | needed for the agreement with the business | 24 months, so a bill can be explained. The bill itself follows Finance's own rule |
| `phase-entered` | the business's yes | until the release that uses it, 12 months after the half-year at most |
| `benchmark-reading` | the business's yes | 30 days after its release |

Counsel has not confirmed the bases or the 24 months. When we use a fact for our own purpose we answer for it ourselves, and not on the business's behalf. The terms must say so.

A marker for a withdrawn choice is a hash and nothing else. It is kept 60 days, longer than the relay's seven days of tries and D1's 30 days of history together. The keys behind the references are kept while a row under them lives, because a removal needs them.

**Erasing a person.** No fact is about a person, so [the walk that erases one](keys-and-erasure.md#3-erasing-a-person) has nothing to reach here. The second hash stands for an account id, which names nobody once the account is erased. Where the business is one person, withdrawing and closing the box are the erasure.

**Leaving.** The first day of a close withdraws the optional choices, so their rows are gone long before the box is deleted. Usage rows stay for their 24 months, under a business id whose box is gone. Released figures stay.

**Region.** There is one reports store per region, and a business's rows stay in the region of its box. No release joins two regions, so each needs its own ten businesses.

## 8. The store: one more D1 database

| | D1 (recommended) | Postgres: Neon through Hyperdrive | Basin | Analytics Engine |
|---|---|---|---|---|
| Limit that matters | 10 GB a database, one query at a time | no size limit on paid plans | 20 streams, 20 sinks and 20 pipelines an account | kept three months, 250 points an invocation |
| Delete one business's rows | SQL `DELETE` | SQL `DELETE` | not from Basin SQL, which only reads. A Spark job deletes, and old files stay until snapshots expire | no way to delete a row is documented |
| Counts exactly once | yes, a key in the table | yes, a key in the table | delivery from stream to table is exactly once. A producer's repeat is ours to remove | no. It samples at high volume |
| Deleted rows can come back for | 30 days, always on | up to 7 or 30 days, by plan and setting | until snapshots expire, a setting | not stated |
| EU only | yes | by the region of the project | no. Only the default and, in beta, FedRAMP | not stated |
| Price | in the Workers plan up to 25 billion rows read and 50 million written a month, 5 GB | from $0.106 a compute hour and $0.35 a GB-month | from 10 GB scanned free, then $2.50 a TB, plus $9 a million catalog operations | not billed yet; announced $0.25 a million points |
| Maturity | generally available | generally available; the EE-344 fallback already names Neon | generally available since 2026-10-01 | documented without a beta label |

**Recommendation: a D1 database of its own, apart from the sign-in database.** Torian has already chosen D1 for sign-in, so it adds no vendor and no new kind of store. So there are two sorts of D1 and no third: one for [accounts](accounts-and-businesses.md), and one for reports in each region. They are apart for four reasons. Only the front Worker opens the first and only the reports Worker the second. Putting one back leaves the other alone. Sign-in never waits for a report, since a D1 database answers one query at a time. And accounts sit in one region while reports stay in the region of each business. It deletes one row in one statement, it can be held in the EU, and the key that counts once is a constraint in the table.

The size is small. A business sends about 100 rows a year (36 of usage, up to 60 readings, a few phases), so 1,000 businesses are about 100,000 rows. At an assumed 300 bytes a row that is 30 MB a year. With the deletions of section 7, one database holds more than 100,000 businesses. These are estimates and not measurements.

**When it would change.** Not with more businesses. It changes if somebody wants a fact per run or per act, which would be tens of millions of rows a month and is what Basin is for. This design refuses that grain, so asking for Basin is the sign that more is leaving than should. Postgres would be right if several programs had to write reports at the same moment, or if we left Cloudflare. Analytics Engine suits the Naive platform's own health counters, where a sample and three months are enough.

**After D1 is put back.** D1 can be restored to any minute of the last 30 days, and a restore brings back rows a business withdrew. So a store that was put back is read by nobody until the Naive platform has asked every box for the state of its choices, removed what was withdrawn, removed the optional rows whose reference no box answers for, and asked for lines the store now lacks.

## Black box and white box

| Aspect | Provided | How, or why none |
|---|---|---|
| Purpose | Naive can bill, see whether businesses get stuck and offer benchmarks, and no business's content leaves | sections 1 and 2 |
| Function | a timeline in; a fact, a row, a released figure out | the closed list and the release program |
| Authority | a person of the business turns a purpose on and off; named people of the Naive company read | section 3 and section 6; required: `B12:permission` |
| Behavior | the `sharing-choice` statechart | [Sharing.tla](models/sharing/Sharing.tla) |
| Structure | the choice and its lines in the box; rows in the reports store; releases as snapshots | sections 3 and 8 |
| Derivation | a fact is worked out from the box's own lines; a row is a copy, and the line is the original; a release is frozen | sections 4 and 5 |
| Effects | the relay's send, keyed, repeated until answered; removal keyed by the choice | [the outbox relay](../kernel/hosts-and-boxes/README.md) |
| Observation | the business sees each fact that left; each read and each release is a line of the Naive company's box | sections 3 and 6 |

## Runtime view: a business shares benchmarks, then stops

Trigger: a founder reads the benchmark page. Actors: the founder; the door and relay in the box's Durable Object; the reports Worker with its store; the release program, woken by a Cron Trigger.

| # | Who | What happens | Node and state |
|---|---|---|---|
| 1 | Founder | sees the seven fields and an example of their own; signs `turn-on` for version 1 | `sharing-choice/benchmark-1`: on |
| 2 | Door's code, day 20 after the quarter | works out cycle time for process 6.2, appends the `fact` line, which is shipped | on; relay message: queued |
| 3 | Relay | reads the choice (on), sends with the reference | message: sent |
| 4 | Reports Worker | decodes, finds no marker, keeps one row, answers "kept" | message: acknowledged |
| 5 | Release program, day 45 | 23 founders: releases the figure for all; 4 in one sector: holds that sector and the next smallest back | release: written once |
| 6 | Release program, day 75 | deletes the quarter's rows | rows: gone |
| 7 | Founder | signs `withdraw`; the relay sends nothing more under this choice | `sharing-choice/benchmark-1`: withdrawing |
| 8 | Reports Worker | in one transaction writes a marker for the reference and deletes its rows; answers | rows: gone |
| 9 | Door's code | appends `removed`; the founder is told, and told that the database's history keeps the rows for 30 days, under a reference, where nobody reads them | `sharing-choice/benchmark-1`: withdrawn |

```mermaid
sequenceDiagram
  actor F as Founder
  box The business's Durable Object
    participant D as Door
    participant R as Relay
  end
  box Outside every business
    participant S as Reports store
    participant P as Release program
  end
  F->>D: turn on benchmarks, version 1 (signed)
  D->>D: line: fact, cycle time of 6.2 in 2026-Q4
  R->>R: is the choice still on?
  R->>S: the fact, under a reference
  S-->>R: kept
  P->>S: read the quarter's rows, once
  Note over P: under ten founders, or close to another figure: held back
  F->>D: withdraw (signed)
  Note over D: sharing-choice: withdrawing. Nothing more is sent
  D->>S: remove everything under this reference
  S->>S: marker written, rows deleted
  opt a copy sent earlier arrives now
    R->>S: the fact again
    S-->>R: refused, withdrawn
  end
  S-->>D: gone
  Note over D: sharing-choice: withdrawn
```

### Failure paths, from the models

| Bug config | What would go wrong | Where the design stops it, and the end state |
|---|---|---|
| `Sharing-latesend.cfg` | **a fact leaves after the yes was withdrawn**: written while on, the founder withdraws, the relay sends its waiting line | step 3: the relay reads the choice in the turn it sends. The line stays home; withdrawn |
| `Sharing-nomarker.cfg` | a copy on the way during step 8 lands after the delete, and the row is back after the founder was told it is gone | step 8: the marker refuses it; withdrawn, no rows |
| `Sharing-putback.cfg` | the database is restored, the marker is lost and a late copy lands | the store is closed until every choice is checked; withdrawn, no rows |
| `Sharing-unkeyed.cfg` | the answer is lost, the relay sends again and the reading counts twice | step 4: one row per choice, kind and subject; on, one row |
| `Sharing-sendfirst.cfg` | a fact is sent whose line never lands, so the business cannot see that it left | step 2 comes before step 3; on, nothing sent |
| `Sharing-newfield.cfg` | the Naive platform adds a field, and it leaves under the old yes | step 2 writes the agreed version; on, old shape |
| `Sharing-agent.cfg` | an agent turns sharing on | step 1: held as a draft; no node |
| `Release-nominimum.cfg` | a figure over one business | step 5: held back |
| `Release-again.cfg` | a figure is worked out again after one business joined or left, and the difference is that business | step 5: written once |
| `Release-nodifference.cfg` | the total and one sector are both shown, and one business makes up the rest | step 5: held back |
| `Release-pairsonly.cfg` | each pair is safe, but the total less two sectors leaves one business | step 5: unions are compared too; held back |

## Models

[models/sharing](models/sharing/README.md): `Sharing-design.cfg` holds in 6,663 distinct states and `Release-design.cfg` in 3,643. Each of the eleven configs above breaks the rule it is named for.

## Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| RB-1 | If a fact leaves, then its choice is on at that moment. | model invariant | [Sharing-design.cfg](models/sharing/Sharing-design.cfg) `NothingLeavesAfterWithdrawal` |
| RB-2 | If a business was told its rows are gone, then no readable store holds one. | model invariant | [Sharing-design.cfg](models/sharing/Sharing-design.cfg) `WithdrawnMeansGone` |
| RB-3 | If a fact is on its way or held, then it is a line on the business's own timeline. | model invariant | [Sharing-design.cfg](models/sharing/Sharing-design.cfg) `EverythingIsOnTheTimeline` |
| RB-4 | If a fact arrives more than once, then it counts once. | model invariant | [Sharing-design.cfg](models/sharing/Sharing-design.cfg) `CountedOnce` |
| RB-5 | If a purpose is turned on or its shape widened, then a person did it, and no fact holds a field they did not agree to. | model invariant | [Sharing-design.cfg](models/sharing/Sharing-design.cfg) `PersonDecides`, `AgreedFieldsOnly` |
| RB-6 | If a figure is released, then ten or more businesses stand behind it and behind its difference from any union of released figures. | model invariant | [Release-design.cfg](models/sharing/Release-design.cfg) `NoSmallGroup`, `NothingByDifference` |
| RB-7 | If a message is not one of the three shapes exactly, then it is refused on both sides. | code predicate | `none: not built` |
| RB-8 | If a caller is not the reports Worker, then it has no route to the reports store. | code predicate | `none: not built` |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A new shape applies to a business only after a person agrees; until then facts leave in the old one ([section 3](#3-the-sharing-choice)) |
| 2 | answered | A corrected figure is a new line with a higher revision, and a released figure is never worked out again ([section 4](#4-how-a-fact-leaves), [section 5](#5-what-a-report-may-show)) |
| 3 | answered | A person's act starts a choice, a date starts a fact or a release, and nothing turns itself on ([section 3](#3-the-sharing-choice)) |
| 4 | open | A usage line may be missing because the box is suspended and serves no acts. Whether the door may still write it is not decided and not built |
| 5 | answered | A person who never answers leaves the purpose off; a store that never answers leaves the choice withdrawing, and the removal is sent again until it does ([runtime view](#runtime-view-a-business-shares-benchmarks-then-stops)) |
| 6 | answered | One row per choice, kind and subject ([Sharing.tla](models/sharing/Sharing.tla), `CountedOnce`) |
| 7 | open | A business that sends made-up readings can move a quartile; ten founders limit it, and a check on each reading against its earlier ones is not built |
| 8 | answered | About 100 rows a business a year, one release a quarter, seven days of tries ([section 8](#8-the-store-one-more-d1-database)) |
| 9 | answered | A released figure cannot be called back, so it is held to the rules before it is written ([section 5](#5-what-a-report-may-show)) |
| 10 | answered | The choice and the relay are in one Durable Object that does one thing at a time; the store writes the marker and deletes in one transaction ([section 4](#4-how-a-fact-leaves)) |
| 11 | answered | Withdrawing and closing both remove the rows ([Sharing.tla](models/sharing/Sharing.tla), `WithdrawnMeansGone`) |
| 12 | answered | A person of the business decides, named people read, agents do neither ([section 6](#6-who-may-read)) |

## What this asks of other views

- [B12](../B12-authority-and-threat-model/README.md) part 5.9 says a message is sent by an act a person signs. A fact is written by code under a person's standing act. This is filed there as a request.
- [D9](../D9-observability/README.md) lets ids into traces. A node id can be a word somebody chose, such as a customer's name, so an id can carry content out. This is filed there as a request.

## Sources

Read on 2026-12-23.

- Cloudflare: [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [prices](https://developers.cloudflare.com/d1/platform/pricing/), [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) and [data location](https://developers.cloudflare.com/d1/configuration/data-location/). Basin [general availability](https://developers.cloudflare.com/changelog/post/2026-10-01-basin-ga/), [prices](https://developers.cloudflare.com/basin/platform/pricing/), [Pipelines limits](https://developers.cloudflare.com/basin-pipelines/platform/limits/), [SQL limits](https://developers.cloudflare.com/basin-sql/reference/limitations-best-practices/), [deleting data](https://developers.cloudflare.com/basin-catalog/deleting-data/) and [data location](https://developers.cloudflare.com/basin-catalog/platform/data-location/). Analytics Engine [limits](https://developers.cloudflare.com/analytics/analytics-engine/limits/), [sampling](https://developers.cloudflare.com/analytics/analytics-engine/sampling/) and [prices](https://developers.cloudflare.com/analytics/analytics-engine/pricing/). [Hyperdrive prices](https://developers.cloudflare.com/hyperdrive/platform/pricing/).
- [Neon plans](https://neon.com/docs/introduction/plans).
- Small groups, dominance and secondary suppression: the European [Handbook on Statistical Disclosure Control, chapter 4](https://sdctools.github.io/HandbookSDC/04-magnitude-tabular-data.html).
- Pseudonymous data: Regulation 2016/679, [article 4(5)](https://gdpr-info.eu/art-4-gdpr/), recitals [14](https://gdpr-info.eu/recitals/no-14/) and [26](https://gdpr-info.eu/recitals/no-26/), withdrawal in [article 7(3)](https://gdpr-info.eu/art-7-gdpr/); EDPB [Guidelines 01/2025 on Pseudonymisation](https://www.edpb.europa.eu/system/files/2025-01/edpb_guidelines_202501_pseudonymisation_en.pdf), the consultation version of 16 January 2025. The Court of Justice's judgment of 4 September 2025 (C-413/23 P) could not be opened and was not read, so counsel should.
