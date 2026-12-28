# B15 Programs: grammar, activities, engine data, work instructions and agent packs

Up: [B15 Programs](README.md)

This companion holds the full detail for Parts 1 to 7 and Parts 9 to 12 of the Programs view so that [README.md](README.md) stays within its 32 KB context budget. All tracked `Not built` lines remain in [README.md](README.md).

## 1. Two shapes (pstack architect)

| | A. Program as data | B. Generated program per process (chosen) |
|---|---|---|
| What is written | a JSON tree of activities, tasks and steps that one fixed interpreter runs | one TypeScript module per process: `Workflow.make` whose body the generator writes from the element tree |
| Types | the interpreter checks at run time | the compiler checks: `importRecord` keys come from the inputs slot, and a step constructor exists only for an allowed pair of operation and engine |
| What decides the order | the interpreter | the inputs each activity is waiting for, the same in both shapes |
| Against standing decisions | breaks "workflows are Effect programs, not JSON" (12-07) | fits it, and it fits D1 (process = `Workflow.make`) |

Shape B is chosen. Inside it, only prompt text and rule tables are data. Everything that decides is code.

### 1.1 What the process states, and what its elements do (EE-545)

The process is the door. It states what comes in and what goes out, and nothing inside it can add to either. Inside, each element runs its own logic as soon as its inputs let it. The run of the process keeps the version, the budget and the log, and holds no logic of any element.

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| PE-1 | If a task reads a record type, then the process states it as an input or another task of the process makes it. | code predicate | `none: not built` |
| PE-2 | If a process states an input, then a task inside it reads it. | code predicate | `none: not built` |
| PE-3 | If two elements can begin, then both are under way at the same time. | code predicate | `none: not built` |
| PE-4 | If one output of an element is recorded, then what reads it can begin before the element's other outputs are there. | model invariant, [per-output hand-off](../B10-wiring-hand-off-and-resource-lifetime/README.md#81-per-output-hand-off-wiring) | `none: not built` |
| PE-5 | If an element fails, then only what needs its outputs stops. | code predicate | `none: not built` |
| PE-6 | If an element has inputs and an output, then its logic is one Effect kept with the element, and the run only starts it. | code predicate | `none: not built` |

Each is tested by running Strategy's first process. There is one engine: these rules are added to the runner that is there.

## 2. The four levels of 1.1.1

**Process 1.1.1 "Assess the external environment"** (authored ICOM)

- Trigger: a request.
- Inputs: venture, `strategy/problem`, `strategy/icp`, `validation/interviews`.
- Outputs: `purpose/competitor` (to state reviewed) and `industries` (to state assessed).
- Mechanism: the Strategy worker. A person only where a value is asked.

**Activities** (each one a definition, an entry guard and an exit check. None performs):

| Activity | Entry guard (code) | Exit check (code, over node states) | Tasks (performer) |
|---|---|---|---|
| 1.1.1.1 Identify competitors | problem and icp exist | at least one competitor; each has domain, offering, who it is for, and a source with a date | N1 draft competitor records (worker); N2 check every claim cites a source (worker judge) |
| 1.1.1.2 Analyze and evaluate competition | 1.1.1.1 met | each competitor has does and does_not, plus a verdict from N2; the industry rivalry cell is filled | N1 fill does and does_not (worker); N2 compute rivalry from the count of competitors chasing the same customer (code) |
| 1.1.1.3 Identify alternatives | interviews exist | each alternative is a competitor of kind alternative; each one no interview names is marked a guess | N1 draft alternatives (worker); N2 mark the guesses (code: no interview id means guess) |
| 1.1.1.4 Economic trends | problem and icp exist | the industry cells buyer_power, capital_intensity and time_to_revenue_days are each known or estimated, with a source and a date | N1 draft the cells (worker); N2 check that each cell has a source and a date (code) |
| 1.1.1.5 Political and regulatory factors | icp exists | the regulation cell is one of none, light, licensed or heavy, with a source; every obligation found is a request to Risk and compliance | N1 draft (worker); N2 raise each obligation as a request (code, through the door, B8) |
| 1.1.1.6 to 1.1.1.10 | the same pattern | one exit check each | one task each, drafted the same way |

**Steps**, from the fixed grammar (section 3). For example, 1.1.1.1 N1 "draft competitor records" expands to:

