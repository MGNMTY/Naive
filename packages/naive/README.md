# naive

Up: [packages](../README.md)

## What this is

The whole box: the node kinds of a business's graph, the lifecycles on them, the one write path into them and the surfaces that read them.

Naive, the venture development framework (EE-024, EE-118). Naive is to a venture what Next.js is to an app: the conventions, the record types, the router and the CLI, MCP server and local API over it, and the checks. A real venture is an instance of the template here and lives in its tenant's own store, outside this repository.

The code is in [`src/`](./src/README.md), in units that import in one direction. Inside it, `functions/` holds one module per function of a venture, `phases/` one per lifecycle phase, `roles/` the role library, and `interfaces/` the CLI, the MCP server, the local API, the harness adapters and the skills.

## The venture in a box

Naive is **a venture in a box**: one live model of a business, written as code, in which everything the business is and does is a stateful object on one graph, driven by one timeline. This part says what the box is, what is inside it, what stays outside it, and how much of that stands today. Every sentence about something the code does not do yet says `not built`.

### The box

A box is a digital twin of one organization that also serves as its system of record, kept by event sourcing (EE-383). On the hosted Naive platform each box is a tenant.
Drawn in IDEF0, the whole business is the A-0 IDEF0 box, the context diagram. A box on any IDEF0 diagram is always written "IDEF0 box", and the thing inside it is an element.

```mermaid
flowchart LR
  subgraph OUT[Outside]
    P[People: founders, investors, customers, staff]
    S[Outside systems: models, harnesses, banks, calendars, mail]
    PUB[Published artifacts]
  end
  subgraph V[Level 0: the business]
    R((The one door: the router))
    subgraph M[Zone 1: modules]
      F[13 functions, levels 1 to 6]
    end
    ST[(Zone 2: the store and the one timeline)]
  end
  P -- signed acts --> R
  S -- inputs through connections and ports --> R
  F <-- reads and writes --> R
  R --> ST
  ST -- a person's decision and the publication policy --> PUB
```

The box has three zones.

1. **Modules.** Every element below the business: functions, process groups, processes, activities, tasks and steps. They are code, in [`packages/naive/src/functions/`](./src/functions/README.md), and they reach records only through the router.
2. **The store.** Every record of the business and the one timeline every write lands on: [`packages/naive/src/router/`](./src/router/README.md), [`packages/naive/src/store/`](./src/store/README.md) and [`packages/naive/src/platform/`](./src/platform/README.md). Each record type has one owner.
3. **Outside.** People, the legal company, models, harnesses, banks, calendars, inboxes and the computers the code runs on. Whatever performs the work is outside; whatever is versioned is inside.

Inside the box there are four parts:

- **Knowledge**, the records, which say what is true ([`records/`](./src/records/README.md)).
- **Institution**, the rules, decision rights, permissions, gates and obligations, which say what may and must happen.
- **Procedure**, the workflows, node kinds and the router, which say what happens next ([`engine/kinds/`](./src/engine/kinds/README.md), [`platform/graph/`](./src/platform/graph/README.md)).
- **Mechanism contracts**, the roles, worker definitions and connections, which say which outside thing may act, how and within what limits ([`roles/`](./src/roles/README.md)).

The test for where a thing lives: if swapping it for another vendor changes nothing inside but a connection, it is a mechanism and lives outside.

### Levels 0 to 6

| Level | Name | Where it is today |
|---|---|---|
| 0 | The business | `venture.json`, the root record; its phase is a field a person moves |
| 1 | Function (APQC category) | 13, in `packages/naive/src/functions/departments.json` |
| 2 | Process group | 74, APQC PCF 8.0 in `packages/naive/src/functions/pcf.json` |
| 3 | Process | 363 |
| 4 | Activity | 1,352 |
| 5 | Task | 215 |
| 6 | Step | the steps of the 363 function workflows, each run by one engine: code, judge, generate or person |

APQC's names and definitions are carried word for word, and `node packages/naive/src/checks/check-pcf.ts` holds them.
The design's rules for the tree are these: an arrow joins only siblings or a child and its parent's boundary; a flow between two functions rises to the business and comes back down; a child inherits every control of its parent; and the owner of a record type is the lowest common ancestor of the elements that write it.
The element graph ([`engine/element-graph.ts`](./src/engine/element-graph.ts)) exists, but it derives `feeds` edges directly between elements of different functions, so the sibling rule does not hold in code yet.
Boundary arrows, a level 0 context diagram as data, the membership test for a new element and the computed owner of each record type are not built.
Step as level 6 is not yet a named level in the data: a step is a field of a workflow.

