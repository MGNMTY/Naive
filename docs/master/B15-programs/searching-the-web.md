# B15 Programs: searching the web

Up: [B15 Programs](README.md)

State: decided by [EE-547](../../decisions/EE-547.json) on 2026-12-25. The rules in part 4 run and are held by one test, [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts), which starts the real process and the real MCP server. The month's limit of WS-5 and the word to our own staff in WS-4 are not built.

Strategy's first process, "Assess the external environment", stopped at "Identify competitors": no task is given any search, and a model may not make a company up. Torian settled on the same day that Naive always runs the search and a harness's own never counts, and that the founder may choose which service Naive searches with. This page says who searches, what comes back, what counts as proof, and how each part is shown to work.

## 1. Why Naive searches itself

The same question was asked two ways, from inside Claude Code with its tracing on. What differed is what Naive could see:

| | Naive searches | Claude Code searches |
|---|---|---|
| What Naive holds afterwards | the words searched, each page, the time, the cost and the service's request id | the links it was handed |
| When the search cannot run | the exact reason | nothing: the person is told, and Naive's request stays open |

Neither way says whose results are better, and no rule here rests on that.

Three facts about Claude Code shape the design:

- Claude Code tells a server neither that it has a search nor that it lacks one. A server can only ask, in the text it returns.
- Over HTTP, Claude Code passes its trace to Naive. Over stdio it passes none. Both ways it passes the id of the tool call, and the same id is on its own span.
- Started with `--bare`, Claude Code has no web search at all, so a probe run that way can't see one.

## 2. Who searches

Naive does, always. A harness calls Naive and gets the result.

What Naive searches with is the founder's to choose:

| | Exa, unless the founder says otherwise | A service the founder chose, such as Firecrawl or Parallel |
|---|---|---|
| What they do | nothing | name it in the business's settings, once |
| Whose account | ours, and they never see a key | theirs, with the key held like that of any other tool they connect |
| Who puts it right when it stops | our staff | the founder, or they go back to Exa |

The choice is theirs until they change it. When the service they chose cannot run, Naive says why and offers Exa. It never changes the service without telling them. A harness's own search is not on the list and cannot be chosen.

Links a harness found with its own search are refused, whoever asked for them. The refusal says so in one line: "Naive only uses its own search. Ask it to search instead.", and names the process that does. A link a person gives by themselves is not a search. It is a source they state, and Naive opens it like any other page.

Every service does the same job behind one step: words and an aim go in, and pages come out. Which one stays the default is settled by running Magnanimity's own searches on Exa, Firecrawl and Parallel. Until the hosted Naive platform runs, a run on our own machines reads our Exa key from its environment.

Each business has 500 searches a month to begin with, a limit we chose and not one we measured. The count is read before each call, whoever's account pays.

When a search cannot run, who is asked depends on whose it is to fix:

| Why | Who is asked | What the founder sees |
|---|---|---|
| our own Exa has no key, a refused key, or gives no answer | Naive's own on-call staff | "Naive's search is down. There is nothing for you to do, and this goes on once it is back." |
| the service they chose has no key, a refused key, or gives no answer | the founder | which service, why, and the choice to put it right or go back to Exa |
| the month's searches are used up | the founder | how many were used, and the choice to raise the number or wait for the next month |

## 3. What a search is

