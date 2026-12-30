# marketing-and-sales

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The marketing and sales function (APQC 3.0, Market and Sell Products and Services). Its governance side is brand guidelines and the publication policy; its operations side is the marketing website (EE-044), campaigns, marketing assets, the sales pipeline. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

## Where things are

This function's work is its level 3 programs, one per APQC level 3 process of its category, each in the folder of its element and all listed in [`programs.ts`](./programs.ts) (B15, EE-340, EE-524).
Each program's activities come from the level 4 elements, each an entry guard and an exit check over the records, and its tasks name who performs them.
`node packages/naive/importers/generate-programs.ts` wrote the modules, which are now source; an activity nobody has written yet has a hole for its guard, its check and its tasks.
How a program is written, run and read is in [the program README](../../engine/program/README.md).

The function's hand-written code steps, each a body that settles a step by rule or a test that says whether a step is needed, are each in the folder of the element they serve, listed in [`code-steps.ts`](./code-steps.ts), and [`code-steps-test.ts`](./code-steps-test.ts) tests them.
A program imports the ones its elements run ([the shape of a rule](../../engine/program/code.ts)).

| Path | Holds |
|---|---|
| [function.json](./function.json) | The manifest: purpose, intake, measures, capability clusters |
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `interaction` (`customers/interactions/[id]`), `campaign` (`marketing/campaigns/[id]`), `marketing-plan` (`marketing/plans/[id]`), `channel` (`marketing/channels/[id]`), `price-list` (`sales/price-lists/[id]`), `loyalty-program` (`customers/loyalty-programs/[id]`), `quote` (`sales/quotes/[id]`), `sales-order` (`sales/orders/[id]`), `segment` (`marketing/segments/[id]`), `market-study` (`marketing/market-studies/[id]`), `customer-journey` (`marketing/customer-journeys/[id]`), `customer-merge` (`customers/customer-merges/[id]`), `loyalty-entry` (`customers/loyalty-entries/[id]`), `partner-course` (`sales/partner-courses/[id]`). `customer-account` (`customers/customer-accounts/[id]`) belongs to the whole business and is in [../shared/record-types.json](../shared/record-types.json). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [document-contents.json](./document-contents.json) | The document control register: for each of the 149 activities of category 3.0 and the seven processes with no activity under them, the document it must produce, what that document must contain, a published source to compare it with, and whether a record the activity writes can hold each part. Where a record type on main would hold a part that no field holds yet, the part names that type. [`check-document-contents.ts`](../../checks/check-document-contents.ts) holds it to the record schemas |
| [document-sources.json](./document-sources.json) | For each row that cites a document on the web, the headings noted from it, with its address and the day it was opened (EE-746). `by_hand` marks a document a person has to open, for the reason it gives. [`check-document-sources.ts`](../../checks/check-document-sources.ts) opens the others and looks for the headings |
| [silent-activities.ts](./silent-activities.ts) | The activities that wrote no record when the document register was drawn up, each once: the ones that write what their specification says now, and the ones left with the reason (worked out, drawn up, still to be built, or waiting for a record type, a field, a second request about the same thing, or a wait that asks nobody). [what-each-activity-writes-test.ts](./what-each-activity-writes-test.ts) holds the list to the document register |
| [what-an-activity-writes.ts](./what-an-activity-writes.ts) | The shape of one specification: the record and fields, the inputs each field comes from, and the answer when an input is missing, not good enough, changed or taken back (EE-543). Each one is `what-it-writes.ts` in the folder of its element |
| [what-each-activity-writes-acceptance-test.ts](./what-each-activity-writes-acceptance-test.ts) | One test for each specified activity, run on a test business. Each holds the activity to its specification (EE-679) |
| [what-each-activity-writes-on-postgres-test.ts](./what-each-activity-writes-on-postgres-test.ts) | The same tests with the business on a real Postgres 18, several activities at once. It names the one case that cannot be there: a registered test whose results are changed afterwards |
| [a-business-on-postgres-for-tests.ts](./a-business-on-postgres-for-tests.ts) | Keeps the business of one test in a database copied from a template, puts its records in and answers its drafts as its founder, and reads the tables back |
| [a-founder-on-postgres-for-uses.ts](./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/a-founder-on-postgres-for-uses.ts) | Makes the tables, one founder and the saved answers that a played use starts from on Postgres. [choose-a-pricing-strategy.use.ts](./3.2-develop-marketing-strategy/3.2.3-define-pricing-strategy/choose-a-pricing-strategy.use.ts) starts from it, with its recording beside it |
| [run-one-activity-for-tests.ts](./run-one-activity-for-tests.ts) | Runs one activity through the real program and runner with a stand-in model, on a business in a folder or on Postgres, and says what is not as its specification says. [run-one-activity-test.ts](./run-one-activity-test.ts) shows that it passes a built activity and finds a wrong one |
| [what-a-run-reads.ts](./what-a-run-reads.ts) | The records a run finds, the moment it is, and the guards and checks that say which record is missing or what is wrong. A field is read only when it is asked for, so a question about a missing record names what the guard checks. [what-a-run-reads-test.ts](./what-a-run-reads-test.ts) tests it |
| [what-a-text-says.ts](./what-a-text-says.ts) | Whether a text names something, and which number in it no record holds. [what-a-text-says-test.ts](./what-a-text-says-test.ts) tests it |
| [reasons-and-choices.ts](./reasons-and-choices.ts) | The reasons and choices of a question a person answers: what each rests on, and which are a person's own and stay as they are |
| [records-under-one-name.ts](./records-under-one-name.ts) | The records kept about one thing, first to last: the exchanges and questions whose ids begin alike |
| [record-types-to-come/](./record-types-to-come/index.ts) | The four record types agreed on 2026-12-26, `customer-account`, `customer-merge`, `loyalty-entry` and `partner-course`, each with its schema, its class, the activities that write it and the document contents it closes. Four drafts did not become types, and each says where its contents are; two of them, the agreements with a customer and with a sales partner, are on `contract` (EE-598), with their writers. [record-types-to-come-test.ts](./record-types-to-come-test.ts) holds each to the register, and [record-types-at-the-door-test.ts](./record-types-at-the-door-test.ts) writes a real one of each. [record-types-to-come-acceptance-test.ts](./record-types-to-come-acceptance-test.ts) holds the built types to it |
| [decisions.json](./decisions.json) | The decision matrix |
| [marketing/copy.ts](./marketing/copy.ts) | A page's words as records (EE-216): the element catalogue from the sitemap and the matrix, each element's state and the state of every record it cites, `naive copy gaps`, `check`, `draft --propose` and `one-shot`, and the copy gate the publish build runs first. The element id rule it re-exports as `elementId` lives in `packages/naive/src/core/message-element.ts`, so the layout role reads the same ids. Before a decision is filed, `draft` checks each candidate's cites (EE-260, `packages/naive/src/engine/citations.ts`) and writes what it found into the candidate's why; the person still chooses. With the model cascade on (EE-263, `cascade.sites.copy-draft` in `naive.config.json`), the cheap command drafts first, the judge checks each candidate field by field, and only an element with a field that does not pass, a draft that fails its schema, or no judge, consent or answer is drafted again by the stronger command; each candidate's why names the model that drafted it |
| [marketing/copy-test.ts](./marketing/copy-test.ts) | Its test: the gap report, the gate refusing a build, drafting through a stand-in harness, a person deciding and merging each element, and the one-shot path. Section 6 replays the failure paths of `docs/master/B9-documents-and-snapshots/models/copy/Copy.tla`: a section planned or the one-shot choice taken back while a build runs refuses that build before its record, a decided element not yet merged is named with `mentura merge`, and a withdrawn element is asked again under `copy-<element>-2` only when `--element` names it |
| [marketing/copy-reason-test.ts](./marketing/copy-reason-test.ts) | The reason the report gives for skipping approval is one the person gave (EE-216, EE-031): an agent's reason on the one-shot decision is never shown as theirs. |
| [marketing/canaries-test.ts](./marketing/canaries-test.ts) | Its test |
| [marketing/fixtures](./marketing/fixtures) | A folder |
| [marketing/leaks-test.ts](./marketing/leaks-test.ts) | The publishing gate test: field visibility, leak canaries and internal terms. Its public variant sits in `marketing/content/` and names its audience, an id from the audience catalog (EE-303), as `packages/naive/src/engine/check-public.ts` requires of every content file |
| [marketing/publish-build-test.ts](./marketing/publish-build-test.ts) | Its test |
| [marketing/publish-build.ts](./marketing/publish-build.ts) | The publish build: gate, compile, build, leak check and sha256 of each output |
| [marketing/site](./marketing/site) | Site presence: read a venture's website, judge which pages say what with Jev, and score how present its public records are, weighed by who the site must speak to now and  |

