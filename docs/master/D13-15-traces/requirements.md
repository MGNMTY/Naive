# D13.15 The hosted Naive platform: what the traces layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 23 requirements of the traces layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The traces layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| TRA-1 | purpose | works | A founder who asks what happened to an invitation opens its run and reads each step, in order, with the reason where one failed. | `span`, `tracesOf` |
| TRA-2 | purpose | each error | Nothing is ever decided from a trace. No check, no count of money and no next step reads one. | `span` |
| TRA-3 | function | works | Each step, each change and each call to a tool leaves one span, with its beginning, its end and how it ended. | `tracesOf`, `span` |
| TRA-4 | function | each error | A step that failed is kept with the rule that stopped it, and never with the message. | `outcomeOf`, `span.outcome` |
| TRA-5 | function | edges | There is a limit to what waits in memory, and what is left out is counted. | `LIMITS`, `tracesOf` |
| TRA-6 | function | two at once | Two programs that work on one run at once keep one trace with the spans of both. | `keep_spans` |
| TRA-7 | function | dies halfway | A program that is killed leaves the steps it finished, and the one it was in, with no end. | `span.ended` |
| TRA-8 | authority | works | Whoever may read everything in a business may open its traces, the founder's own AI too. Nobody else may, in that business or another. | `see` |
| TRA-9 | authority | each error | Nobody changes, deletes or makes up a line of a trace, a founder included. | `keep_spans`, `span` |
| TRA-10 | authority | edges | Naive's own staff see how the work ran, in codes, and no word of a business. A founder can let them into one trace, for a day. | `onlyFacts` |
| TRA-11 | behavior | works | A piece of work is told at once when it ends, and after a second when it goes on for longer. | `tracesOf` |
| TRA-12 | behavior | each error | When the place where traces are kept is away, the work goes on at full speed. | `tracesOf`, `naiveTracer` |
| TRA-13 | behavior | edges | What was made while it was away is kept once it is back. | `tracesOf`, `LIMITS` |
| TRA-14 | behavior | two at once | A span that is sent twice is kept once, and its first end stands. | `keep_spans` |
| TRA-15 | behavior | edges | A trace goes after 30 days, and one in which something went wrong after 90. | `clear_spans` |
| TRA-16 | structure | works | A span says which run, which step, which record and which version, in codes that lead to the rows. | `span.facts`, `span_fact` |
| TRA-17 | structure | each error | A trace holds no word of a mail, no address, no name and no key, whoever wrote the code that made the span. | `only_facts`, `CONTENT` |
| TRA-18 | derivation | works | The trace of a run is worked out from the run's own code, so that every program that carries it finds the same one. | `tracesOf` |
| TRA-19 | derivation | each error | How often each step fails, and how long it takes, is worked out from the spans and kept nowhere else. | `span` |
| TRA-20 | effects | works | What leaves for our staff's collector is in OpenTelemetry's own form, and holds no word of the business. | `onlyFacts` |
| TRA-21 | effects | each error | A trace costs a founder nothing they notice: it opens no sleeping database by itself. | `tracesOf` |
| TRA-22 | observation | works | Keeping traces costs little: a run of 3,000 steps loses less than three seconds. | `tracesOf`, `spans` |
| TRA-23 | observation | each error | When spans were left out, or have not arrived for an hour, somebody at Naive is told. | `LIMITS` |

What does not apply here, and why:

- purpose, edges, two at once, dies halfway: A trace explains one run. What happens at its edges is asked under function and behavior.
- authority, two at once, dies halfway: A right is looked up on each reading, and there is nothing to be halfway through.
- behavior, dies halfway: Sending is one statement. A program that dies in it is asked under function.
- structure, edges, two at once, dies halfway: The table refuses a line that has no name, no beginning, or an end with no outcome.
- derivation, edges, two at once, dies halfway: What is worked out is worked out again on each reading.
- effects, edges, two at once, dies halfway: Nothing outside is changed by a trace.
- observation, edges, two at once, dies halfway: The layer that watches is watched by its counts, and by nothing deeper.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
| core/instrumentation.ts | `spans`, `CONTENT` | on main, with parts of it changed in open pull requests |
| invitation/traces.sql | `span`, `span_fact`, `span.outcome`, `span.ended`, `span.facts`, `keep_spans`, `only_facts`, `clear_spans`, `see` | a draft, on no branch |
| invitation/traces.ts | `tracesOf`, `outcomeOf`, `onlyFacts`, `LIMITS` | a draft, on no branch |