### People are outside

A person is never inside the box.
Inside, a person is a pointer (`people/people.json` and a party record, names only and no contact details), a channel to reach them (a connection) and a role they fill.
A person's input enters only as a signed act through the router, and becomes an event and then a record (signed identity, [`router/`](./src/router/README.md)).
Some moves are a person's alone: decide a decision, accept a target part, register a bet or a pre-registration, settle a goal, activate a worker or a key.
Agents do the rest under the gate, which refuses or holds as a draft a write that is not theirs.
Contact details live only in the founder's own tools, reached through a connection.
One relationship record type, for one party in one role, is built with its node kind ([`relationship.schema.json`](./src/records/relationship.schema.json)). Its stakeholder profiles are designed and not built, and each function still keeps its own relationship record beside it (account, customer, investor, supplier) pointing at one party.

### The graph machine and the one timeline

Every stateful thing in the business is a node of a **node kind**: a table of states, events and rows that one interpreter runs ([`platform/graph/machine.ts`](../statechart/src/machine.ts)).
`step` applies one event under three rules in order: the kind has the event, the state has a row whose guards hold, and the actor may fire it.
`replay` folds a node's logged events, so a node's state is read from its history.

Every write, run and ledger line takes its number from one counter, under one lock ([`platform/graph/timeline.ts`](./src/platform/graph/timeline.ts)).
Writes land in the business's hash-chained provenance log with their bytes in the blob store, so a record reads as it stood at any past time.
Business time comes from one clock, [`platform/clock.ts`](./src/platform/clock.ts), which `NAIVE_NOW` pins.

How much of that stands on main today:

- **123 node kinds are registered** in [`engine/kinds/index.ts`](./src/engine/kinds/index.ts): 28 written by hand (among them the build, the claim, the decision, the worker, the role, the gap, the target part, the document rung, the connection, the extension install, the permission, the phase, the workflow run and the reasoning loop) and 95 generated from the `transitions` blocks of the record schemas by `node packages/naive/importers/record-kinds.ts`.
- **107 of 189 stateful things are on the graph.** The other 82 are listed in [`checks/graph-coverage.json`](./src/checks/graph-coverage.json) with a reason, 52 of them not built, and the list may only shrink (`node packages/naive/src/checks/check-graph-coverage.ts`).
- Lean proves the machine for every table ([`packages/naive/lean/Naive/Graph/Machine.lean`](./lean/README.md)), and `node packages/daedalus/scripts/graph-lean.ts` writes each registered table and its cases for `lake build` to check.
- Propagation over edges and the checkpoint cache are built ([`propagate.ts`](../statechart/src/propagate.ts), [`checkpoints.ts`](./src/platform/graph/checkpoints.ts)). Nothing yet reads a business and emits its edges, so a read is handed them: not built.
- The element graph keeps its own statechart, [`engine/element-state.ts`](./src/engine/element-state.ts), beside the machine; moving it onto the machine is not built.
- Several append logs under `.naive/` do not take the shared counter yet, so "one timeline" is not yet true of every log.

### Install and run

Naive needs Node 22.19 or later (EE-158).

The first way in is the Claude Code plugin (EE-084). This repository is the plugin: `.claude-plugin/plugin.json` brings the `naive-create`, `naive-setup` and `research` skills and the MCP server.

```text
/plugin marketplace add tchjhnsn/naive-plugins
/plugin install naive@naive
```

From a clone, add it by path instead: `/plugin marketplace add /path/to/naive`, which uses `.claude-plugin/marketplace.json` here.

From the terminal:

```text
npx create-venture my-business
cd my-business
naive check
```

`create-venture` asks what you are building, who else is founding it and which functions each person owns, then writes the business folder and installs `naive-framework` ([`packages/create-venture/`](../../packages/create-venture/README.md)).
`naive help` lists every command, and the header of [`packages/naive/src/interfaces/cli/naive.ts`](./src/interfaces/cli/naive.ts) documents each one with its flags.

