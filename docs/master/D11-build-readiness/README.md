# D11. Build readiness (the preflight)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository and GitHub Actions |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ model [`models/build/Build.tla`](../models/build/Build.tla), TLC (derived.cfg: no error, 156 states; cached.cfg: bug path below); claims: [`models/claim/Claim.tla`](../models/claim/Claim.tla) (design.cfg: no error, 108 states; noatomic.cfg and noguard.cfg: bug paths in the claims section) |
| Evidence | [`models/build/`](../models/build/Build.tla); tests `packages/naive/src/engine/kinds/build-test.ts`, `packages/daedalus/scripts/preflight-test.ts`, `packages/daedalus/scripts/preflight-frozen-test.ts`, `packages/daedalus/scripts/tla-test.ts`, `packages/daedalus/scripts/check-registries-test.ts`, `packages/naive/src/engine/kinds/claim-test.ts`, `packages/daedalus/scripts/claims-test.ts` |
| Encoded as schema | yes: the build record and the five-step entry as Effect Schema in `packages/daedalus/scripts/preflight.ts` |
| Implemented | partly: the `build` kind (`packages/naive/src/engine/kinds/build.ts`), the preflight (`packages/daedalus/scripts/preflight.ts`) with gates 4 to 6 and the pinned TLC runner (`packages/daedalus/scripts/tla.ts`), and its job (`.github/workflows/preflight.yml`, not yet required), the registry check (`packages/daedalus/scripts/check-registries.ts`), and claims: the `claim` kind (`packages/naive/src/engine/kinds/claim.ts`) and the claim command (`packages/daedalus/scripts/claims.ts`), whose merge check runs as `node packages/daedalus/scripts/preflight.ts --claims` and which the job does not run yet |
| Sources | Torian 2026-12-15 13:03Z (design on main, then five steps, then decisions, then build), 13:08Z (preflight, encode lessons in structure), 13:11Z (shape B), 13:32Z (merge queue, gate table), 20:56Z (what counts as verified), 2026-12-16 04:23Z and 04:33Z (claims, cap of 3); EE-339, EE-342; skills master-design and master-build |
| Fold pass | new 2026-12-15, verified by Torian 13:14Z with all three recommendations; rewritten as a gate table per his 13:32Z decision |
| Placement | This view describes how the Naive platform's own repository is built, which is the IT function's work (APQC 8.0, software engineering). It stays in D until C2.8 is re-derived, then moves there. |

## What it is

A build is any pull request that changes code. Before it may merge, the master-build gates must hold: the views it realizes are on main and verified, a five-step entry covers every code path it touches, and every decision it cites is in force. The build is a node kind on the one machine, `build`. Its state is derived from records on every read and is never stored. The preflight is the check that asks the machine for the state of a pull request's build, at the commit it is about to merge.

Two kinds of pull request are not builds and are exempt: docs-only (the classification `packages/daedalus/scripts/ci-paths.ts` already makes) and dependency pins (every changed file is a `package.json`, `package-lock.json` or a file under `tools/repos/`). One docs-only pull request is not exempt: one that changes a view's status lines (the header rows Stage, Verification method, Evidence, Implemented or Fold pass). The preflight checks its `verified by` citations, so an agent cannot mark a view verified on its own (EE-342). Plan data (JSON under `docs/master/` or `docs/decisions/`) is docs for the preflight, but CI runs the suite on it, because the roadmap and preflight tests read it (`isPlanData` in `packages/daedalus/scripts/ci-paths.ts`).

## The records it reads

Everything a gate reads comes from main at the base commit. Only the build record and the changed paths come from the pull request, so a pull request cannot make itself ready by adding its own view, five-step line or decision. Those land on main first, in their own pull request.

1. **The build record**, one per pull request, written by the author in it: `docs/master/builds/<id>.json` with `id`, `realizes` (view ids such as `D11`), `five_step` (an entry id) and `decisions` (EE ids).
2. **The views** in `docs/master/` at the base, by id. A view is verified when its header's Fold pass row says `verified by` and cites an id a check resolves: an EE id whose decision is in force, or the id of the person's message (a message on a conversation node, C5) that verified it. Text that says `verified by` with no id it can resolve does not count (EE-342).
3. **The five-step entry** at the base: `docs/master/five-step/<id>.json`, with `id`, `date` and `lines`. Each line has `paths` (a glob, `*` within one folder and `**/` across folders), `verdict` (`keep`, `merge`, `delete`, or `add` for a path the design names that does not exist yet) and `why`. A line covers a path when its glob matches it. Once a build record cites an entry, each `delete` line must match no file or sit in the shrink-only list of [`packages/daedalus/src/deletions.ts`](../../../packages/daedalus/src/deletions.ts), so a deletion a person agreed cannot be left undone.
4. **The decisions** at the base: `docs/decisions/EE-<NNN>.json` with status `in-force`.
5. **The changed paths**: the diff between the base and the head being checked. Paths `isDocsPath` accepts need no five-step line.