| Step | Operation and engine | Node: state before to after |
|---|---|---|
| s1 | read inputs (code) | `strategy/problem`: unchanged |
| s2 | generate draft (worker, `prompt.identifyCompetitors`) | none; the draft is held in the run |
| s3 | validate against the competitor schema (code) | none; a failure retries s2 with the error |
| s4 | write each record (code, through the door) | `purpose/competitor/<id>`: absent to drafted |

## 3. The step grammar (one pattern per task kind)

| Task kind | Steps, in order |
|---|---|
| worker generate | read inputs, then generate, then validate (code), then write as drafted |
| worker judge | read the record, then judge (one question, a closed set of answers), then write the verdict record |
| worker label | read the records, then judge (one typed request per record, each question answered with a confidence), then compute (pure: which answers are sure), then write the sure fields |
| code | read, then compute or compile (pure), then write |
| person | read the draft, then ask the person (`DurableDeferred`, a signed act through the door), then write as confirmed |
| send | compile, then hold until approved, then send (Effect `Activity`, memoized) |

Every write goes through the door. Every step names its node and that node's state before and after. A disallowed pair, such as a worker decide, has no constructor, so it does not compile.

## 4. The code shape (sketch: types and signatures only, bodies not written)

```ts
// functions/strategy/…/1.1.1-assess-the-external-environment/program.ts  (generated; prompts and rules filled by PR)
export const program = process(e1_1_1, {
  activities: {
    "1.1.1.1": activity({
      entry: has("strategy/problem", "strategy/icp"),
      exit: every("purpose/competitor", (c) => c.domain && c.offering && c.sources.length > 0),
      tasks: {
        "1.1.1.1.N1": task.worker.generate({ writes: "purpose/competitor", prompt: prompts.identifyCompetitors }),
        "1.1.1.1.N2": task.worker.judge({ reads: "purpose/competitor", question: prompts.claimsCited, answers: ["cited", "uncited"] }),
      },
    }),
    "1.1.1.2": activity({ entry: met("1.1.1.1"), exit: /* ... */, tasks: { /* ... */ } }),
  },
})

// metamodel side (one constructor per allowed operation and engine pair)
declare const process: <E extends ProcessElement>(e: E, def: ProcessDef<E>) => Workflow.Workflow<...>
declare const activity: (a: { entry: Guard; exit: Check; tasks: Record<TaskId, Task> }) => Activity
declare const task: {
  worker: { generate: (t: GenerateTask) => Task; judge: (t: JudgeTask) => Task }
  code: (t: CodeTask) => Task
  person: (t: PersonTask) => Task
  send: (t: SendTask) => Task
}
```

Checks that run on every program:

- B2: the program's reads and writes equal its element's slots.
- Every activity has at least one task, and every task at least one step.
- The exit check is a pure function.
- Every judge answer set is closed.
- Every person step sits only where a value, a decision or a commitment is written.

## 5. The activity as a node kind (derived, like the route)

```mermaid
stateDiagram-v2
  [*] --> waiting
  waiting --> open: entry guard holds (inputs exist)
  open --> met: tasks wrote, exit check passes
  open --> unmet: tasks wrote, exit check fails
  unmet --> open: back to the tasks that write the failing outputs, with the reason (tries left)
  unmet --> ended: a person ends the run (tries used up, or at any time)
  met --> [*]
```

The state is worked out from the task records on every read and never stored.

**TLC** (`models/activity/Activity.tla`: two activities, where A2 reads what A1 writes; MaxTries 3):

| Config | Result |
|---|---|
| design | no error, 131 distinct states |
| noguard (no entry guard) | `NeverOpenWithoutInputs` breaks: A2 opens before A1 is met |
| noreturn (unmet does not go back) | `UnmetCanRetry` breaks: A1 opens, its task writes a bad draft, the check fails, and the run can only be ended by a person |