To work on Naive itself:

```text
npm install
node scripts/quick-check.ts
```

`npm install` runs `node packages/daedalus/scripts/build.ts`, which writes `dist/`, the compiled package (EE-159). `node scripts/quick-check.ts` runs only the checks a change touches, and `node test.ts` runs every one.

### A few commands, by what they serve

| Command | What it does |
|---|---|
| `naive position` | Where the business is: its phase, the subphases running inside it, and what each checkpoint unlocks |
| `naive need-now` | What the business needs now, the next unmet checkpoint's records first |
| `naive due` | Which workflows are due now, and why |
| `naive workflow run <function>/<workflow>` | Run a workflow step by step and record its proof |
| `naive runs verify <run>` | Check a run's proof against the provenance log |
| `naive effects` | Each element's state and capability level |
| `naive render` | A document's reading copy, every section citing the record it came from |
| `mentura decide <decision> --venture <id>` | A person answers an open decision |
| `naive mcp` | Serve the business to a harness over MCP |
| `naive api` | Serve the router over HTTP on 127.0.0.1 |

Every surface calls the same router, so a write through any of them meets the same schema, gate, reach and provenance.

### Harnesses are outside

A harness performs work, so it is a mechanism and sits outside the box, ours included.
Claude Code, Cursor and Codex reach the box through the MCP server; the CLI, the MCP server and the HTTP API are the router's doors.
Naive goes to market now as a plugin inside the harnesses people already use.
Our own harness is designed in three stages: the reasoning loop that runs workflow steps when no `NAIVE_AGENT_CMD` is set (built, [`engine/agents/loop.ts`](./src/engine/agents/loop.ts)); an object-first web app in this monorepo, released on Torian's judgment (not built); and a session-based harness for business work, released when the bet on cost per verified outcome is supported (not built).
Moving the hand-written model port and MCP server onto Effect's `effect/ai` modules is not built.

### What kind of thing it is

Naive is a venture development framework (EE-024): the conventions, record types, routes, checks and agents a founder uses to run a business, the way Next.js is the conventions a developer uses to build an app.
It is built for solo founders and small founding teams: one place for everything the business knows, so nothing is lost between tools and an agent reads the whole picture (EE-085).
It is not a software engineering framework (EE-038).
Mentura is hosted Naive (EE-162) and lives in its own repository; Naive never names a Mentura module, and `node packages/naive/src/checks/check-boundary.ts` fails on code that does.

## Where things are

| Path | Holds |
|---|---|
| [`frameworks/`](./frameworks/README.md) | The built-in frameworks for thinking: the telos and the ambition tiers over the canonical records. |
| [`importers/`](./importers/README.md) | The commands that bring outside reference data in and write what is derived from it (EE-354, EE-361). |
| [`lean/`](./lean/README.md) | The Lean proofs the term engine cites (EE-095). |
| [`library/`](./library/README.md) | The venture packages a venture can adopt (EE-070, EE-071). |
| [`src/`](./src/README.md) | The code, in units ordered by the dependency rules. |
| [`template/`](./template/README.md) | The files a new venture starts from: governance defaults, `src/<function>/` and `public/`. |
| [`test/`](./test/README.md) | Verification fixtures, benchmarks and evals the tests read. |
| [`upgrades/`](./upgrades/) | One upgrade guide per framework version, named by [`src/engine/upgrades.json`](./src/engine/upgrades.json) and printed by `naive upgrade --guide` (EE-076). |

## Run and test

- `node test.ts` at the repository root runs every test and check here.
- `node packages/daedalus/scripts/dependency-rules.ts` checks that the units in `src/` import in one direction.
- `node packages/naive/src/checks/check-types.ts` (`npm run typecheck`) type-checks every file with `tsc`.
- `node packages/daedalus/scripts/build.ts` (`npm run build`) writes `dist/`, the compiled copy an installed Naive runs (EE-159).
- `cd packages/naive/lean && lake build` builds the proofs. See [`lean/`](./lean/README.md).

## How it connects

- The CLI, the MCP server and the local API all call the router in [`src/router/`](./src/router/README.md), so every write meets the same schema, gate and provenance.
- An app installs this as `naive-framework` and imports it by subpath (`naive-framework/src/router/router.ts`), never by relative path.
