# D13.4 The hosted Naive platform: the rules layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 33 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 33 requirements, 0 held, 0 held only against a stand-in, 20 failed and 13 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD5 |

## What it is

This layer says what must be true between records that are each right by themselves, in SHACL, and tells the founder where it is not. What can be said of one row, or may never be broken for a moment, stays a guard in Postgres.

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Is told what no longer fits, in words, beside the record it is about, with the step that mends it. |
| The founder's AI | Gets the findings with the record it reads, and only about records it may read. |
| Builder of a record type | Learns at build time that a rule asks for a column that is not there. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Rules"]
  me --> harness["Harness"]
  records["Records"] --> me
  me --> screens["Screens"]
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | What is wrong between records that are each right by themselves is found, and said in words a founder can act on. (RUL-1) | None: a rule is written by us and released with Naive. |
| Function | Each finding names one record, one rule and what to do, and says whether it must be mended or is only good to know. (RUL-3) | The rows a rule names, from the [records layer](../D13-7-records/README.md). |
| Authority | Nobody can turn off a rule for their own business, and a founder can say of one finding that it is all right, with a reason. (RUL-9) | The rights of whoever looks, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | A finding is gone as soon as the record is mended. Nobody ticks it off. (RUL-10) | The records as they are at one moment. |
| Structure | The rules are one file of the release, in SHACL, with a version made from its text, and each rule has a name. (RUL-12) | The names of tables and columns. |
| Derivation | What is found is worked out from the records each time, and is kept in no table. (RUL-14) | None: findings rest on the rows alone. |
| Effects | Not applicable: a check touches nothing, inside or outside. | None. |
| Observation | Not applicable: what can be seen of a check is asked on the connection to the traces. | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | A rule finds, and a guard in Postgres stops. | none: no SHACL rule is on main |
| Function | The rows become a graph, and rudof asks the rules of it. | none: rudof is not a dependency of main |
| Authority | The rows are read as that person, so nobody hears of a record they may not read. | none: the reading of rows for a check is not on main |
| Behavior | A finding is there while the rows are wrong, and gone when they are mended. Nothing ticks it off. | none: no check of this kind is on main |
| Structure | One file of rules for each release, with a version made from its text. | none: no file of rules is on main |
| Derivation | Findings are worked out each time somebody looks, and are in no table. | none: no check of this kind is on main |
| Effects | A check changes nothing, inside or outside. | none: this layer has no effect outside |
| Observation | The span of a check holds the version of the rules and two counts. | none: no such span is on main |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| rules to [harness](../D13-10-harness/README.md) | the findings about a record, beside the record | [3](requirements.md#rules-to-harness) |
| [records](../D13-7-records/README.md) to rules | the rows of the tables a rule names, with only the columns it names; the foreign keys, as links | [8](requirements.md#records-to-rules) |
| rules to [screens](../D13-9-screens/README.md) | findings: the record, the rule, what to do, and whether it must be mended | [4](requirements.md#rules-to-screens) |
| rules to [traces](../D13-15-traces/README.md) | one span: the version of the rules, how many records, how many findings | [3](requirements.md#rules-to-traces) |

## Six rules, and the rows that break them

Six proposed rules. Postgres took every one of these rows, because each is right by itself:

| Table | Row | What the rule says |
|---|---|---|
| `interview` | `i-2`, status `held`, consent_at empty | It was held, and nobody agreed to being recorded. Ask them now, or keep no words of it. |
| `interview` | `i-1`, contact `p-2`, came_from `o-1`, which was written to `p-1` | The interview is with somebody else than the invitation it came from. |
| `interview_need` | interview `i-3`, status `booked`, need `n-1` | It says what an interview showed, and that interview was not held. |
| `need` | `n-1` narrower_than `n-2`, and `n-2` narrower_than `n-1` | This need is narrower than itself, by way of others. |
| `need` | `n-1`, target true, no interview where it was raised unprompted | This need is the target, and nobody has raised it by themselves in an interview yet. |
| `contact` | said_no_at is set, and a message still waits | They asked not to be contacted, and something still waits to be sent to them. |

The fifth is only good to know. The last one finds nothing today, because Postgres itself calls off what waits when somebody says no. It stays as a second look.

One rule, as it stands in `interview.ttl`:

```turtle
rule:shown-by-a-held-interview a sh:NodeShape ; sh:targetClass n:interview_need ;
  sh:property rule:shown-by-a-held-interview-1 .
rule:shown-by-a-held-interview-1 sh:path ( interview_need:interview interview:status ) ; sh:hasValue "held" ;
  sh:message "It says what an interview showed, and that interview was not held." .
```

## Why a rule finds and never stops

Two writes were made at the same moment: `n-1` is narrower than `n-2`, and `n-2` is narrower than `n-1`. Each was asked about first, each was right, and both were written. Only the look afterwards found the circle. So a check before a write protects nothing, and whatever must never happen needs a guard in Postgres.

## Runtime view: a founder writes, and something no longer fits

```mermaid
sequenceDiagram
  participant F as Founder
  participant P as Postgres
  participant R as Rules
  F->>P: need n-1 is narrower than n-2
  P-->>F: saved, each row is right by itself
  R->>P: one statement: only the columns the rules name
  alt the rows cannot be read
    P-->>R: the error, and never "nothing is wrong"
  end
  P-->>R: rows of one moment
  R->>R: rows as a graph, checked by rudof
  R-->>F: n-1 and n-2: this need is narrower than itself
  F->>P: n-1 is narrower than nothing
  R->>P: the same statement again
  R-->>F: nothing
```

1. **Start.** Somebody opens the needs of the business, and the rows are read as that person. The need node is `current`.
2. **The check.** The rows become a graph, and the six rules are asked of it. Nothing is kept.
3. **Failure path.** The rows cannot be read: the founder is told that, and not that all is well.
4. **Failure path.** The file of rules asks for a column that is not there: the file is refused before anything is read.
5. **End.** The record is mended, and the next check no longer finds it. The need node is `current` with a new version.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | Found |
|---|---|
| Does rudof judge rightly | 300 businesses drawn by chance, 3,096 rows. It, Apache Jena SHACL 5.6.0 and the same rules in plain code found the same 724 things |
| Is it fast enough | 5,195 rows in about a second |
| Which words does a founder read | not the engine's. For a rule made of two halves it answers "OR not satisfied", so the words are taken from the rules file |
| Can a guest's address get into it | no. Only the columns that a rule names are read, and none of them holds a name, an address or a sentence |
| What does somebody see who may not read everything | findings about the rows they may read. A rule can then call something missing that is only hidden from them, and nothing says so yet |

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | A file with no rule, a rule about nothing, a rule with no words, or a column that is not there is refused, with every fault named. (RUL-4) A build stops when its rules ask for a table or a column that the tables do not have. (RUL-13) |
| Functional suitability and capacity | What happens at the edges? | What may never be broken, not for a moment, is a guard in Postgres, and a rule here only looks for the rest. (RUL-2) A business where all is right hears nothing, and one with no records neither. (RUL-5) The engine finds what Apache Jena finds, an older engine that other people wrote, and what the same rules in plain code find. (RUL-6) And 3 more in [the requirements](requirements.md#the-rules-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | Two writes at once, each right when it was asked about, are found afterwards when they are wrong together. (RUL-11) |
| Reliability: recoverability | What if it dies halfway? | Nothing for this layer by itself. The reason stands in [the requirements](requirements.md#the-rules-layer-itself). |

## Standards

- [SHACL](https://www.w3.org/TR/shacl/) (W3C, 2017): the language of the rules. Adopted by EE-550; its catalogue record is open work below.
- Compared with: Apache Jena SHACL 5.6.0, an older engine other people wrote, as a second reading of the same rules.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| SHACL says what must be true of the records, and rudof checks it | [EE-550](../../decisions/EE-550.json) |
| What a run lacks before it can start is said once, elsewhere | [EE-544](../../decisions/EE-544.json) |
| Each business has a database of its own, so a check reads one business | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| A rule finds, Postgres guards | A check before a write was shown to let two writes through, so what may never happen is a guard in Postgres. |
| Whether findings are kept | No. They are worked out when somebody looks. |
| When a founder means it so | A business may make the rules stricter and can turn none off. A founder can say of one finding that it is all right, with a reason that is kept. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the rules layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a wrong file is refused and every fault named: [the rules layer itself](requirements.md#the-rules-layer-itself) |
| 2 | answered | a check reads the rows of one moment: [the runtime view](#runtime-view-a-founder-writes-and-something-no-longer-fits) |
| 3 | answered | somebody who looks at the records starts it: [the runtime view](#runtime-view-a-founder-writes-and-something-no-longer-fits) |
| 4 | answered | a business with no records hears nothing: [the rules layer itself](requirements.md#the-rules-layer-itself) |
| 5 | not applicable | a check waits for nobody |
| 6 | answered | the same check twice finds the same: [the rules layer itself](requirements.md#the-rules-layer-itself) |
| 7 | open | not built: a founder who says that a finding is all right: [the rules layer itself](requirements.md#the-rules-layer-itself) |
| 8 | answered | about a second for 5,000 rows: [what was found](#what-was-found-by-running-it) |
| 9 | answered | a mended record is no longer found: [the runtime view](#runtime-view-a-founder-writes-and-something-no-longer-fits) |
| 10 | answered | two writes at once are found afterwards: [why a rule finds](#why-a-rule-finds-and-never-stops) |
| 11 | not applicable | a check that dies leaves nothing behind |
| 12 | answered | the span names the version of the rules: [the rules layer itself](requirements.md#the-rules-layer-itself) |

## Open work

| What | Who has it |
|---|---|
| Bring the first six rules and the check to main | the build of this layer |
| Say when a check could not read everything | the build of this layer |
| Let a founder accept one finding with a reason | the build of this layer, after Torian's answer of the question asked on 2026-12-26 |
| Give SHACL a record in the standards catalogue | the terms unit |