A task names the kind of tool, `search`, and gives the words and the aim: which pages should come first, which to leave out, and which facts to pull. Code works both out from the fields the task names. They leave the business, so no field about a person is ever one of them ([what may leave the box](../B12-authority-and-threat-model/README.md#57-what-may-leave-the-box-outside-services-are-audiences)).

A page comes back with its address, its title and the words the service read there. Those words are relayed: they tell the model where to look. Naive then opens the page itself, and only a page it opened proves a claim. A site that refuses Naive is left alone. Naive does not fetch the page through anybody else, and what was found there is kept as a guess.

## 4. Rules

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| WS-1 | If a task needs the web, then it declares `search`, and with no usable search it does not begin and names which of the five reasons it is. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-2 | If a search is needed, then Naive makes the call, whatever harness it runs in. | model invariant `OnlyOurs` | [`WebSearch.tla`](models/web-search/WebSearch.tla), [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-3 | If a harness hands over links it searched for, then they are refused with the one line that says why, and nothing is written. | model invariant `OnlyOurs` | [`WebSearch.tla`](models/web-search/WebSearch.tla), [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-4 | If our own Exa is down, then our own staff are told, and the founder is told there is nothing to do. | model property `Finishes` | [`WebSearch.tla`](models/web-search/WebSearch.tla), [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-5 | If a business's searches of the month are used up, then no call goes out and the founder is asked once. | model invariant `WithinLimit` | [`WebSearch.tla`](models/web-search/WebSearch.tla) |
| WS-6 | If a run goes on after a crash, then a search that came back is not paid for again. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-7 | If a page proves a claim, then Naive opened it itself. | model invariant `ProvedMeansOpened` | [`WebSearch.tla`](models/web-search/WebSearch.tla), [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-8 | If no page proves a claim, because the site refuses Naive or because the check still refuses it once it was written again, then nobody else is asked for the page, and the claim is a guess. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts), [`program-test.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts) |
| WS-9 | If words are sent to a service, then none come from a field about a person. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-10 | If a search ran, then one span names the service, its request id, the count of pages and the cost, and holds neither the key nor the words. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-11 | If a harness called Naive, then the span carries the id of its tool call. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-12 | If the founder chose a service, then every search runs on it until they change it, and when it cannot run they are told why and offered Exa. | model invariant `OnlyChosen` | [`WebSearch.tla`](models/web-search/WebSearch.tla), [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-13 | If the founder chose none, then the search runs on Exa and they are asked nothing. | code predicate | [`process-search-test.ts`](../../../packages/naive/src/interfaces/tests/process-search-test.ts) |
| WS-14 | If a model judges whether a page says what a record claims, then it is shown that page's words as Naive read them, and it is not asked about a page nobody could open. | code predicate | [`program-test.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts) |
| WS-15 | If a check refuses a claim, then its reason goes to the model that writes the record again, with the records that stand. | code predicate | [`program-test.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts) |
| WS-16 | If a draft names a company another record holds, then it is refused and the model is told which record that is. | code predicate | [`program-test.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts) |
| WS-17 | If a competitor stands, then nobody is asked to record or confirm that none exists. | code predicate | [`program-test.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts) |
| WS-18 | If a page is read again, then it is compared by its words, and once for all the tries before a person is asked. | code predicate | [`program-test.ts`](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts), [`sources-test.ts`](../../../packages/naive/src/engine/program/sources-test.ts) |

A page's hash is what says Naive opened it. It is the hash of the page's words, because the markup of many pages differs on every read while the words stay as they were. A page that shows a program no words is not read, and a person has to open it. The hash is code's to write, so a hash a model writes is taken off its draft, and code dates each page. The model is shown the whole shape its record has to have, and not only the schema's name: without it, a real model wrote a field no record has three times over, and nothing was kept.

## 5. How it is proved

Two proofs for each use, and both have to be real runs, never a stand-in: a person gets what they came for, and the parts really spoke to each other.

| Picture | Proof of use | Technical proof |
|---|---|---|
| A founder in a harness asks who their competitors are | competitors on record, each with a page they can open | the harness's trace holds the call to Naive, Naive's span carries the same call id, and the service's request id is on that span |
| The harness searches by itself and hands Naive its links | the founder reads that Naive only uses its own search, and then gets Naive's results | the harness's search is in its trace, Naive refused the links, and no record holds one of them |
| A founder names Firecrawl or Parallel | the same competitors' list, with nothing else to do | the span names that service, and no call went to Exa |
| The service they chose turns the key down | one question: put it right, or go back to Exa | one refused call to it, and none to Exa before they answer |
| The harness's search is turned off | nothing changes for them | the same call, the same span |
| Our Exa key stops working half way | one line that says it is down and not theirs to fix, and the run goes on once it is back | the refused call is in the trace once, and our staff have the reason |
| The month's searches are used up | one question, with the number used | no call left Naive |
| A page refuses programs | the competitor is there, marked as a guess | one refused read, and no second route to that page |
| A new version of the harness comes out | nothing changes for them | the same run on that version, before a founder meets it |

The search is proved the same way in every harness, because the proof is Naive's own span. Only the harness's half differs. Where a harness's trace cannot be read, its row says "harness side not proved". Cursor sends its trace only on its Enterprise plan, and Hermes has not been looked at.

A trace id alone never proves that two sides belong together. Every run started from one shell shares that shell's. The call id does.

## 6. Runtime view: a founder asks for competitors, and the harness searches by itself

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Founder, in a harness | nothing | asks who their competitors are | nothing yet |
| 2 | The harness, on its own search | the web | links, handed to Naive | none: Naive refuses them and says why |
| 3 | The harness | the refusal | starts "Assess the external environment" | its run: absent to running |
| 4 | The run, on the hosted Naive platform | the searches left this month | one fewer | its run: running |
| 5 | The run | the problem and the customer | the words and the aim, to the service | its run: running |
| 6 | The service turns the call down | its answer | the reason, to our staff | its run: running to waiting |
| 7 | Naive's staff | the reason | a working key | the search: usable again |
| 8 | The run, by itself | the pages the service found, each opened by Naive | the competitors | competitors: written, each proved or a guess |

```mermaid
sequenceDiagram
  actor F as Founder (outside)
  participant H as Harness (outside)
  participant R as The run
  participant S as Search service (outside)
  participant W as The site (outside)
  actor O as Naive's staff
  F->>H: who are our competitors?
  H->>H: searches by itself
  H->>R: here are links
  R-->>H: refused: Naive only uses its own search
  H->>R: then you search
  R->>S: words, aim
  alt the service answers
    S-->>R: pages
  else it turns the call down
    S-->>R: refused
    R->>O: the reason
    R-->>F: search is down, nothing for you to do
    O->>R: put right
    R->>S: words, aim
    S-->>R: pages
  end
  R->>W: open each page
  W-->>R: the page, or a refusal
  R->>R: proved, or a guess
```

Failure paths, each a bug path of the model in part 7:

- `ws-harness.cfg`: the harness's links are taken, and nobody can say what it searched for or saw.
- `ws-switch.cfg`: the service the founder chose cannot run, and Exa is called without a word to them.
- `ws-silent.cfg`: the search cannot run, nobody is told, and the run waits for good.
- `ws-spend.cfg`: a call goes out with none left, and the bill grows.
- `ws-word.cfg`: a link is taken as proof, and nobody opened the page.

End state: every competitor names its page, came from Naive's own search on the service the founder chose, and says whether Naive opened it.

## 7. Model

```mermaid
stateDiagram-v2
  [*] --> Wanted: a task needs a search
  Wanted --> Searching: it works, and there are searches left
  Wanted --> Asked: it is down, or none are left
  Wanted --> Wanted: a harness hands over links, refused
  Searching --> Found: pages come back
  Searching --> Wanted: the service turns it down
  Asked --> Wanted: our staff put it right, or the founder does, goes back to Exa or raises the limit
  Found --> Proved: Naive opened the page
  Found --> Guess: the site refuses
  Proved --> [*]
  Guess --> [*]
```

[`WebSearch.tla`](models/web-search/WebSearch.tla), checked with TLC 1.7.4 on 2026-12-25.

| Config | Result |
|---|---|
| `ws-design.cfg` | holds, 98 distinct states |
| `ws-harness.cfg` (a harness's links are taken) | `OnlyOurs` breaks in 1 step |
| `ws-switch.cfg` (another service is called without a word) | `OnlyChosen` breaks in 1 step |
| `ws-silent.cfg` (nobody is told) | `Finishes` breaks at the first state |
| `ws-spend.cfg` (the month is not counted) | `WithinLimit` breaks in 1 step |
| `ws-word.cfg` (a link is proof) | `ProvedMeansOpened` breaks in 3 steps |

## 8. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | No new kind. A search is a `fetch` step of a run, and a page is a source. |
| Behavior | The statechart in part 7. |
| Function | In: words and an aim. Control: the month's limit and the founder's choice of service. Out: pages with the words read there, or one of five reasons. Mechanism: Exa on our account, or the service the founder chose on theirs. |
| Effects | One call to a service, or none. It changes nothing outside and it costs money. |
| Derivation | The words and the aim are worked out from records on every run. Proved or guess is worked out from Naive's own read. |
| Authority | Naive searches by itself within the month's limit ([EE-542](../../decisions/EE-542.json)). The founder may raise it, and only the founder changes the service. |
| Observation | One span for each search, joined to the harness by the id of its tool call. The words searched stay with the run ([redaction](../D9-observability/README.md#redaction)). |
| Purpose | A founder learns who they are up against, and can check every name. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for one search.

| # | State | Answer |
|---|---|---|
| 1 | answered | the run keeps the program version it started on ([8.1](README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)), and whether the search is usable is read again before each call: [part 2](#2-who-searches) |
| 2 | answered | a page that differs from the read that proved it is marked changed, and the claim is checked again: [E8 in the plans view](../B16-plans-verbs-and-requirements/README.md) |
| 3 | answered | a task that declares `search` starts it, and nothing a search returns starts another: [part 3](#3-what-a-search-is) |
| 4 | answered | no key, no searches left or no words means the task does not begin and says which: WS-1 in [part 4](#4-rules) |
| 5 | answered | a service has 30 seconds, and then it counts as down: WS-4 in [part 4](#4-rules), `ws-silent.cfg` |
| 6 | answered | a search that came back is kept with the run and not made again: WS-6 in [part 4](#4-rules) |
| 7 | answered | a made-up link fails Naive's own read, so it never proves anything: WS-7 in [part 4](#4-rules), `ws-word.cfg` |
| 8 | answered | 500 searches a month for each business, counted before each call: WS-5 in [part 4](#4-rules), `ws-spend.cfg` |
| 9 | answered | only the words and the aim leave, and none come from a field about a person: WS-9 in [part 4](#4-rules) |
| 10 | answered | searches run side by side, and each takes one from the month before its call: [part 2](#2-who-searches) |
| 11 | answered | a run that ends drops its search, and what comes back after that is not written: [part 3](#3-what-a-search-is) |
| 12 | answered | Naive searches by itself, only the founder raises the limit or changes the service, and no harness may stand in: [part 2](#2-who-searches) |
