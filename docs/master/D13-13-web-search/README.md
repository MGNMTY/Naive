# D13.13 The hosted Naive platform: the web search layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 36 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 36 requirements, 0 held, 19 held only against a stand-in, 12 failed and 5 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD7 |

## What it is

Naive makes every web search itself, whatever harness it runs in, and counts them. The rules are in [searching the web](../B15-programs/searching-the-web.md). This view adds what a business on the hosted Naive platform needs. An invitation to an interview makes no search. The first process that does is "Assess the external environment".

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Is asked nothing, and is told when the month's searches are used up. |
| Whoever reads a claim | Finds the page it came from, with the words as they were that day. |
| Naive | Pays for searches on its own account, up to a number. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Web search"]
  runtime["Runtime"] --> me
  me --> records["Records"]
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Naive makes every search itself, whatever harness it runs in, and the founder is asked nothing. (WEB-1) | None. |
| Function | Words and an aim go in, and pages come out with the words the service read there. (WEB-3) | Words and an aim, from a step. |
| Authority | Only a founder, in person, raises the number of searches a month. (WEB-6) | The founder in person, to raise the number. |
| Behavior | With the month's searches used up no call leaves, and the founder is asked with the number used. (WEB-9) | The service's answer, or none. |
| Structure | A search is one row in the business's own database: the service, its request, how many pages, the cost and the run. (WEB-16) | The tables of the [records layer](../D13-7-records/README.md). |
| Derivation | How many are left is counted from the rows and kept nowhere else. One that was turned down does not count. (WEB-18) | The rows of the month. |
| Effects | A search costs money once: one that came back is kept with the run, and is not made again. (WEB-19) | The search service, which costs money. |
| Observation | Each search is one span: the service, its request, the pages and the cost, with the id of the harness's call. (WEB-21) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | Only a search Naive made counts, and a harness's own links are refused. | `packages/naive/src/engine/program/search.ts` |
| Function | One search step calls the service that was chosen and gives back pages. | `packages/naive/src/engine/program/search.ts` |
| Authority | Proposed: Postgres counts for each business, under the same lock as its other rows. | none: nothing on main counts the searches of a month |
| Behavior | Proposed: a search is asked, and then came back, was turned down or had no answer. | none: the row of a search is not on main |
| Structure | Proposed: one row for each search, with the service, the pages and the cost, and without the words. | none: the row of a search is not on main |
| Derivation | Proposed: how many are left is counted from the rows and kept nowhere else. | none: nothing on main counts the searches of a month |
| Effects | A search that came back is kept with the run and is not made again. | `packages/naive/src/engine/program/run.ts` |
| Observation | One span for each search, without the words that were searched for. | `packages/naive/src/core/effect/tracer.ts` |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [runtime](../D13-6-runtime/README.md) to web search | the words to search for, and the aim; back: pages, with the words read there, or the reason there are none | [6](requirements.md#runtime-to-web-search) |
| web search to [records](../D13-7-records/README.md) | the address of a page and the words read there; one row for each search: service, request, pages, cost, run | [5](requirements.md#web-search-to-records) |
| web search to [traces](../D13-15-traces/README.md) | one span: the service, its number for the request, the pages and the cost | [4](requirements.md#web-search-to-traces) |

## One search, as a row

A row is written before the call leaves, in the business's own database:

| business | service | run | began | ended | request | pages | cost | person |
|---|---|---|---|---|---|---|---|---|
| t8 | Exa | r1 | 2026-12-26 01:06:31 | came-back | req-1 | 1 | 0.007 | t8-ada |

`ended` is `asked` until the answer is there. It becomes `came-back`, `turned-down` or `no-answer`. The words that were searched for are not in it: they stay with the run.

How many are left is counted from these rows. A search the service turned down does not count. One with no answer does, because it may have been paid for.

## Runtime view: one search is left, and two runs want it

```mermaid
sequenceDiagram
  participant A as Run A
  participant B as Run B
  participant P as Postgres
  participant S as Search service
  participant F as Founder
  A->>P: search_begin
  B->>P: search_begin
  P->>P: one after the other: 499 of 500 used
  P-->>A: a row, asked
  P-->>B: refused, month-used-up
  A->>S: the words and the aim
  alt the service says it is asked too often
    S-->>A: wait
    A->>S: the same again, after a pause
  end
  S-->>A: pages
  A->>P: search_end, came-back
  B->>F: 500 of 500 are used: raise the number, or wait for the next month
```

1. **Start.** Two runs ask for a search at the same moment.
2. **It is counted.** Postgres lets one count at a time for a business, and only for as long as it takes to write one row.
3. **It is made.** Run A gets its pages, and the search node becomes `came-back`.
4. **Failure path.** Run B is refused before any call leaves, and the founder is asked.
5. **Failure path.** A program that dies while its search is out leaves the row `asked`, and it counts.
6. **End.** The founder raises the number in person, or the month ends.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | Today | With the draft |
|---|---|---|
| Search number 501 of the month | made: nothing counts | refused, and the founder is asked |
| One is left, and twenty ask at once | twenty made | one made |
| The service says "slow down" | the founder is told that Naive's search is down | it waits, asks again and goes on |
| A program dies while a search is out | nothing is written down | the search is there, and counts |
| What a hosted business can see of its searches | nothing: the spans are files on the machine | each search, with its cost |

The rules that were decided and built hold: [the search test](../../../packages/naive/src/interfaces/tests/process-search-test.ts) runs them on the real process.

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | Links that a harness found with its own search are refused in one line, and nothing is written. (WEB-2) A page that the model names and the search did not find is not taken. (WEB-4) Neither the key nor the words searched for are in a span, an error or a record of the search. (WEB-7) And 4 more in [the requirements](requirements.md#the-web-search-layer-itself). |
| Functional suitability and capacity | What happens at the edges? | An answer that nobody can read has a name, and counts, because it may have been paid for. (WEB-5) A business neither sees nor uses up the searches of another. (WEB-8) A new month starts at nothing, and last month's searches are kept. (WEB-13) And 1 more in [the requirements](requirements.md#the-web-search-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | When one search is left and twenty ask at once, one is made. (WEB-14) |
| Reliability: recoverability | What if it dies halfway? | A program that dies while a search is out leaves it counted. (WEB-15) |

## Standards

- None from outside. Each service's own interface is behind the search step.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Naive searches by itself, on Exa unless the founder chooses another service, 500 times a month | [EE-547](../../decisions/EE-547.json) |
| Web search has a port of its own | [EE-553](../../decisions/EE-553.json) |
| Each business has a database of its own, so its count is there | Torian, 2026-12-25 22:32Z, message cmsg_01TRojivaFzywKqAKrsycdv8U9x6kYDX5euXyr4o9CQuDC |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| Where the count is | In the business's own database, a row for each search. |
| A search with no answer | It counts, because it may have been paid for. One that was turned down does not. |
| Where a hosted business keeps the service it chose and its key | The choice is a row, and the key is held where the keys of its other tools are, by Nango. Nobody has checked yet that Nango can hold one for Exa, Firecrawl and Parallel. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the web search layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | an answer nobody can read has a name, and counts: [the web search layer itself](requirements.md#the-web-search-layer-itself) |
| 2 | answered | a page is read again by Naive before it proves anything: WS-7 in [searching the web](../B15-programs/searching-the-web.md) |
| 3 | answered | a task that declares `search` starts it: WS-1 in [searching the web](../B15-programs/searching-the-web.md) |
| 4 | answered | with nothing chosen it is Exa, and 500 a month: [one search](#one-search-as-a-row) |
| 5 | answered | a service has 30 seconds, and then the search ends as `no-answer`: [one search](#one-search-as-a-row) |
| 6 | answered | a search that came back is kept with the run, and not made again: [the web search layer itself](requirements.md#the-web-search-layer-itself) |
| 7 | answered | a page nobody found is not taken: [the web search layer itself](requirements.md#the-web-search-layer-itself) |
| 8 | answered | 500 a month, counted before each call: [the runtime view](#runtime-view-one-search-is-left-and-two-runs-want-it) |
| 9 | answered | the words are in no row and no span: [one search](#one-search-as-a-row) |
| 10 | answered | one count at a time for a business: [the runtime view](#runtime-view-one-search-is-left-and-two-runs-want-it) |
| 11 | answered | the row is there before the call leaves: [the runtime view](#runtime-view-one-search-is-left-and-two-runs-want-it) |
| 12 | open | not built: a hosted business's own choice of service, and its key: [the web search layer itself](requirements.md#the-web-search-layer-itself) |

## Open work

| What | Who has it |
|---|---|
| The row of a search and the count of a month | the build of this layer |
| Waiting when a service says it is asked too often | the build of this layer |
| A hosted business's own choice of service, and its key | the build of this layer |
| Telling our own staff that our search is down | [Observability](../D9-observability/README.md) |
| A run on the real service | the build of this layer, when Torian allows a few paid searches |