## 6. Runtime view: the founder asks for an external assessment

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
    participant M as Model
  end
  box Hosted (the Naive platform)
    participant D as Door
    participant P as Program 1.1.1
    participant S as Store and timeline
  end
  F->>D: request 1.1.1 (signed)
  D->>P: start run
  Note over P: activity 1.1.1.1: waiting to open (problem and icp exist)
  P->>M: s2 generate competitors (prompt)
  M-->>P: draft
  P->>P: s3 validate (code)
  P->>D: s4 write
  D->>S: purpose/competitor/a: absent to drafted
  P->>M: N2 judge: is every claim cited?
  M-->>P: uncited (one claim)
  Note over P: exit check fails, so 1.1.1.1 is unmet
  P->>M: back to N1 with the reason (try 2)
  M-->>P: draft with the source
  P->>D: write
  D->>S: purpose/competitor/a: drafted (new version)
  Note over P: exit check passes, so 1.1.1.1 is met and 1.1.1.2 opens
  alt tries used up
    P->>F: ask: end the run or give a source
    F->>D: end (signed)
  end
  Note over S: done when every activity is met: competitor reviewed, industry assessed
```

Where each part runs:

- **On the Naive platform:** the program, the door and the store.
- **Outside:** the model and the founder.
- **Credentials:** the model call uses the business's model connection.
- **Failure:** the `noreturn` bug path is the alt branch. With no return, the run would wait forever on a retriable failure.

## 7. Connections: where they are defined and where they run

Each level narrows what the level above allows. Only a step touches the outside.

| Level | What it holds about connections |
|---|---|
| 0 venture | The **connections** themselves: the `connection` node kind (declared, connected, failing, revoked), one per outside system, set up by a person through Nango's hosted sign-in. The box keeps provider, scopes and status. Tokens stay in the Naive platform's vault. Arrows to the outside exist only at level 0 (B2: `{ outside }` endpoints are level 0 only). |
| 1 function | Which outside places the function may reach, as part of its authored contract (for example, Strategy may read public web sources and the interview store). |
| 3 process | The **connection requirement**: what it reads, writes or has computed outside, by record type and operation, never by vendor. Checked against level 1. |
| 4 activity | **Defines** the slice its tasks may use, and its entry guard checks that a matching connection is connected. |
| 5 task | Holds no connection. It names the kind of tool its steps call, never a vendor (EE-544). |
| 6 step | **Executes**. Two step kinds touch the outside: `fetch` (read through the connection port, stored by hash, origin graded "original") and `send` (write out, memoized as an Effect `Activity`, held until approved where the rule says so). |

Rules:

1. **A model never calls a connector.** A `fetch` step brings the bytes, and the worker step receives them as input. This keeps "code decides" and makes every fact's origin original.
2. **The vendor is chosen by a person, at level 0.** A resolver in code matches a requirement to a connected connection at run time. With none, the task does not begin, the tasks that need no tool go on, and the founder is asked where they work, with one of five exact reasons. It never fails silently ([what a run lacks](../B8-inputs-import-fail-request/what-a-run-lacks.md), EE-544). Web search is the one tool that works before anybody chooses: Naive searches on its own Exa until the founder names another service ([searching the web](searching-the-web.md), EE-547).
3. **The credential never enters the box or the model.** The step gets a scoped handle from the port for one call.


## 9. The engine reads the programs as data (due, loop, prerequisites, skipped, phase proof, briefs)

Status: built, 2026-12-15 (#615, #618, #623, then row D2 deleted the 814 old workflow files). These readers read the programs, so nothing went empty when the files went (Torian's choice on the delete order). The old observed runner keeps its tests on frozen copies in `packages/naive/test/fixtures/workflows/`.

### 9.1 Shape (pstack architect)

Two shapes were weighed. In shape A, the generator writes the programs' facts as data, and each reader keeps its rules and reads the data. In shape B, each reader is re-derived as a state of the `workflow-run` kind. A is chosen. It is the smallest change, and B can follow it reader by reader.

- `packages/naive/importers/generate-programs.ts` writes `functions/programs-facts.json` beside `programs-graph.json`, kept in step by `--check`. The engine reads it synchronously by path and never imports `functions/` at runtime (the #618 lesson). Each program has one entry: `key` (`<function>/<process>`, such as `strategy/1.1.1`), `function`, `process`, `title` (the element's APQC name), `triggers`, `requires` and `activities` (id, title, task ids).
- The work key moves from `<function>/<workflow file>` to `<function>/<process>`. Due, the loop, prerequisites, the run log, phase lists, time boxes and meetings all name a program by that key.
- `ProgramDef` gains `requires` (`meetings`: program keys a meeting must have walked; `records`: record refs that must be live). These are the prerequisites of EE-217, moved from the workflow file into the program module. Since EE-604 a program names them only for an order a law or a decision wants, with the reason in `because`. `ProgramTrigger`'s schedule gains `every: "once"` (the old intake, due until one run finishes) and `during` (`campaign` or `sprint`).
- A program may have several triggers. Due works each one out and reports the most pressing: due, then not due, then on request.
- The loop starts a due program by running `packages/naive/importers/run-program.ts` in its own process, as it ran `workflow-run.ts` before. The run records itself in the run log when its workflow finishes: done when every activity is met, incomplete when nothing failed and records it needs are missing, with the record types it waits for, and failed when a person ended it or it waits on work nobody has written. A run waiting on a person records nothing and stays open (D4 section 3).
- Skipped work compares a program's activities with the activities a run met. Phase proof reads phase lists of program keys. A function agent's brief lists its programs by key and title.
- The old run log lines name workflow keys and are hash-chained, so they are not rewritten. `programs-facts.json` holds `renamed`, which maps each old workflow key to its program key, and `readRuns` reads an old line under its new key. The 37 workflows that are not APQC processes go where the case-by-case list puts them (card 3): intakes become the first activity's tasks of the function's first process, reviews become schedule triggers, and events become record-state triggers.

### 9.2 Runtime view: a loop tick starts a due program

```mermaid
sequenceDiagram
  participant T as Loop tick
  participant D as due.ts
  participant F as programs-facts.json
  participant Q as prerequisites.ts
  participant C as run-program process
  participant E as Durable engine
  participant L as Run log
  T->>D: what is due now
  D->>F: triggers, requires, titles (read by path)
  D->>L: last done and failed per strategy/1.1.1 (old lines read under their new key)
  D->>Q: is strategy/1.1.1 blocked
  Q-->>D: met (a meeting walked strategy/1.1.1, records live)
  D-->>T: strategy/1.1.1 due (monthly), mode auto
  T->>C: run strategy 1.1.1 as strategy-agent
  C->>E: runProgram (the workflow-run node: running)
  alt waits on a person
    E-->>C: waiting, end-or-retry/1.1.1.1/1 (node: waiting on a person)
    C-->>T: exit 5, nothing recorded, the run stays open
  else finishes
    E-->>C: done or ended (node: finished or failed)
    C->>L: record strategy/1.1.1 done or failed, with the activities met
  else finds records missing
    E-->>C: waiting, and the record types the closed guards read (node: incomplete)
    C->>L: record strategy/1.1.1 incomplete, with what it waits for
    C-->>T: exit 4, nothing failed and nobody is asked
    Note over D,L: a write to one of them after the run began makes it due again
  end
