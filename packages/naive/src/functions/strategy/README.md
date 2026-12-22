# strategy

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The strategy function (APQC 1.0, Develop Vision and Strategy). Its governance side is strategic decisions and the link to the telos; its operations side is planning cadence, market research. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

## Where things are

This function's work is its level 3 programs, one per APQC level 3 process of its category, in [`programs/`](./programs/) (B15, EE-340).
Each program's activities come from the level 4 elements, each an entry guard and an exit check over the records, and its tasks name who performs them.
`node packages/naive/importers/generate-programs.ts` wrote the modules, which are now source; their guards, checks and tasks are holes until a pull request writes them.
How a program is written, run and read is in [the program README](../../engine/program/README.md).
[`programs/p1-1-1.ts`](./programs/p1-1-1.ts), 1.1.1 Assess the external environment, is the template the others follow. It handles its own failure modes of B16 5.2 (EE-345): when 1.1.1.1 finds no competitor, task N4 writes the research synthesis `competitors-none-found` with its searches, and a person approves it at task N5, which meets 1.1.1.1 with the run graded lower. When the judge task of 1.1.1.5 says the regulation cell names an obligation, or that of 1.1.1.10 says the entrants cell names a possible infringement, the activity is not met until a request for `obligation` or `risk` from it exists (tasks N2 raise them, N3 judge). Every page a competitor or an industry cell cites is read and hashed by a sources task after the task that drafts it, and a page that changed or can no longer be read leaves the claim unmet until it is drafted again. [`programs/p1-1-1-test.ts`](./programs/p1-1-1-test.ts) runs those paths.
[`programs/p1-1-2.ts`](./programs/p1-1-2.ts), 1.1.2 Survey market and determine customer needs and wants, drafts the validation plan, the pre-registrations, the needs in the problem record and the research synthesis.
Its exit checks hold what the contract asks of code: a person registered each pre-registration before its first result, each interview had consent, and every finding cites an interview or a feedback entry that exists.
[`programs/p1-1-3.ts`](./programs/p1-1-3.ts), 1.1.3 Assess the internal environment, drafts the constraints and the strengths and weaknesses, and its checks refuse a limit with no reason and a point that cites no record.
Both ask a person after one try, because what is missing then is a person's.
Each task they leave as a hole says why. [`programs/p1-1-4.ts`](./programs/p1-1-4.ts), 1.1.4 Establish strategic vision, drafts the vision for the founder to accept, then asks Marketing and Sales for a marketing message and External Relationships for a stakeholder update. A vision whose date is left open meets 1.1.4.1 graded lower. Its activity 1.1.4.2 stays a hole, because no record type holds a stakeholder profile. [`programs/p1-1-5.ts`](./programs/p1-1-5.ts), 1.1.5 Conduct organization restructuring opportunities, keeps each way to restructure the business as one corporate transaction. A model drafts it, writes what diligence found and says whether it fits; a person puts one in force or cancels it. The run asks about one deal to pursue and never two at once, because one answer settles every deal a person task asks about. A deal in force raises a request to Finance for the ownership record. [`programs/p1-1-5-test.ts`](./programs/p1-1-5-test.ts) runs it on an in-memory business.

The function's hand-written code steps, each a body that settles a step by rule or a test that says whether a step is needed, are in [`engine/element-code/strategy.ts`](../../engine/element-code/strategy.ts), and [`engine/element-code/strategy-test.ts`](../../engine/element-code/strategy-test.ts) tests them.
A program attaches each one to its element ([the element code README](../../engine/element-code/README.md)).

| Path | Holds |
|---|---|
| [function.json](./function.json) | The manifest: purpose, intake, measures, capability clusters |
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `corporate-transaction` (`strategy/corporate-transactions/[id]`), `research-synthesis` (`validation/research-syntheses/[id]`). `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [lean-canvas.json](./lean-canvas.json) | The Lean Canvas (Maurya 2012), the venture's shared kernel (EE-155): nine boxes, each a reference to a record attribute its owning function writes. Strategy owns the canvas and none of the boxes it does not own; `packages/naive/src/engine/lean-canvas.ts` resolves it |
| [anatomy/](./anatomy/1.0.json) | One element-anatomy record per hierarchy id (EE-302): category 1.0 and process groups 1.1, 1.2, 1.3 and 1.4. Each holds purpose, outcome, practices, the service offered, external links, and the control facts no other record holds, drafted by an agent with provenance. `packages/naive/src/engine/element-anatomy.ts` reads the six cells. The other functions are not built |
| [venture-anatomy.json](./venture-anatomy.json) | The Venture Anatomy Matrix (EE-157), the venture's architecture description after ISO/IEC/IEEE 42010: eleven sub-matrices, each naming its record types, owning function, the Regulation S-K items it covers, the phase it is expected from and how it nests, plus the lean-canvas, business-model-canvas and s1-outline viewpoints. Strategy owns the matrix; `packages/naive/src/engine/venture-anatomy.ts` resolves it |
| [experiments.json](./experiments.json) | The experiment catalog: the ways a venture tests a business idea. The structure and 44 of the entries are Bland and Osterwalder's *Testing Business Ideas* Experiment Library, with every title, type, score and theme read off its published poster; the 45th, Demo Pitch, a demonstration to a prospect that ends in an explicit ask for a commitment, comes from *The Real Startup Book*, which is also named as a second source on the experiments it shares. Each one carries its type and phase, the themes it tests, cost, setup time, run time and evidence strength from 1 to 5, whether it is public, the site page kind it needs, the record types a run writes, where each book holds it, and a pre-registration template in the shape of EE-220 whose every threshold is an `example_threshold`. Names, links, scores and Naive's own words only: no text from either book. `packages/naive/src/checks/check-experiments.ts` checks it |
| [strategy-brief.json](./strategy-brief.json) | A record |

## Its APQC elements as code

[`pcf/`](./pcf/index.ts) holds this function's elements of levels 1 to 5 as Elements of the metamodel (EE-337): one module per process group and one per process with its activities and tasks, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).
Process group 1.1 is written in the agreed shape (EE-483): the outputs, inputs, controls, mechanism and trigger of its five processes come from [the Strategy view's contracts](../../../../../docs/master/C2-1-strategy-apqc-1-0/processes.md), all suggestions until a person confirms them, and an activity's outputs and inputs from the view and its written program.
All 35 of its elements have an object, and so a name and a definition of ours, each a proposal until a person reads it.
[`check-programs-1-1-test.ts`](../../checks/check-programs-1-1-test.ts) lists every slot still open and holds each written program to its element both ways.