## States: the first unmet gate

The state is a function of the records, so it is a table and not a chart. Gates are read in order, and the state is the first one that fails.

| Order | Gate | Edge the kind reads | Fails as |
|---|---|---|---|
| 1 | every realized view is on main and verified | `requires` (each view) | unplanned |
| 2 | every changed code path is covered by a five-step line | `contains` (each path) | designed |
| 3 | every cited decision is in force | `cites` (each decision) | passed |
| none fail | | | ready |

A pull request that changes code and carries no build record is `unplanned`. It is a derived kind, like the route: no events, and no person acts on it. A person moves it only by acting on what it reads: merging a view, writing a five-step line, deciding.

## Build specs: gates 4 to 6

A build is written by a model, often a local one, so it gets a closed spec it cannot leave. The spec is generated mostly from what its views already hold, so it is not a second design to maintain. Agreed by Torian 2026-12-16 03:18Z (message cmsg_01TRojivaFzywKqAKrsycdv8NuSvKqGz5qCp8umEpnvHF8).

**The build spec** is a `spec` part of the build record (`docs/master/builds/<id>.json`). It declares:

1. **Node kinds:** each kind the build touches, its states and transitions, and the view's TLA+ model and configs they come from.
2. **Effect binding:** each Effect module relied on, by its path in the vendored `tools/repos/effect`, plus the services, layers and tagged errors (from the D views).
3. **Edge cases:** every gap table row of the views it realizes, the template failure modes that apply ([B16 section 5.1](../B16-plans-verbs-and-requirements/README.md#51-template-failure-modes-every-element-inherits)), and every bug config of their models.
4. **Acceptance:** one named test per item above; a bug config becomes a replayed trace test.
5. **Skeleton commit:** the commit holding the Effect Schema types, the signatures with empty bodies, and the failing tests.
6. **Agreed by:** the id of the person's message that agreed the spec, resolved by a check as for `verified by` (EE-342).

**Gates.** The gate table above continues:

| Order | Gate | Fails as |
|---|---|---|
| 4 | modeled: every kind the spec names has a model whose design config holds and whose bug configs fail | decided |
| 5 | encoded: the skeleton commit exists, and a person agreed the spec | modeled |
| 6 | tests first: every acceptance test failed at the skeleton commit and passes at the head; no file the skeleton commit froze (spec, types, signatures, tests) changed after it; and no spec input (a kind's model folder or contract) changed on main after the skeleton, which reads as `re-cut needed` | encoded |
| none fail | | ready |

A build whose only files outside the docs are generated (reference docs under `docs/reference/`, such as the rule map regenerated beside a new TLA+ model, and `doc-claims.lock.json`, which `check-docs-claims --fix-pins` writes when a doc pins a claim) writes no code, so gates 4 to 6 do not read it; gates 1 to 3 still do. A spec it carries is still read. The same holds for a build whose only other files shrink shrink-only lists (`SHRINK_ONLY` in [`packages/daedalus/scripts/preflight-baselines.ts`](../../../packages/daedalus/scripts/preflight-baselines.ts): entries or keys removed, counts lowered, nothing added or reworded), because clearing debt adds no code; a list that grows is code. Agreed by Torian 2026-12-17 03:56Z (card cmsg_01TRojivaFzywKqAKrsycdv8NdYfTR2J7jfvbLRZVHp1MJ).

**Shrink-only baselines (EE-409).** A check that starts on a repository already breaking its rule ships a baseline: today's violations, listed so the check passes on them and fails on any new one, and the list may only shrink. It is a control on the build, in the function aspect, beside the rule that only a complete spec is claimable. Every baseline is registered once, in `BASELINES` in [`preflight-baselines.ts`](../../../packages/daedalus/scripts/preflight-baselines.ts), with its file, the check that decides it, its owner, its routing (always checkable) and its fix targets: the files outside the docs that clearing an entry touches, each a glob with the fields it may change (the citations list declares the standards records' `used_by.views`). A change that lowers at least one baseline and touches nothing else but docs, generated files and those fix targets within their fields is **shrink work**: the preflight passes it with no build record, because it writes no code. The preflight workflow also runs the meta-check on every pull request: it fails a JSON file that says it may only shrink but is not registered, a registered file that is gone, and a registered file whose entries at the head outnumber those on main. The meta-check cannot tell whether a fix is right; the baseline's own check and the verifier do. Agreed by Torian 2026-12-17 18:46Z (message cmsg_01TRojivaFzywKqAKrsycdv82PambRKhaGuJx5CjsY4XYh).

**Re-cut needed.** A skeleton's frozen tests are written against the contracts and models of the day it was cut. When main changes one of them later, the tests may no longer say what the design says, which is how run-pin was handed over stale. The preflight compares each spec input at the skeleton with main and fails one `re-cut-needed/<build>/<path>` node per changed path, and `claims.ts take` refuses the build as `re-cut needed` until a person agrees a new spec and a new skeleton is cut. Nothing is stored: the drift is read from git each time.

**The builder** gets one package: the spec, the skeleton, the failing tests, the cited vendored Effect files and pstack's worker instructions. It only fills bodies until the tests pass. An edit to a frozen file fails gate 6, and a change main made to one, merged in, does not; a needed change is a spec amendment, which a person agrees again, and the tests are rewritten from the new version.

**pstack's part.** `statechart` produces gate 4, `architect` (ground, sketch, agree, skeleton) produces gate 5, `tdd` produces gate 6, `swarm` runs independent build specs at once, and the verifier and existing checks run after. pstack supplies the steps; these gates tie them to the master design and stop a merge that skips one.

**What TLC checked** ([`models/build-spec/BuildSpec.tla`](../models/build-spec/BuildSpec.tla)):

| Config | Result |
|---|---|
| `BuildSpec.cfg` (frozen files, version check) | holds, 14 distinct states: `MergedMeetsSpec` |
| `BuildSpecNoFreeze.cfg` (the builder may edit tests) | breaks in 5 steps: agree, write tests, the builder weakens a test, merge wrong code |
| `BuildSpecNoVersion.cfg` (tests not tied to a spec version) | breaks in 6 steps: agree, write tests, the person amends the spec, implement, merge against the old tests |

**Runtime view: a local model builds against a frozen spec.**

```mermaid
sequenceDiagram
  box Local
    participant L as Local model (builder)
  end
  box GitHub
    participant PR as Build pull request
    participant PF as Preflight
  end
  box Outside
    participant P as Person
  end
  PR->>PF: build record with spec, skeleton commit
  Note over PF: build/<id>: modeled (spec not agreed)
  P->>PR: agrees the spec (message id)
  Note over PF: build/<id>: encoded (tests not yet failing-then-passing)
  L->>PR: fills bodies, pushes
  PF->>PR: acceptance tests pass, frozen files unchanged
  Note over PF: build/<id>: ready
  alt the builder edits a test (BuildSpecNoFreeze)
    L->>PR: changes a frozen test
    PF->>PR: gate 6 fails: the head differs from the skeleton and from main
    Note over PF: build/<id>: encoded, never ready
  end
```

Built: the `spec` part of the build record (`BuildSpec` in `packages/daedalus/scripts/preflight.ts`) and gates 4 to 6 in the preflight. For each build with a spec it runs TLC on every design and bug config, with tla2tools 1.7.4 checked against its sha256 (`packages/daedalus/scripts/tla.ts`); checks that the skeleton commit is an ancestor of the head and that the spec's hash (without `skeleton` and `agreed_by`) is the same there; runs each acceptance test in a temporary worktree at the skeleton and at the head; and lists the frozen paths the builder edited. A frozen path counts as edited only when the head differs from the skeleton and from what main holds: it is in `git diff --name-only <skeleton> <head>` and in the change's own paths (`git diff --name-only <base>...<head>`), so a change main made to a frozen file, merged in or inherited as AGENTS.md requires, is not read as the builder's, and the same file edited on top of main's change still is. A config or test that cannot run fails its node, so gate 4 never passes by default. TLC needs a Java runtime, taken from the `JAVA` environment variable or `java` on the path, so gate 4 cannot run on a machine without one. [`no-spec-builds.json`](../no-spec-builds.json) lists the builds that predate specs; the preflight refuses any change that adds to it or removes it, and a build with a spec is read whether or not it is listed. A builder checks gate 6 with `node packages/daedalus/scripts/preflight.ts --base origin/main`, which names each failing `test/` or `frozen/` node.

The preflight checks `agreed_by` for its form only, an EE id or a message id: resolving it against the decision log or the person's messages is not built.

## Build contracts: every kind declared (EE-348)

A builder realizes node kinds, so the unit a weaker model builds from is the kind, not the view. Agreed by Torian 2026-12-16 07:13Z (message cmsg_01TRojivaFzywKqAKrsycdv8BGhqk8ZiLT5BU6ff7BbLoA, choosing the recommended shape B of two sketched with pstack's architect skill).

**One contract file per kind**, in the view that owns it: `docs/master/<view>/kinds/<kind>.json`, decoded by one Effect Schema, `KindContract`. Where the file sits is the kind's owning view, so there is no separate map from kind to view.

**One owner per fact.** The contract's `machine` part has exactly the shape of the kind's machine table (states, events, who sends each, moves, guard names). A kind generated from a record schema names that schema instead, because its transitions block already owns the table. For a registered kind, the check compares the sha of the contract's machine with the registered kind's machine sha, so what is declared equals what is built.

**What a contract declares beyond the machine table**, each item a list the check reads:

| # | Item | The check fails when |
|---|---|---|
| 1 | Events: payload record type and sender | an event has no payload type or no sender |
| 2 | Authority: sender is code, model, person or outside | a sender is `anyone`, or `model` on a transition B6 or B12 gives to a person |
| 3 | Invariants: name, TLA+ name, code predicate | a TLA+ name is not in its model's design config, or a built kind lacks the predicate |
| 4 | Operations: failures, tagged error, recovery (retry, request, park, fail), idempotency key | an operation that writes or calls outside has no idempotency key, or a built kind's tag is not a tagged error of the code |
| 5 | Services: methods and test layer | a service has no test layer |
| 6 | Records: route, single writer, owning element | a record has two writers, or an owner below level 2 |
| 7 | Derived values: pure formula and worked examples | a derived value has no example, or a built kind's example is not a test |
| 8 | Fixtures: path, scenario, expected end state | a bug config or runtime view scenario of the kind has no fixture |
| 9 | Model steps: prompt, output record type, code check, recorded fixture | a model step has no output type or no code check |
| 10 | Time: clock reads, ordering key, concurrent-write rule | the concurrent-write rule is empty while gap question 10 says two can run at once |
| 11 | Record versions and migrations | a record's schema changed with no new version and migration |
| 12 | Terms, each in the B17 catalog | a term is not in the catalog |
| 13 | Scope: paths, non-goals, prerequisite builds | no paths, or a prerequisite build that does not exist |
| 14 | Owning view | a registered kind has no contract or two, or a contract names no registered or planned kind |
| 15 | Observability: span name and attributes per operation | an operation has no span name |

An empty list is allowed only where the item does not apply, which the check decides (a derived kind has no events). Every other gap is an `open` line with an owner, counted in `design-docs.json`, which only shrinks. Gap table questions 8 and 9 must be answered, not open, for every kind with a contract. B and C views own items 1 to 3, 6 to 10, 12 and 13; the D view that binds the kind fills 4, 5, 11 and 15. A generator writes each contract as tables into its view's README between markers, and the check fails on a stale table.

**The build spec reads contracts.** The `spec` part of a build record (gates 4 to 6) names the contracts it realizes instead of restating kinds, bindings and edge cases.

```mermaid
flowchart LR
  C["docs/master/view/kinds/kind.json"] --> D{"KindContract decode"}
  R["kind registry: machine tables"] --> G["contract gates 1 to 15, machine"]
  D --> G
  M["model configs: INVARIANT names"] --> G
  B["docs/master/builds"] --> G
  G --> L["design-docs.json, shrink-only"]
  S["skeleton tool: --new kind view"] --> C
```

Built: `KindContract` and the rules in [`kind-contract.ts`](../../../packages/daedalus/src/checks/kind-contract.ts), the loader in `check-design-docs-contracts.ts`, one gate per item (`contract-1` to `contract-15`) and `contract-machine` in check-design-docs, counted per kind in `design-docs.json`, and the skeleton tool (`node packages/daedalus/src/checks/kind-contract.ts --new <kind> <view folder>`), which writes the kind's machine and an open line for every item. The first contract is the `build` kind's, [`kinds/build.json`](kinds/build.json).

Not built (owner F-master): the README table generator, and the rules that read other sources: an error tag against the code's tagged errors, a predicate's existence, a derived example as a test, a changed record schema's version, a term against the B17 catalog, and gap table rows 8 and 9 of the kind.

## Rules that were skills (EE-346)

The master-build and master-design skills held rules a check can hold. Agreed by Torian 2026-12-16 03:41Z (message cmsg_01TRojivaFzywKqAKrsycdv8ECsHE439HGnFRzR7RaP3E5). Each check below keeps a shrink-only exceptions list, like `gap-table.json`, so it fails on day one only for what is new.

**Build record fields.** `ordered_by` names the person's message that ordered the build, resolved by a check as `verified by` is (EE-342); a build without one stays `unplanned`. Each five-step line carries `evidence`: the search command or the file and line that shows what exists, so "not found by this search" is written down and never "none".

**Docs gates**, on every pull request that changes `docs/master/`:

| Check | Fails on |
|---|---|
| view header | a missing header row, a Serves row that cites no A0 driver id, an Evidence link that does not resolve, a reference to an old section number |
| platform word | a bare "platform" in `docs/master/` or a README, not qualified as the Naive platform, the Effect platform or a named tool's |
| binding terms | an Effect module name, a file path or TypeScript in a B or C view |
| B concepts bound | a B17 noun a B view defines that no D view binds and D1's gap list does not name |
| runtime view | a view whose gap table names a kind and that has neither a Runtime view section nor a one-line "no run" reason (a schema, a catalog or a pure function, with its worked example) |
| bug paths | a bug config under `docs/master/models/` that no runtime view scenario names |
| model pins | a model action whose pinned code lines changed and were not confirmed (the doc-pins mechanism of `check-docs-claims`) |

**The registry manifest.** One file names every registry that lists files (`direct-writes.json`, the EE-095 bypass guard, `naive check`'s not-a-venture list, `test.ts` steps, `RULE_MAP.md`, `data-model.json`, `layers.json`, graph coverage, the not-built ledger, `doc-claims.lock.json`) and the glob each must cover. A check fails a new file that a registry's glob covers and that registry does not list, and quick-check selects it whenever a file is added. Built: the manifest is `packages/daedalus/scripts/registries.json` and the check `packages/daedalus/scripts/check-registries.ts`. A registry keyed by paths or file names (`test.ts`, the bypass guard, `naive check` and its not-a-venture set) is decided by the check; one keyed otherwise or generated names its own checker, which quick-check runs when the registry's globs cover an added file. `--all` audits every tracked file.

**Review and supply chain.** The verifier's rubric is data: five axes (correctness, readability, architecture, security, performance), each finding with a severity label. A dependency audit runs on every pull request that changes a lockfile. A commit check fails a commit not authored by tchjhnsn or without the agent's co-author trailer.

Built: the docs gates, as `check-view-header` and `check-design-docs` in [`packages/naive/src/checks/`](../../../packages/naive/src/checks/README.md), each finding that existed when they were built listed in `design-docs.json`, which only shrinks. The B concepts gate checks per B view until B17's nouns record the view that defines them.

Not built (owner F-master): the two build record fields, the rubric data and the dependency audit.

## Claims: one agent per build

Torian 2026-12-16 04:23Z and 04:33Z: agents in different harnesses (Claude Code, Hermes, Grok, a local model) must never build the same thing. Before an agent writes code for a build, it holds that build's claim. The claim lives on GitHub, the one place every harness shares, as one git ref per build: `refs/claims/<build id>`. Git creates a ref only when it does not exist, so when two agents race, one push wins and the other is rejected. The unit is one build id, which already names the build's paths.

The ref points at a commit whose one file, `claim.json`, names the build, the agent (`<harness>:<session or run>`), the harness, the branch, when it was claimed, and, for work picked up from an expired claim, the branch it continues (`from`). When it expires is derived, never stored: 24 hours after the last push GitHub saw on the claim's branch, so any push renews it (a stored expiry goes stale on the next push). An agent holds at most 3 claims at once, so one agent cannot lock up the roadmap.

Where it is enforced:

1. Before work: the claim command pushes the ref, and fails when the ref exists, the agent already holds 3, or the build is not open: its state is not `ready`, or `encoded` with only its acceptance tests failing, which is what a skeleton is until its builder fills the bodies. Roadmap state shows each build free, claimed (by whom, until when) or done.
2. At merge: the preflight fails a pull request whose build record names a build that its author does not hold, and one that touches a path owned by a build another agent holds. This catches an agent that skipped step 1 or whose claim expired under it. Every commit is authored by Torian, so "holds" is proved by commit, not by name: the pull request's head commit must be on the claim's branch. Every commit also carries a trailer `Claim: <build> <agent>`, which the preflight checks against `claim.json` as a second check for mistakes (Torian 2026-12-16 05:16Z), and which keeps in git history which agent built what. If GitHub cannot be read, taking a claim and the merge check both fail; neither passes.
3. The ruleset forbids force-pushing `refs/claims/*`. Only the holder, the expiry job or a person deletes a claim.

`claim` is a node kind:

```mermaid
stateDiagram-v2
  [*] --> claimed: agent pushes refs/claims/<build> (rejected if it exists)
  claimed --> building: pull request opened on the claim's branch
  building --> claimed: pull request closed without merge
  claimed --> expired: 24 hours with no push
  building --> expired: 24 hours with no push
  claimed --> released: holder or a person releases it
  building --> released: pull request merged
  expired --> [*]
  released --> [*]
```

Each claim is its own node, keyed by its build and the commit its ref points at. Expired and released are final, so the next claim of the same build is a new node. The build contract is [`kinds/claim.json`](kinds/claim.json), built by `d11-claims`. Like `build`, `claim` is a derived kind with no events, so the contract says who moves it in its reasons. The claim command takes a claim, and releases it, in the holder's name. GitHub reports a pull request opened, closed or merged, and the evidence reader records it. The clock expires a claim. A person may release any claim.

The rules TLC checked, in [`models/claim/Claim.tla`](../models/claim/Claim.tla) with two agents and one build: `NoOverlap` (at most one agent's work for a build merges) and `NeverStolen` (a claim moves to another agent only through release or expiry). `design.cfg` holds both (108 states). `noatomic.cfg`, where agents read the list and then write the claim, breaks `NeverStolen` in 2 steps: both read "free", both claim, the second overwrites the first. `noguard.cfg`, with no check at merge, breaks `NoOverlap` in 7 steps: the first agent's claim expires while it keeps working, the second claims the build, and both pull requests merge. So both halves are needed: the atomic ref stops the race, and the merge check stops the agent whose claim expired.

### Runtime view: two agents want the same build

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Claude, cloud session | roadmap state | nothing | `claim/b1`: none (free) |
| 2 | Claude | | pushes `refs/claims/b1` | `claim/b1`: claimed by Claude |
| 3 | Hermes, Torian's machine | roadmap state | nothing | `claim/b1`: claimed |
| 4 | Hermes | | push of `refs/claims/b1` rejected (the ref exists); Hermes picks another free build | unchanged |
| 5 | Claude | | opens the pull request on its branch | `claim/b1`: building |
| 6 | Merge queue, preflight | the claim ref | status `preflight` passes (the author holds the claim) | `build/b1`: ready |
| 7 | GitHub | | squash on main; the claim ref is deleted | `claim/b1`: released |

Failure path (the `noatomic.cfg` bug path): without the create-only push, Claude and Hermes both read b1 as free and both write the claim, so Hermes overwrites Claude (`claim/b1`: claimed by hermes while Claude builds). The design refuses it: the second push is rejected because the ref exists.

Failure path (the `noguard.cfg` bug path): Claude stops pushing for 24 hours, the expiry job deletes the ref (`claim/b1`: expired), and Hermes claims the build. When Claude's pull request reaches the queue, the preflight fails it with "build b1 is claimed by hermes", so only one of the two merges.

### Trust and the edges of claims

Torian agreed these on 2026-12-16 at 05:22Z.

- Trust: every agent pushes with Torian's one GitHub token, so a claim stops accidents, not an agent that lies. A trailer is text any agent can write, and a ref is a push any agent can make. Real identity needs one GitHub App or token per harness, so authorship tells agents apart (not built).
- Every harness learns the rule from `AGENTS.md`, which Claude Code, Hermes, Grok and local models all read: claim before you build. The merge check catches any agent that skips it.
- A long build renews its claim by pushing. A local model that works offline pushes its work in progress at least once a day, or its claim expires.
- Half-finished work: once a claim expires, the next agent may continue the old branch. Its `claim.json` names that branch in `from`, and its pull request carries the earlier commits.
- The holder sees its pull request through to merge (Torian 2026-12-16 05:32Z). Merging is what releases the claim, so a failing run or a `FAIL` verdict is the holder's to fix, and the holder comes back on every CI result and verdict instead of stopping once auto-merge is on. Roadmap state shows a building claim whose checks fail as failing, so a stuck pull request is visible. Work changes hands only when the claim expires after 24 hours with no push, and then the next agent continues the branch through `from`. The verifier stays independent: it never pushes, so the agent that wrote the code is never the one that checks it.
- A stack belongs to one agent. A build that follows another build whose claim is live can be claimed only by that claim's holder, so the overlap check never flags a stack against itself.
- Design and docs edits are not claimable today: a docs-only change is exempt from build records, so two threads can edit one view at once. Claims for views, `refs/claims/view-<id>`, are the follow-up (not built).

Claims answer the gap questions in these ways.

- A claim never made fails at merge.
- A take retried after a lost answer returns the agent's own claim.
- A build split across agents is split into two builds first.
- A person's own pull request needs the claim too, or the `hold` label.
- Expiry reads the last push time from GitHub, never an agent's clock.
- Only the holder, the expiry job or a person may release.
- Two limits bound cost and time. A claim lasts at most 24 hours past its last push, and an agent holds at most 3 claims.
- The one thing that leaves the box is the ref on GitHub, and a release or the expiry job deletes it.

### The claim command

`packages/daedalus/scripts/claims.ts` is the claim command, one script every harness runs the same way:

- `node packages/daedalus/scripts/claims.ts take <build> --agent <harness>:<session or run> --branch <branch> [--from <branch>]` takes the claim. It reads the build's state the way the preflight does, from the build record on the branch against `origin/main`, so the branch carries `docs/master/builds/<build>.json` first. A take retried on the same branch answers the claim the agent already holds.
- `node packages/daedalus/scripts/claims.ts release <build> --agent <harness>:<session or run>` lets the holder's claim go, and `--person <name>` lets a person release any claim.
- `node packages/daedalus/scripts/claims.ts list [<build> ...]` prints each claim (claimed or building, by whom, until when, and `failing` when its pull request is red), each expired claim not yet deleted, and `free` for each build named that no live claim holds.
- `node packages/daedalus/scripts/claims.ts expire` is the expiry job: it deletes every expired claim.
- `node packages/daedalus/scripts/preflight.ts --claims [--hold]` adds the merge check to the preflight, and `node packages/daedalus/scripts/roadmap-state.ts --claims` adds the claims to roadmap state.

The rules are pure, in `claim.ts`. The program reaches GitHub over one port, `ClaimRefs`, whose git adapter creates a ref with `git push --force-with-lease=refs/claims/<build>:`, so of two racing takes one push is rejected, and deletes one with a lease on the commit it read. Each command fails when GitHub cannot be read.

Not built: the preflight job running the claim check (`--claims`, with `--hold` when the pull request carries the label), because it fails every pull request whose build no agent has claimed; the claim check in a merge group, whose head is GitHub's merge commit and so on no claim's branch; the stacked refusal in the take command, which does not know which builds a build follows; deleting the ref of a merged claim; the ruleset on `refs/claims/*`; and the expiry workflow that runs `expire` every hour.

## Context budget (EE-415 to EE-417)

Every agent loads far more than it writes. On main at 4f08c8f0, AGENTS.md was 22.6 KB (about 6,000 tokens, read by every agent), the master design's READMEs 1.28 MB, the Strategy view alone 76 KB. A builder explores because a build spec says what to build, not what to read. Three rules cut that, each held by a check, not by prose (Torian 2026-12-17 23:06Z).

1. **A context pack per build (EE-415).** The pack is derived from the build record and stored nowhere: the spec, the frozen tests, the skeleton's files, the sections of each view it realizes (by heading anchor, never the whole README), the kind contracts it names, the vendored Effect files it cites, and the AGENTS.md sections a builder needs (Pick up a build, Effect is the foundation, Commits, Pull requests). Its size is estimated as bytes over 4, in tokens. A claim is refused when an entry does not resolve or the pack passes its budget (40,000 tokens to start), as one more part of "claim only complete specs". The builder queue shows each pack's size, and a builder reads the pack and nothing else. `node packages/daedalus/scripts/context-pack.ts <build>` prints the pack, `claims.ts take` adds its gaps to the claim's refusals, and `claims.ts queue` shows each pack's size.
<<<<<<< HEAD
2. **Size budgets that only shrink (EE-416).** AGENTS.md may hold 12 KB (a map only; facts move to the READMEs), a view's README 32 KB, a skill or other work instruction 8 KB. Today's oversized files are a registered baseline with their sizes, a listed file may only get smaller, and a new file must fit. An oversized view is split by section, along the 13-section shape. Not built: the size budget check and its baseline.
3. **A token line on every builder pull request (EE-417).** A pull request with a `Claim:` trailer, or from an outside builder, carries one body line, `Tokens: in=<n> out=<n> model=<model> agent=<agent id>`. A CI step writes it to the job summary and a ledger; a missing line is a warning for the first week, then a failure. The ratio of tokens read to tokens written per build is the measure each rule above should move. `.github/workflows/daedalus-token-line.yml` runs `node packages/daedalus/scripts/token-line.ts`, writes the line to the job summary and keeps it as a `token-ledger` artifact; a builder pull request without it fails from 2026-12-24.
=======
2. **Size budgets that only shrink (EE-416).** AGENTS.md may hold 12 KB (a map only; facts move to the READMEs), a view's README 32 KB, a skill or other work instruction 8 KB. Today's oversized files are a registered baseline with their sizes, a listed file may only get smaller, and a new file must fit. An oversized view is split by section, along the 13-section shape. `node packages/daedalus/src/checks/check-context-budgets.ts` holds them, with its baseline in `packages/daedalus/src/checks/context-budgets.json`.
3. **A token line on every builder pull request (EE-417).** A pull request with a `Claim:` trailer, or from an outside builder, carries one body line, `Tokens: in=<n> out=<n> model=<model> agent=<agent id>`. A CI step writes it to the job summary and a ledger; a missing line is a warning for the first week, then a failure. The ratio of tokens read to tokens written per build is the measure each rule above should move. Not built: the token line step and its ledger.
>>>>>>> c63d25039 (docs(d11): the size budgets are built; pin their skeleton and reseed after the programs view)

```mermaid
flowchart LR
  R[Build record] --> P[Context pack: derived, stored nowhere]
  V[Realized views: black and white box] --> P
  K[Kind contracts and cited Effect exports] --> P
  A[AGENTS.md builder sections] --> P
  P -->|over budget or missing entry| X[Claim refused]
  P -->|within budget| B[Builder reads the pack only]
  S[Size budgets: shrink-only baseline] -.-> V
  S -.-> A
  B --> PR[Pull request with a Tokens line]
  PR --> L[Token ledger: tokens read per token written]
```

## Where it runs: the merge queue

The preflight runs on `pull_request`, so the author sees the state early, and on `merge_group`, which is the run that counts. In a merge queue GitHub builds a temporary commit of main plus the queued pull requests and runs the required checks on it, so the check sees the changed paths and main exactly as they will merge. A group can hold several pull requests: the check reads every build record the group adds or changes, and a code path needs a line in the five-step entry of one of them.

The queue waits on every required check, so the other three report on the group commit too. `test` runs on the files the group changes against main. `docs-required` passes because each queued pull request passed it on its head. `verifier` copies the verdict on the queued pull request's head (`.github/workflows/verifier.yml`, job `group`). The queue itself and `preflight` as a required check are ruleset settings Torian turns on (Torian 2026-12-15 14:52Z: both together).

Without a queue, a required check passes on a head built against an older main and keeps its green after main moves, which is the bug below.

## The rule TLC checked

`MergedOnlyWhenReady`: a merged build had its views on main and unchanged, every path covered, and no open decision.

Bug path (`cached.cfg`, readiness stored when last computed): the view merges, the five-step entry covers the one path, the person decides, readiness is computed as ready, then the pull request touches a second path, and it merges on the stored "ready". The design refuses this by deriving readiness at the commit being merged on every run; `derived.cfg` holds the rule over every reachable state.

## Runtime view: an author opens a build

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Author (agent), cloud session | master design on main | `docs/master/builds/<id>.json` in the pull request | `build/<id>`: unplanned |
| 2 | Preflight, GitHub Actions on `pull_request` | build record and changed paths at the head; views, five-step entry and decisions at the base | nothing | `build/<id>`: derived state |
| 3 | Preflight | the derived state | status `preflight` on the head commit; it names the first unmet gate and what fails it | passes only when `ready` |
| 4 | Person (Torian), the thread | the open decision | `EE-<NNN>.json` in force, merged to main | `build/<id>`: passed, then ready on the next run |
| 5 | Merge queue, GitHub | the group commit | status `preflight` on the group commit (`merge_group`) | ready again, or out of the queue |
| 6 | Merge, GitHub | required checks incl. `preflight` | squash on main | `build/<id>`: merged |

Failure path: the author pushes a commit that touches `packages/naive/src/engine/kinds/` and no five-step line covers it. Step 2 derives `designed`, step 3 fails and names the uncovered path and the gate. Fix: add the five-step line in a design pull request to main first, or drop the path.

## Lessons encoded in the same build

1. A checker, lint or gate under `packages/naive/src/` that is added, renamed or removed makes `packages/daedalus/scripts/quick-check.ts` run every step whose script lists the checkers (the EE-095 bypass guard, `naive check`'s list and the rule map), so a local run catches what CI caught on 2026-12-15. `scripts/quick-check-test.ts` holds the rule to that.
2. The `passed` gate is the lesson "look at what exists before writing": a path no five-step line covers is a path nobody looked at.

## Decided (Torian 2026-12-15, EE-339)

1. `preflight` becomes a required check on main (13:14Z).
2. Only docs-only and dependency-pin pull requests are exempt (13:14Z).
3. A business's own software builds (APQC 8.x) do not get this kind now; the IT function's re-derivation takes it up (13:14Z).
4. The preflight runs in a GitHub merge queue (`merge_group`), and this view is a gate table (13:32Z).
5. `verified by` counts only with an EE id or a message id that a check resolves, and docs pull requests that change a view's status lines are not exempt (20:56Z, EE-342).

Not built: the merge queue and `preflight` as a required check.

Not built: the preflight reading `verified by` citations and resolving them (EE ids against `docs/decisions/`, message ids against a store of the person's messages a check can read), and the end of the exemption for docs pull requests that change a view's status lines (EE-342).

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the `build` kind and this view.

| # | State | Answer |
|---|---|---|
| 1 | answered | [the records it reads](#the-records-it-reads): every gate reads views, five-step entries and decisions from main at the base, and the run that counts is on the `merge_group` commit ([where it runs](#where-it-runs-the-merge-queue)) |
| 2 | answered | [what it is](#what-it-is): the state is derived on every read and never stored; [`Build.tla`](../models/build/Build.tla) `derived.cfg` holds `MergedOnlyWhenReady` and `cached.cfg` shows the stored-state bug ([the rule TLC checked](#the-rule-tlc-checked)) |
| 3 | answered | [where it runs](#where-it-runs-the-merge-queue): the preflight runs on `pull_request` and `merge_group`; a build has no events and nothing starts itself ([states](#states-the-first-unmet-gate)) |
| 4 | answered | [states](#states-the-first-unmet-gate): no build record is `unplanned`; a missing view, five-step line or decision fails its gate in order |
| 5 | answered | a build waiting on a decision stays `passed`; the decision it waits on is a person step with a deadline, a reminder, the delegate holder and then level 0, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) (model [`PersonWait.tla`](../models/person-wait/PersonWait.tla)). Nothing merges on its own |
| 6 | answered | [states](#states-the-first-unmet-gate): the state is a function of the records at a commit, so a second run gives the same answer |
| 7 | answered | tests `build-test.ts` and `preflight-test.ts`; [the rule TLC checked](#the-rule-tlc-checked) |
| 8 | not applicable | the preflight reads a few files at two commits and their diff and calls no model or outside service |
| 9 | answered | [where it runs](#where-it-runs-the-merge-queue): merge happens only through the queue with `preflight` required; what a merged program change does to live runs is [B15](../B15-programs/README.md) 8.1 |
| 10 | answered | [where it runs](#where-it-runs-the-merge-queue): a merge group of several pull requests is checked as one commit |
| 11 | answered | a merged build stays `merged` (it is history); a view or decision it cites is retired or superseded only by the one retire act, refused while live references remain unless a migration act moves them, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends) (model [`Retire.tla`](../models/retire/Retire.tla)) |
| 12 | answered | [the records it reads](#the-records-it-reads) item 2 and [decided](#decided-torian-2026-12-15-ee-339) item 5: verified counts only with an id a check resolves, and docs pull requests that change status lines are not exempt (EE-342); the check that enforces it is listed above with its owner |