## What the activities write

The activities that [silent-activities.ts](./silent-activities.ts) lists as specified write what their specification says, each in the folder of its element beside the code its program runs: a decision for a person, a meeting, a line in the business's exchanges, or a field of a record it owns.
A model gives only the fields the specification leaves to a worker, code gives ids, dates, sums and states, and what only a person can say is asked of one.

- A run starts by itself for the calendar (3.2.6) when a campaign is proposed, for the trade work (3.4.2) when a trade program goes live, for both when the days of a campaign move, for the loyalty program (3.2.7) when a channel's name, cost or status changes, and for the sales work (3.5.1) each week. Any other of these activities starts when somebody asks for it.
- A specification says after how many days a wait should end. Today a wait stands until the record is there or a person ends the run.
- In the tests a stand-in answers for the model with the words an example holds, so they say nothing about what a real model answers.

## Time

Code here reads business time from the one clock, `packages/naive/src/platform/clock.ts` (`now`, `nowMs`, `nowIso`), so `NAIVE_NOW` pins it for a simulation or a test, and reads `wallClock()` only for elapsed time, timeouts, lock staleness and unique names (EE-281). `node packages/naive/src/checks/check-clock.ts` fails on a direct read of the system clock.

## Runtime view: copy to publish

How a public page's words go from nothing to a built page: `naive copy gaps`, `naive copy draft --propose`, a person's decision and merge, the copy gate (`naive copy check`), and the publish build, `node packages/naive/src/functions/marketing-and-sales/marketing/publish-build.ts <channel> <venture dir>`, whose stage 0 is that gate.
Everything here runs on the laptop, in the person's own process, against the business folder. Nothing holds a lock across the steps, so a person, an agent or the site planner may write while a build runs.

