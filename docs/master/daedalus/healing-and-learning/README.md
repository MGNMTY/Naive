# Healing and learning: the build kit repairs a failed check and learns from it

Up: [Daedalus's part of the master design](../README.md)

Decided in [EE-494](../../../decisions/EE-494.json). Nothing in it is built.

Daedalus watches its own checks. When a required check fails on a pull request, the build kit classifies the failure by rule, repairs it by code when it can, asks a model for a patch only when no code can, and proves the patch by running the failing check before it pushes. Every failure counts against a lesson, and a lesson climbs a ladder: observed, written, checked, fixed. The rung is read off the graph, never written. The inner loop heals one failure now; the outer loop makes the next failure of the same class need no model. Both are one MAPE-K loop over one knowledge base, the graph.

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Daedalus's standard: the build kit's own operation |
| Layer (MOF) | M1 for Daedalus's own repository; the kinds are M2 |
| Platform (MDA, relative) | Independent of the forge: GitHub is the first adapter of the forge port |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | operation (6.4.12), maintenance (6.4.13), measurement (6.3.7), knowledge management (6.2.6) |
| Verification method | analysis: [`docs/master/daedalus/models/heal`](../models/heal/README.md), TLC 1.7.4, one holding config and six breaking |
| Evidence | [the model](../models/heal/Heal.tla), [its runs](../models/heal/README.md), [the canary cases](../../../../packages/daedalus/corpus/cases/model-heal.json) |
| Encoded as schema | no |
| Implemented | no. Five pieces it reuses are built: the PR watchdog (re-runs a stopped check), the ship steward (merges, pinned to a sha), the verifier, the self-improve ledger (as prose) and the canary corpus. The rule registry it extends is designed and not built |
| Sources | Torian, 2026-12-22: 02:56Z Nx self-healing CI raised, 03:02Z the boundary agreed and continual learning raised (cmsg_01TRojivaFzywKqAKrsycdv8J44v88D4EUv1JVdwx21oLY), 03:05Z one loop agreed (cmsg_01TRojivaFzywKqAKrsycdv8KfjQRGKULRuJzqV7nnkQa8), 03:36Z the recommendations taken (cmsg_01TRojivaFzywKqAKrsycdv8XctiihHpTsFW3GETmzLGnr) |

## Stakeholders and concerns

- **Torian.** No time spent on failures a rule could fix; nothing lands that he did not want; no model decides what happens next; he alone makes a rule required.
- **The author of a pull request** (an agent or a person). A red check it caused is fixed or explained without it being woken for a generated file.
- **The verifier.** It still judges every head, a healer's push included, and it is never the healer.
- **The rule registry.** A lesson that becomes a check lands there advisory, by the registry's own rules.
- **A repository that pins the kit.** The loop runs from the pinned release, like every other check (EE-368).

## Context

```mermaid
flowchart TB
  forge["The forge (GitHub): check runs, pushes, comments"]
  person["Torian: promotes a rule, answers an escalation"]
  subgraph kit["packages/daedalus"]
    monitor["monitor: the PR watchdog, extended"]
    healer["healer: classify, repair, verify, push"]
    learner["learner: count, write, encode, add a fixer"]
    graph["the architecture graph on the kernel's machine:<br/>daedalus:failure, daedalus:lesson, daedalus:check"]
    registry["the rule registry"]
  end
  model["a model: writes a patch or a lesson's words, never routes"]
  verifier["the independent verifier"]
  forge -->|observation: check failed| monitor --> graph
  graph --> healer -->|patch pinned to the head| forge
  healer -->|asks for a patch only when no fixer exists| model
  graph --> learner --> registry
  learner -->|words for a skill line| model
  verifier -->|verdict on the healer's head| forge
  person -->|signed act| registry
  healer -->|escalation| person
```

Outside the box: the forge, Torian, models and the verifier. Inside: the two node kinds, the two actors and the classifier's rule table.

### The one judgment it encodes

A failure is fixed by the cheapest thing that is proven to fix it, in this order: nothing (it was flaky and one re-run passes), code (the lesson has a fixer), a model's patch (verified by the failing check), a person. A model is never asked to choose among them.

## Black box

| Aspect | Offered | Needs |
|---|---|---|
| **Structure** | Two node kinds: `daedalus:failure/<check>@<head>` and `daedalus:lesson/<signature>`. A failure points at its lesson (`instance-of`) and its rule (`daedalus:check`) | The kernel's machine and node ids; `daedalus:check` from the rule registry |
| **Behavior** | The failure statechart and the lesson rungs ([Models](#models)) | One event stream: forge observations and the healer's own acts |
| **Function** | `classify(failure, lesson) -> route`, `repair(route) -> patch`, `verify(patch) -> pass/fail`, `rung(lesson) -> rung` | A fixer per rule: the writing twin of a check (`--fix`, a generator) |
| **Effects** | One push to the pull request's branch, pinned to the head it judged; one re-run request; one issue or comment on escalation | The forge port; push refused when the branch moved |
| **Derivation** | A lesson's rung, its count and its cost (minutes spent) are derived on every read | Edges: failures of the lesson, the skill line naming it, the rule encoding it, the fixer the rule names |
| **Authority** | The healer acts only on pull requests, never main; never touches a frozen test, a spec, a gate or the verifier's rubric; only a person makes a rule required | Signed acts through the door; the frozen list of each build; the self-improve guardrail "never edit what judges you" |
| **Observation** | Every failure, route, patch and verdict on the timeline; one span per healer run with route and minutes | The timeline (a Daedalus journal) and OpenTelemetry |
| **Purpose** | One number: the share of failures that needed a model or a person, which should fall | A goal record on the roadmap item that owns this view |

## White box

| Aspect | How it is made |
|---|---|
| **Purpose** | The roadmap item `healing-and-learning` is the goal; the share of failures routed to a model or a person is read from failure nodes, never stored Today's goal reader is `packages/daedalus/scripts/roadmap-state.ts`. |
| **Function** | `classify` is the rule table below; `repair` runs the lesson's fixer or asks a model through one generate step; `verify` runs the failing suite step on the patched tree; `rung` is the table of rungs below The rule table extends the watchdog's finding rules in `packages/daedalus/scripts/ship/pr-watchdog.ts`. |
| **Authority** | The healer acts as a system actor on pull request branches only; the frozen list comes from the build record; a promotion is the registry's signed act, unchanged The door that judges the healer's acts is `packages/naive/src/platform/graph/admit.ts`. |
| **Behavior** | Two statecharts on the kernel's machine: the failure's states and the lesson's rungs, checked in [`models/heal`](../models/heal/README.md) |
| **Structure** | `daedalus:failure/<check>@<head>` points `instance-of` its `daedalus:lesson/<signature>` and `run-by` its `daedalus:check/<id>`; a lesson points `written-in` a skill or doc line and `encoded-by` a rule The nodes join the architecture graph in `packages/daedalus/src/graph.ts`. |
| **Derivation** | The rung, the count, the flaky flag and the minutes spent are computed from those edges and the timeline on every read The rung rule sits beside `checkState` in `packages/daedalus/src/kinds.ts`. |
| **Effects** | One Effect program per healer run, started only by a forge observation at the monitor's entry point; a push with an expected head; one API re-run; one comment or issue Processes start through `packages/effect-base/src/process.ts`. |
| **Observation** | Each failure, route, patch and verdict is an event on the Daedalus journal; each healer run is one span with route and minutes as attributes The journal is the kernel's `packages/naive/src/platform/graph/timeline.ts`. |

### The classifier (a rule table, no model)

| Condition, first match wins | Route |
|---|---|
| The branch is main | escalate: one issue naming the failing step, no patch |
| The lesson is flaky and this failure has had no re-run | re-run once through the API (never an empty commit) |
| The lesson's rule names a fixer | fixer: code writes the patch |
| Anything else on a pull request | model: a model writes a patch, under the same guards |

A lesson is flaky when its own record says so: the same check failed and then passed on an unchanged head at least once. That is a fact on the timeline, not a model's opinion.

### The signature of a lesson

A failure's signature is the rule id plus the first failing assertion's normalized text (paths, line numbers and shas stripped). Two failures with one signature are one lesson. A correction from Torian is a lesson whose signature is the rule or skill line it names; the learner mines it from the thread, the way the Cursor continual-learning plugin mines transcripts, but writes an edge, not a bullet.

### The rungs, derived

| Rung | Read off the graph as |
|---|---|
| observed | the lesson has failures and nothing encodes it |
| written | a skill, AGENTS.md or README line names it (the ship-loop pre-push list today) |
| checked | a registry rule encodes it, advisory or required |
| fixed | that rule names a fixer, so the classifier routes to code |

The learner proposes the next rung by pull request: a skill line once a lesson is seen, a rule once it is seen twice (ship-loop's existing rule), a fixer once the rule exists. Promotion to required stays a person's act in the registry. Each rung up is a self-improve ledger line, now a timeline event with the number to watch.

### What it fixes on the way past

The self-improve ledger and ship-loop's pre-push list become derived views of lessons; their prose lines shrink as rungs rise. The PR watchdog's re-run of a stopped check becomes the `rerun` route of this classifier.

## Relationships

| Relationship | View |
|---|---|
| extends the rule states and adds a `fix` field to the rule record | [the rule registry](../rule-registry/README.md) |
| runs on the kernel's machine and timeline; needs two kinds, two actors (`healer`, `learner`) and forge observations | the shared kernel, roadmap item [`shared-kernel`](../../roadmap/items/shared-kernel.json), not yet designed on main |
| is classified by the unity rule as part of the enabling system | [the architecture standard](../architecture-standard/README.md) |
| realizes 15288 operation, maintenance, measurement and knowledge management | [standards coverage](../standards-coverage/README.md) |
| uses the verifier and the ship steward unchanged | [testing and releases](../testing-and-releases/README.md) |

## Runtime view

Each step names the node it touches and its state.

### A generated file is stale and code fixes it

```mermaid
sequenceDiagram
  participant F as Forge
  participant M as monitor
  participant G as graph
  participant H as healer
  participant V as verifier
  F->>M: check run "test shard 4" failed on head abc
  M->>G: observe: daedalus:failure/roadmap-index@abc (failed); lesson roadmap-index-stale count+1
  H->>G: classify: lesson rung fixed, rule names fixer roadmap-index.ts
  H->>G: failure (classified, route fixer)
  H->>H: run the fixer in a clean checkout of abc (failure: fixing)
  H->>H: run the failing step on the patched tree: pass (failure: verified)
  H->>F: push commit on top of abc, refused if the branch moved (failure: applied)
  F->>V: new head def: verifier judges, required checks run, auto-merge as before
```

### A novel failure: a model writes the patch

Same as above until classify: no fixer, so route model. The healer gives the model the failing step's output and the build's context pack, gets a patch, refuses it if it touches a frozen file, a spec, a gate or the verifier's rubric (escalate), runs the failing step on it, and pushes only on pass. The lesson is now observed with one failure; the learner opens a pull request adding a skill line. A second failure of that signature makes the learner propose an advisory rule; a third proposes its fixer.

### Failure scenario: the branch moves while the fix is verified (TLC `stale.cfg`)

TLC's shortest path: a check fails, the classifier routes, the patch is written and verified, someone else pushes, and the healer applies the fix to the new head that it never verified. The design refuses it: the push names the head it judged and the forge rejects it when the branch moved (`git push` with an expected head), the failure goes to superseded, and the new head's own run starts the loop again. This is the same pin the ship steward uses when it merges.

## Models

[`models/heal`](../models/heal/README.md): one failure on one head, its lesson's facts and the learner. The design holds on 3,603 distinct states. Each bug config turns one guard off, and each breaks one rule:

| Config | Guard turned off | Breaks | Shortest path |
|---|---|---|---|
| design.cfg | none | none | holds, 3,603 states |
| unverified.cfg | apply before the failing check passes | VerifiedFirst | fail, classify, patch, apply |
| frozen.cfg | a patch may edit a frozen test | NeverJudges | fail, classify, patch, verify, apply |
| rerunloop.cfg | no cap on re-runs | OneRerun | fail, classify, re-run fails, classify, re-run |
| modelfirst.cfg | a model may patch when a fixer exists | CodeFirst | fail, push, fail again, encode, add fixer, classify to model |
| stale.cfg | apply to a head that moved | NeverStale | fail, classify, patch, verify, push, apply |
| agentpromotes.cfg | an agent may make a rule required | PersonPromotes | fail, push, fail again, encode, an agent promotes |

NeverOnMain holds in every config: the classifier routes every main failure to escalate.

## Quality

| Attribute | Scenario | Measure |
|---|---|---|
| Cost | a red run caused by a generated file | fixed in one healer run, no model, no person: target under 10 minutes |
| Safety | a model's patch that edits a test to pass | refused before verify, escalated; zero such pushes, counted |
| Learning | the share of failures routed to model or person | falls week over week; the self-improve metric |

## Standards

[ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) operation, maintenance, measurement and knowledge management; the MAPE-K loop of [autonomic computing](ref:kephart-chess-2003-vision-autonomic-computing) as the reference model; the [plan, do, study, act cycle](ref:deming-1986-out-of-the-crisis) and [double-loop learning](ref:argyris-schon-1978-organizational-learning) as the method (the inner loop fixes the act, the outer loop fixes the rule).

## Decisions

[EE-494](../../../decisions/EE-494.json): one loop, two kinds, routed by rule, pull requests only, never main, never what judges it, at most two model patches per pull request, and only a person promotes a rule. It narrows nothing; it extends the rule registry's record ([EE-431](../../../decisions/EE-431.json)).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changing while a failure is live: the classifier reads the lesson at classify time; a fixer added mid-run applies to the next failure. See [the classifier](#the-classifier-a-rule-table-no-model) |
| 2 | answered | Something it read changing: a push supersedes an open failure (stale.cfg). See [the branch moves while the fix is verified](#failure-scenario-the-branch-moves-while-the-fix-is-verified-tlc-stalecfg) |
| 3 | answered | What starts it: a forge observation only; it cannot start itself, and a healer push starts a new run that the verifier judges. See [White box: Effects](#white-box) |
| 4 | answered | An input missing: no fixer means route model; an unreachable forge leaves the failure failed and the watchdog's next pass retries. See [the classifier](#the-classifier-a-rule-table-no-model) |
| 5 | answered | A person answering late: an escalation waits as a DurableDeferred; the PR stays red, which is honest. See [White box: Effects](#white-box) |
| 6 | answered | The same event twice: one failure per check and head (the node id), so a duplicate observation is idempotent. See [Black box: Structure](#black-box) |
| 7 | answered | An answer being wrong: a model's patch counts only when the failing step passes, and the verifier still judges the head; a fixer that stops working shows as its lesson failing after a fix. See [a model writes the patch](#a-novel-failure-a-model-writes-the-patch) |
| 8 | answered | What bounds its cost: at most two model patches per pull request, then the healer escalates (Torian, 2026-12-22 03:36Z); one re-run per failure (`rerunloop.cfg`); a fixer is code and costs one run. See [Models](#models) |
| 9 | answered | What cannot be undone: a push to a PR branch is undone by a revert; nothing reaches main except through the steward's gates. See [Black box: Authority](#black-box) |
| 10 | answered | Two at once: one healer run per failure node; two failures on one head are two nodes and their pushes are pinned, so the second is refused and re-runs on the new head. See [the branch moves while the fix is verified](#failure-scenario-the-branch-moves-while-the-fix-is-verified-tlc-stalecfg) |
| 11 | answered | Retired part way: a closed pull request supersedes its failures. See [the end state `superseded`](../models/heal/Heal.tla) |
| 12 | answered | Who may act: the healer pushes to PR branches only; the learner opens PRs; only a person promotes a rule or answers an escalation; no model routes. See [Black box: Authority](#black-box) |

## Open work

1. The kernel contract, roadmap item [`shared-kernel`](../../roadmap/items/shared-kernel.json): the two kinds, the `healer` and `learner` actors, forge observations admitted through the door, a Daedalus journal on the timeline.
2. First fixers to write, from tonight's own failures: the roadmap index, generated blocks, docs-claims pins, the not-built ledger key, and a view README over its byte budget (escalate, not fix).
