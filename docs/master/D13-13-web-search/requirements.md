# D13.13 The hosted Naive platform: what the web search layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 36 requirements of the web search layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The web search layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WEB-1 | purpose | works | Naive makes every search itself, whatever harness it runs in, and the founder is asked nothing. | `WebSearchLive`, `DEFAULT_SERVICE` |
| WEB-2 | purpose | each error | Links that a harness found with its own search are refused in one line, and nothing is written. | `WebSearchLive` |
| WEB-3 | function | works | Words and an aim go in, and pages come out with the words the service read there. | `Found`, `SERVICES` |
| WEB-4 | function | each error | A page that the model names and the search did not find is not taken. | `Found` |
| WEB-5 | function | edges | An answer that nobody can read has a name, and counts, because it may have been paid for. | `SearchLacks`, `search_end` |
| WEB-6 | authority | works | Only a founder, in person, raises the number of searches a month. | `raise_searches`, `search_limit` |
| WEB-7 | authority | each error | Neither the key nor the words searched for are in a span, an error or a record of the search. | `withoutKey`, `WebSearchLive`, `search` |
| WEB-8 | authority | edges | A business neither sees nor uses up the searches of another. | `search`, `searched_this_month` |
| WEB-9 | behavior | works | With the month's searches used up no call leaves, and the founder is asked with the number used. | `search_begin`, `searches_a_month` |
| WEB-10 | behavior | each error | A service that says it is asked too often is asked again after a pause, and nobody is told that the search is down. | `counted` |
| WEB-11 | behavior | each error | When our own search is down the founder reads that there is nothing to do, and the work goes on once it is back. | `SearchLacks`, `reasonOf` |
| WEB-12 | behavior | each error | When our own search is down, our own staff are told. | `SearchLacks` |
| WEB-13 | behavior | edges | A new month starts at nothing, and last month's searches are kept. | `searched_this_month` |
| WEB-14 | behavior | two at once | When one search is left and twenty ask at once, one is made. | `search_begin` |
| WEB-15 | behavior | dies halfway | A program that dies while a search is out leaves it counted. | `search_begin`, `search_end` |
| WEB-16 | structure | works | A search is one row in the business's own database: the service, its request, how many pages, the cost and the run. | `search` |
| WEB-17 | structure | edges | A business in the cloud can choose its own service, and its key is held for it. | `SERVICES` |
| WEB-18 | derivation | works | How many are left is counted from the rows and kept nowhere else. One that was turned down does not count. | `searched_this_month` |
| WEB-19 | effects | works | A search costs money once: one that came back is kept with the run, and is not made again. | `Found` |
| WEB-20 | effects | each error | A site that refuses Naive is left alone, and what was found there is kept as a guess. | `Found` |
| WEB-21 | observation | works | Each search is one span: the service, its request, the pages and the cost, with the id of the harness's call. | `WebSearchLive`, `HarnessCall` |

What does not apply here, and why:

- purpose, edges, two at once, dies halfway: What the search is for does not change at its edges.
- function, two at once, dies halfway: Two searches share nothing but the count, which is asked under behavior.
- authority, two at once, dies halfway: A change of the number is one row in one transaction.
- structure, each error, two at once, dies halfway: The row is written before the call, and each ending is asked under behavior.
- derivation, each error, edges, two at once, dies halfway: It is one count in the transaction that writes the row.
- effects, edges, two at once, dies halfway: A search changes nothing outside. What it costs is asked under behavior.
- observation, each error, edges, two at once, dies halfway: The span ends with the reason it could not run, which the cases under behavior read.

## Runtime to web search

What passes:

- the words to search for, and the aim
- back: pages, with the words read there, or the reason there are none

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUN-WEB-1 | purpose | works | A step that needs to know something of the world searches for it itself, as part of the run. | `WebSearchLive`, `runProgram` |
| RUN-WEB-2 | function | works | The step gives words and an aim, and gets pages back that it can cite. | `Found`, `runProgram` |
| RUN-WEB-3 | function | each error | A step that could not search ends with the reason, and the steps that need no search go on. | `SearchLacks`, `runProgram` |
| RUN-WEB-4 | authority | works | A run searches on the count of the business it belongs to, and on no other. | `search_begin`, `runProgram` |
| RUN-WEB-5 | behavior | dies halfway | A run that goes on after a crash uses the pages it already has. | `Found`, `runProgram` |
| RUN-WEB-6 | behavior | each error | A run whose search is over the month's number waits for the founder's word, and does not end. | `SearchLacks`, `runProgram` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: Every step searches for the same reason, to find something out.
- function, edges, two at once, dies halfway: Edges of a search are asked in the web search layer itself.
- authority, each error, edges, two at once, dies halfway: Whoever may start the run may let it search, up to the number for the month.
- behavior, works, edges, two at once: A search is one step, and side by side it is one of several.
- structure, works, each error, edges, two at once, dies halfway: What passes is words one way and pages the other.
- derivation, works, each error, edges, two at once, dies halfway: What the pages mean is asked of a model, or of a person.
- effects, works, each error, edges, two at once, dies halfway: What a search costs is asked in the web search layer.
- observation, works, each error, edges, two at once, dies halfway: The span of a search is asked on its way to the traces.

## Web search to records

What passes:

- the address of a page and the words read there
- one row for each search: service, request, pages, cost, run

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WEB-REC-1 | purpose | works | Whatever a business claims from a search can be traced to the page it came from. | `Found`, `business` |
| WEB-REC-2 | function | works | The page's address and the words read there are kept with the record that uses them. | `Found`, `business` |
| WEB-REC-3 | function | edges | The words of a page are kept as they were on that day, for when the page is gone. | `Found` |
| WEB-REC-4 | authority | works | The rows of searches have the same lock as every table of a business. | `search`, `business` |
| WEB-REC-5 | structure | works | A search is a row beside the records, and holds neither the words asked for nor the pages. | `search`, `business` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A source is a source however old the page is.
- function, each error, two at once, dies halfway: A page that nobody found is refused in the web search layer.
- authority, each error, edges, two at once, dies halfway: A page on the web is public. That a business looked for it is not.
- behavior, works, each error, edges, two at once, dies halfway: A row of a search ends once, which is asked in the web search layer.
- structure, each error, edges, two at once, dies halfway: It has one key and points at one business.
- derivation, works, each error, edges, two at once, dies halfway: The count of the month is asked in the web search layer.
- effects, works, each error, edges, two at once, dies halfway: To keep a source asks the site nothing.
- observation, works, each error, edges, two at once, dies halfway: The record names its source, which is all there is to see.

## Web search to traces

What passes:

- one span: the service, its number for the request, the pages and the cost

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| WEB-TRA-1 | purpose | works | From a run one gets to each of its searches, and to the service's own number for it. | `WebSearchLive`, `naiveTracer` |
| WEB-TRA-2 | function | works | The span holds the service, its number for the request, how many pages came and what they cost. | `WebSearchLive` |
| WEB-TRA-3 | function | each error | A search that could not run ends its span with the reason, by name. | `SearchLacks`, `WebSearchLive` |
| WEB-TRA-4 | authority | works | The words that were searched for are not in the span, since they can tell what a business is planning. | `WebSearchLive` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A failed search is found in the same place.
- function, edges, two at once, dies halfway: One search is one span, whether it was asked for once or beside others.
- authority, each error, edges, two at once, dies halfway: The key is kept out in the same way, which is asked in the web search layer.
- behavior, works, each error, edges, two at once, dies halfway: The span ends when the service has answered or is given up.
- structure, works, each error, edges, two at once, dies halfway: It is a plain span under the step that searched.
- derivation, works, each error, edges, two at once, dies halfway: Costs are counted from the rows, and never from spans.
- effects, works, each error, edges, two at once, dies halfway: The span of a search goes to the business's own database, as they all do.
- observation, works, each error, edges, two at once, dies halfway: The whole of this connection is observation.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| engine/program/search.ts | `WebSearchLive`, `reasonOf`, `Found`, `SERVICES`, `DEFAULT_SERVICE`, `HarnessCall`, `SearchLacks` | on main, with parts of it changed in open pull requests |
| core/effect/model.ts | `withoutKey` | on main, with parts of it changed in open pull requests |
| invitation/searching.ts | `counted` | a draft, on no branch |
| invitation/searching.sql | `search`, `search_limit`, `search_begin`, `search_end`, `searches_a_month`, `searched_this_month`, `raise_searches` | a draft, on no branch |
| engine/program/run.ts | `runProgram` | on main, with parts of it changed in open pull requests |
| store/postgres/tables.sql | `business` | pull request 1709 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