### State model checked first

`docs/master/B9-documents-and-snapshots/models/copy/Copy.tla` models two elements, the sitemap that plans the first and may plan the second, each element's decision (none, open, decided, merged, withdrawn) and record (none or live), the one-shot decision `site-copy-one-shot` (none, decided, reopened), and one build that runs the copy gate at stage 0 and writes its record at stage 5. TLC checked two rules the code states:

- `RecordTrue`: the build record tells the truth when it is written. Its mode is the mode then in force, a record that says approved has no unapproved element, and a per-element record has every planned element live.
- `AdviceWorks`: for a planned element with no record, the step the gate names can be taken.

On the code as it was, TLC broke both (`Copy.cfg`; `CopyRecord.cfg` checks `RecordTrue` alone). The shortest path for `AdviceWorks` (3 states):

1. `naive copy draft --propose` files `copy-<element>`, open, with options.
2. A person decides it (`mentura decide`) and has not run `mentura merge` yet. The element has no record, so the gate called it missing and named `naive copy draft --element <element> --propose`, and draft refused with "reopen it first", a step that throws the person's choice away.

A longer path breaks the same rule: a person withdraws `copy-<element>`, and because a withdrawn decision is absorbing and draft used one fixed id, no draft could ever ask about that element again.

The shortest path for `RecordTrue` (6 states):