```

- **Failure path:** a run whose exit check keeps failing ends at a person's wait (the DurableRun onewait path, D4 section 3). A tick that finds the run open joins it. It never starts a second one, because the run is keyed by process and subject and a process holds its claim.
- **Failure path, the program stops part way** (the bug path of `LoopTrustsExit.cfg`): the program's process ends with an error, such as a record that is not JSON, before the run records itself. When the start returns, the tick looks in the run log for a line the run wrote. With no line there, and no person the run waits on, the tick records strategy/1.1.1 failed (loop-occurrence: started to failed), so the next tick asks a person. Trusting the exit alone would leave no trace, and every tick would start the program again.
- **Failure path, the program is killed** (the bug path of `LoopRetriesKilled.cfg`): a signal ends the program's process, so it has no exit code, and the tick cannot tell how far it got. It does not start the program again. The run log decides: the run's own line is its outcome, an open run that waits on a person is under way, and with neither the tick records it failed and the next tick asks a person.
- **Failure path, records missing** (the bug path of `mr-end.cfg`): a run reads and finds a record missing, a person writes that record while the run is still ending, and the run writes its line after that. Counting only writes after the line would lose the record for good. So a write counts from when the run began, and only the run's own writes do not.
- **Failure path, what the line said before** (the bug path of `mr-failed.cfg`): the run finds its record missing and is recorded as failed, so the loop asks a person to start again what never failed.
- **Failure path, nothing starts it again** (the bug path of `mr-deaf.cfg`): the line says incomplete, a person writes the record, and the program still waits for its next clock slot, or for ever when it has none.
- **Failure path, two programs that wait on each other** (the bug path of `mr-echo.cfg`): each run writes something the other one waits for, and neither finds what it needs. After three such runs in a row with no write by hand between them, due says a person is asked, and the loop asks in every mode but manual.
- **End state:** due shows the program as done for its period, as failed with why, or as waiting with the record types it waits for.

Model [`MissingRecords.tla`](models/missing-records/MissingRecords.tla), two programs that each wait on a record and a person who writes twice.

| Config | What it allows | Result |
|---|---|---|
| `mr-design.cfg` | incomplete, started again by a write after the run began, a person asked after a bound | holds, 19,603 distinct states |
| `mr-failed.cfg` | the line says failed, as it did before | `NothingFailed` breaks |
| `mr-deaf.cfg` | nothing starts it again | `Noticed` breaks |
| `mr-end.cfg` | only writes after the run's line count | `Noticed` breaks |
| `mr-echo.cfg` | no bound on runs that programs start | `Bounded` breaks |

## 10. Loops that were skills (EE-346)

Two loops were written as skills an agent follows. Each becomes a program, and its skill shrinks to the prompt text of its generate and judge steps, kept beside those steps.

1. **The lead's review.** A lead plan is a node kind, `lead-plan` (draft, active, review due), and its cadence is a schedule trigger slot. The program reads each bound measure against its target in code, asks a judge step to name the gap, has a generate step draft one handoff per function, and holds each for the role that verifies it. A bet must name the measures it serves (schema), and a check refuses a measure bound by two lead plans.
2. **The researcher's loop.** A program on the `recipe` kind: it reads the plan, the log and the training feedback in code, asks a generate step for one change, writes it with its base, and stops on the plan's budget, the program's stop rule or a person. The research methods are worked in their fixed order by the program, not by the prompt.
3. **Routing cases.** Each prompt's evaluation set (section 8.4, gap 6) includes routing cases: the inputs for which this step, and no other, should be the one that runs.


## 11. Work instructions (EE-413)

A work instruction is the documented "how" of one step: documented information in the sense of [ISO 9001](ref:iso-9001) clause 7.5, drawn as the control arrow on the step in [IDEF0](ref:idef0). It belongs to the Function aspect, as a control of the step's contract, beside the authored controls of the element above it. It is not a mechanism (who performs) and not authority (who may act): it never grants reach, and it never decides what happens next.

Four sorts exist, all one kind:

1. The prompt or question of a generate or judge step (today's prompts, kept beside their step).
2. The ask of a person step: what the person is shown and asked to sign.
3. A rule table a code step reads.
4. A builder work instruction: how an actor working on Naive itself must work, such as "claim only complete specs".

"Skill" is only the name of one software binding: a work instruction compiled into an Agent Skill file for a harness (part 12).

### 11.1 Rules

1. **A configuration item.** Each work instruction has an id, a version (the hash of its text) and a status: drafted, in force, superseded or retired, retired by the one retire act ([8.7](#87-one-retire-act-for-everything-that-ends)). This is configuration management in the sense of [ISO 10007](ref:iso-10007).
3. **A run pins the version.** A run reads the version in force when it starts, and every step of that run reads the pinned text. Today this holds through the program version, which hashes every prompt ([8.1](#81-a-run-is-pinned-to-the-program-version-it-started-on)).
5. **Builder work instructions are enforced in structure.** Naive's own builders are actors holding builder roles in Naive's own box (EE-411), and their work instructions sit in AGENTS.md today. Three are checked by code, not only written:
   - Claim only complete specs: `claims.ts take` refuses a build whose spec misses part of a view's shape or a kind contract (gate 9).
   - Never design in a build: on an open build, the claim check fails a change after the skeleton to a kind contract, a model, a view or a decision (gate 10).
   - Shrink-only baselines: a new check that starts on a repository already breaking its rule ships a baseline of today's violations that may only shrink, registered with the check that decides it and the files a fix may touch; the preflight fails a baseline that grows or is not registered (EE-409). Work that only lowers a baseline is shrink work and needs no build record.

### 11.2 Model

[WorkInstruction.tla](models/work-instruction/README.md): one instruction, two versions, two runs. WorkInstruction-design holds (240 distinct states). WorkInstruction-nopin breaks `OneTextPerRun` in 6 steps: a run started on version 1 reads version 2 at its next step. WorkInstruction-agentapproves breaks `OnlyAPersonApproves` in 2 steps: a model drafts a version and puts it in force.

### 11.3 Runtime view: a person changes a work instruction while a run is mid-way

The founder rewrites the prompt of 1.1.1.1 N1 ("identify competitors") while a run of 1.1.1 waits on the founder at a person step of activity 1.1.1.2.

```mermaid
sequenceDiagram
  participant F as Founder
  participant D as Door
  participant WI as work instruction 1.1.1.1.N1
  participant R as workflow-run strategy/1.1.1
  participant E as Durable engine
  F->>D: approve version 2 of the prompt (signed act)
  D->>WI: version 1 in force to superseded; version 2 drafted to in force
  Note over R: waiting on a person, pinned to the program version that holds version 1
  F->>D: answer the person step
  D->>E: resume run (answer admitted)
  E->>R: waiting to running, replayed under the pinned version
  R->>R: the next step that sends the prompt reads version 1 (the trace names it)
  R-->>F: run done; the next run starts on version 2
