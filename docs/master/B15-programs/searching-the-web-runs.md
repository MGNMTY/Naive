# B15 Programs: the runs behind searching the web

Up: [Searching the web](searching-the-web.md)

The lines below are copied by a script from what the two runs of 2026-12-25 wrote. Nothing is typed in by hand. Each run is one start of the real Claude Code 2.1.358 with its tracing on, a small server standing where Naive will, and the same question. The first run called the real Exa. A list of pages is shortened to its addresses, and a list of links to its length.

## Naive searches

```text
{"at": "2026-12-25T11:23:21.630Z", "connected": "claude-code", "version": "2.1.358", "can": ["roots", "elicitation"]}
{"at": "2026-12-25T11:23:22.188Z", "called": "find_competitors", "args": {}, "traceparent": "00-fb6346659ae3044c390e48209d1424bb-b27fcd892d9cea2f-01", "meta": {"claudecode/toolUseId": "toolu_01EAzQn31Z2YRmJ9KSnfjXjj", "progressToken": 2}}
{"at": "2026-12-25T11:23:23.078Z", "span": "933227b138eb44ae", "trace": "fb6346659ae3044c390e48209d1424bb", "parent": "b27fcd892d9cea2f", "step": "naive.search", "provider": "exa", "query": "software that tells solo founders of software startups what to work on next", "status": 200, "ms": 889, "request": "b2de310dbbcf791c03e271eeba65a8f4", "cost": 0.007, "found": ["https://www.bevel.sh/", "https://www.specky.space/", "https://www.outcome.rocks/solofounder", "https://viberlane.com/", "https://prevelocity.com/", "https://taskachu.com/", "https://www.trychoices.app/", "https://getklyr.io/for/founders", "https://founder-os-hub.lovable.app/", "https://keysecnexus.com/"]}
claude_code.interaction trace fb634665 5971 ms 
claude_code.tool trace fb634665 906 ms mcp__naive__find_competitors toolu_01EAzQn31Z2YRmJ9KSnfjXjj
run cost, as Claude Code reports it: $0.0013
```

## Claude Code searches

```text
{"at": "2026-12-25T11:23:30.959Z", "connected": "claude-code", "version": "2.1.358", "can": ["roots", "elicitation"]}
{"at": "2026-12-25T11:23:31.630Z", "called": "start_competitor_search", "args": {}, "traceparent": "00-807c7aee7b28a6923a2524aa24c98624-701eb6e0a9a72b60-01", "meta": {"claudecode/toolUseId": "toolu_01N7HUUsABjbU5V1myfpbFoz", "progressToken": 2}}
{"at": "2026-12-25T11:23:37.754Z", "called": "give_links", "args": {"links": 5}, "traceparent": "00-807c7aee7b28a6923a2524aa24c98624-f4a8f394c1c3babb-01", "meta": {"claudecode/toolUseId": "toolu_01J5khSNSvAzHgrNZBaUGFUE", "progressToken": 3}}
{"at": "2026-12-25T11:23:38.101Z", "opened": [[403, "https://www.producthunt.com/products/caret-6"], [403, "https://alternativeto.net/software/founda/about/"], [403, "https://www.producthunt.com/p/salder"], [403, "https://www.producthunt.com/p/pabs/pabs"], [403, "https://www.producthunt.com/products/choreographd"]]}
claude_code.interaction trace 807c7aee 9750 ms 
claude_code.tool trace 807c7aee 11 ms mcp__naive__start_competitor_search toolu_01N7HUUsABjbU5V1myfpbFoz
claude_code.tool trace 807c7aee 4038 ms WebSearch toolu_015hgU1E3GsGaSZbqjuuVdan
claude_code.tool trace 807c7aee 357 ms mcp__naive__give_links toolu_01J5khSNSvAzHgrNZBaUGFUE
run cost, as Claude Code reports it: $0.0124
```

## The ten pages, opened

The ten addresses Exa found, each opened by a plain read at 11:44 UTC the same day, with the status it gave. Nine opened, and one site was failing.

```text
200 https://founder-os-hub.lovable.app/
200 https://getklyr.io/for/founders
200 https://keysecnexus.com/
200 https://prevelocity.com/
200 https://taskachu.com/
200 https://viberlane.com/
200 https://www.bevel.sh/
525 https://www.outcome.rocks/solofounder
200 https://www.specky.space/
200 https://www.trychoices.app/
```

## What each number in part 1 is worked out from

| Number | From |
|---|---|
| 10 pages against 5 links | the length of `found`, and of `links` |
| 9 of 10 against 0 of 5 | the statuses above, and those in `opened` |
| 6 seconds against 10 | `claude_code.interaction` of each run |
| about $0.008 against $0.012 | the run's cost, and for the first run Exa's own `cost` of $0.007 added |
| 500 searches a month, about $3.50 | not measured: 500 is a starting limit we chose, times $0.007 |