1. `naive copy draft --propose` files `copy-<element>`, so an element is unapproved.
2. A person chooses the one-shot path (`naive copy one-shot --by <person>`) while that element is unapproved.
3. A build starts. Stage 0 passes in one-shot mode.
4. While the builders run, the person takes it back (`mentura reopen site-copy-one-shot --by <person>`).
5. Stage 5 writes a record that says one-shot, built from words no one approved, after the person said no. A longer path does the same with the site planner adding a section during a per-element build, which left a record saying approved while a planned element had no record.

The fix, in two places. `publish-build.ts` runs the copy gate again before it writes the record and refuses at the copy stage when the gate fails or names a different mode or a different set of unapproved elements. `copy.ts` reads an element's latest decision (`lastDecision`): a decided decision not yet merged is named with `mentura merge <decision>` by the gate and by draft, and a withdrawn one is asked again under `copy-<element>-2` (and on) only when a person names the element with `--element`, so a draft over every element leaves the person's withdrawal alone. With that, TLC finds no broken rule (`CopyFixed.cfg`, 4,004 distinct states). `marketing/copy-test.ts` replays the four paths in its section 6, each failing on the code before the fix: `node packages/naive/src/functions/marketing-and-sales/marketing/copy-test.ts`.

### The element on the venture graph