```

- **Actors and where each step runs:** the founder outside; the door, the engine and the run on the Naive platform; the work instruction node in the box.
- **Reads and writes:** the approval writes the work instruction node (drafted to in force, and the old version in force to superseded); the run's trace records version 1.
- **Person decisions:** putting version 2 in force, and answering the step.
- **Failure path (the WorkInstruction-nopin bug path):** with no pin, the resumed run's next step reads version 2, so one run's outputs follow two instructions and its trace cannot say which. The pin, through the program version today, refuses that.
- **Second failure path (the WorkInstruction-agentapproves bug path):** a worker drafts version 2 and puts it in force itself, so a model decided what every later run does. Approval is an act only a person's key can sign at the door, so the worker's attempt is refused and version 2 stays drafted until the founder approves it.
- **End state:** the run is done under version 1; version 2 is in force for every run that starts after it.

## 12. Agent packs (EE-414)

An agent pack is what one harness needs to act for the roles its actors hold, compiled from the graph. Two shapes were weighed (pstack architect):

| | A. Hand-written per harness | B. Compiled per harness from the graph (chosen) |
|---|---|---|
| What is written | agents and skills in each harness's folder, by hand | nothing by hand: roles, work instructions and tools on the graph |
| Drift | each copy drifts from the design and from the others | none: a pack is derived, and its version is the hash of what it read |
| Reach | whatever the file says | the role's reach, read at compile time and checked again at the door |

Shape B maps the graph onto a harness in three lines:

- **Roles become agents.** One agent definition per role an actor of that harness holds (EE-411).
- **Work instructions become skills.** Each work instruction a role's steps use is written as an Agent Skill with the vendored [Skill.ts](../../../tools/repos/effect/packages/effect/src/ai/Skill.ts) (`make`, then `toFiles` for its SKILL.md).
- **Tools come from one Effect Toolkit served over MCP.** The tools are declared once as one Effect toolkit ([Toolkit.ts](../../../tools/repos/effect/packages/effect/src/ai/Toolkit.ts)) and served by the vendored [McpServer.ts](../../../tools/repos/effect/packages/effect/src/ai/McpServer.ts), which can also serve the skills.

Rules:

1. A pack holds no rule that is not on the graph. A hand edit to an installed pack is overwritten at the next compile.
2. A pack is a compiled output, never stored twice: its version is the hash of the roles, instructions and tools it read, and an installed pack whose version differs from a fresh compile is stale ([8.2](#82-an-output-records-the-input-versions-it-was-computed-from)).
3. A pack never widens reach. The tools it lists are the role's reach, and the door still checks every act (the authority view, part 5.2).
4. A skill in a pack is the text of a work instruction. A model that reads it still only drafts.
5. The hosted Naive platform is the runtime: it serves the toolkit, and a harness adapter stays thin.

## Folded out of the view

- The draft's open points were answered by Torian at 14:11Z: tasks are numbered parent.N1. The old 1.1.1 handoffs become requests through the door ([B8](../B8-inputs-import-fail-request/README.md)). Writes to `decisions/*` belong to the deciding element.
- "Recordless APQC tasks stay as holes" (13:56Z proposal) became "no holes in the end state" (14:00Z).