Each element's state is the node kind `copy-element` on the venture graph's one machine (EE-300), in [`packages/naive/src/engine/kinds/copy-element.ts`](../../engine/kinds/copy-element.ts), translated from `CopyFixed.cfg`: `missing`, `held` (an agent's draft of its record waits at the gate), `undecided` (its decision is open or deferred), `decided` (a person answered and `mentura merge` has not run), `withdrawn` (a person withdrew its decision) and `live`, the only done state and so the only one that passes the gate.
`copy.ts` reads the business folder as the kind's events (`elementFacts`, an Effect over `VentureFs`, then `elementStatus`), the gate names each element's next step from that state, and draft asks the kind's `transition` before it files a decision: a decided element has no `draft` row, so draft is refused and names `mentura merge`, and a withdrawn element is drafted only on the `named` guard, which files `copy-<element>-<n>`.
There is one way to find an element's decision: `decisionIndex` reads every decision record once and matches each to the record it decides (`decides.path`, else the file it decides by convention, the rule `undecidedFor` in `packages/naive/src/engine/decisions.ts` reads), so a decision of any id open over `marketing/message/<element>.json` reads undecided, the gate says to decide it, and a draft adds its options there instead of filing a second question; `decisionFor` in the kind names the decision a status is about.
Every function of `copy.ts` that reads the folder is an Effect over `VentureFs` that fails with Naive's tagged errors, and only the entry points run one: the `naive copy` CLI through `runMain`, and `publish-build.ts`, which is sync, through `runSync` at its two copy stages.
The agent harness is asked through the process service (`NaiveProcess` in `packages/naive/src/core/effect/process.ts`), so a hosted run is refused there and `copy-test.ts` stands in for it and reads what the harness was handed. The decision doors and the agent brief are sync and are wrapped in `Effect.sync` where they are called.
Who decides stays on the decision kind; this kind only hears that it happened, as reactions the projector fires.
It does not overlap the document rung (`packages/naive/src/engine/kinds/document.ts`): an element is one message record and its decision, a rung is an artifact built from many records, and a message record going live or changing is what the rung hears as `bound-record-changed`.
Not built: nothing logs the element's events, so its state is read back from the folder on each call, and the door does not admit a message record's write through the kind.

### 1. Draft, choose, merge

- Trigger: a person runs `naive copy draft --propose`.
- Steps: the gap report reads the sitemap (`operations/marketing/sitemap.json`) and the matrix's chrome; each element missing or undecided gets one decision at `marketing/message/decisions/<element>.decision.json`, open, class `public-commitment`, with the harness's options added as candidates (each checked against `marketing-message.schema.json` and its cites checked first). A person runs `mentura decide copy-<element> --by <person> --answer <option>`, then `mentura merge copy-<element> --by <person>`, which writes `marketing/message/<element>.json` live.
- Authority: the agent drafts options, never decides; only a person decides and merges.
- Failure path: no harness files the decision with no options and prints the prompt; a candidate that fails the schema is not filed; a decided, unmerged decision is named with `mentura merge`.
- Ends when every planned element's record is live.

### 2. The copy gate and the build

- Trigger: `naive copy check`, or the publish build for a channel.
- Steps: stage 0 runs the gate (`gate` in `marketing/copy.ts`); stages 1 to 4 run the public check, the channel's builders and the verify step; the gate runs again; stage 5 writes `generated/publish-build.<channel>.json` under the output folder with `copy.mode`, `copy.approved` and `copy.unapproved`.
- Authority: no actor passes the gate; only the records and a person's one-shot decision do.
- Failure path: a planned element with no live record refuses at stage 0 and names each element and its next step; a change while the builders ran refuses before the record with "the text changed while the pages were built".
- Ends with a build record, or a refusal naming its stage.

### 3. One-shot, and taking it back

- Trigger: a person runs `naive copy one-shot --by <person> [--why <text>]`.
- Steps: `decisions/site-copy-one-shot.decision.json` is filed if missing and decided with answer `one-shot`, the person's name, time and reason; every build after it passes stage 0 and, while any element is unapproved, records `copy.approved: false` naming those elements. `mentura reopen site-copy-one-shot --by <person>` sets it open again, and the gate asks for the text. Past Validation the reopen needs `--override` and `--why`.
- Authority: only a person; an agent or a name that is no person of the venture is refused before anything is written.
- Failure path: a reopen during a build refuses that build before its record.
- Ends when the person reopens it or every element is live.

### 4. A withdrawn element, asked again

- Trigger: a person runs `mentura withdraw copy-<element> --by <person>` to decline every option.
- Steps: the element reads missing; `naive copy draft --propose` over every element reports it and files nothing; `naive copy draft --element <element> --propose` files `copy-<element>-2`, open, beside the withdrawn one, which stays as it was.
- Authority: the person withdraws and the person decides; the agent only drafts.
- Ends when a later decision is merged, or the sitemap drops the section.

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant C as naive copy (copy.ts)
  participant H as NAIVE_AGENT_CMD
  participant D as marketing/message/decisions
  participant M as marketing/message
  participant B as publish-build.ts
  C->>H: prompt for each missing or undecided element
  H-->>C: two or three candidates each
  C->>D: copy-<element>, open, with candidates (copy-<element>-2 after a withdrawal, named only)
  P->>D: mentura decide, then mentura merge
  D->>M: <element>.json live
  B->>C: stage 0: gate
  alt an element not live and not one-shot
    C-->>B: refused, each element named with its next step
  else passes
    B->>B: public check, builders, verify
    B->>C: gate again
    alt changed while the builders ran
      C-->>B: refused at the copy stage
    else unchanged
      B->>B: generated/publish-build.<channel>.json with copy.mode and copy.approved
    end
  end
```

What the model does not cover, and what the code does not do yet:

- A decision reopened over an element whose record is live leaves the element live, so the gate still passes on the earlier words; the code says so on purpose (`stateOf`), and the model checks no rule against it.
- A change after the second gate run and before the record is written is not caught; the window is the time it takes to write one file.
- The builders read the business while it may change, and the second gate run checks only the copy, not the facts a builder read (not built).
- A one-shot build where every element is live records `copy.approved: true`, because the record says whether the words were approved, not which path was chosen; `copy.mode` still says one-shot.
- Held drafts (an agent's write the gate held), the document ladder of `naive render`, and publishing itself are outside the model. Publishing reads the build record and needs the publication policy and a person's `public-commitment` approval.

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
