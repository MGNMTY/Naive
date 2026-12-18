// Runs every test and check in the repository and reports each one (EE-017).
//
//   node test.ts
//   node test.ts --shard 2/8    # one eighth of the steps, as CI runs them
//
// Needs Node 22.19 or later (EE-158), npm install (typescript), and python3 with the jsonschema package. Exit code 1 if any fails.
// Generated files are checked for staleness by regenerating them into memory and comparing.
//
// Steps run in parallel, one worker per core (TEST_WORKERS overrides), and report in the order listed here.
// The cheap checks run first; under CI a failure there stops the run. Steps in `exclusive` run alone, last.
//
// The three Daedalus checks that judge this tree come from the release company/daedalus.json pins, never from the
// branch under test (EE-371). DAEDALUS_KIT names a checkout of that release's tag, which .github/workflows/test.yml
// adds as a worktree; packages/daedalus/src/testing/kit.ts turns the pin and that path into each step's arguments and
// says where it came from. With no checkout, as on a laptop, each check runs from the branch and the run says so.
// DAEDALUS_BRANCH_CANARY=true runs the branch's own canary beside the release's, on a change to the kit itself.

import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { SHARD_SECONDS } from "./packages/daedalus/src/testing/shard-seconds.ts";

export { SHARD_SECONDS };
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { branchCanaryRuns, kitRun, type KitRun } from "./packages/daedalus/src/testing/kit.ts";

const root = new URL(".", import.meta.url).pathname;

/** The version company/daedalus.json pins (packages/daedalus/src/testing/release.ts), or null when it pins none. */
const pinnedVersion = (): string | null => {
  try {
    const version = (JSON.parse(readFileSync(join(root, "company/daedalus.json"), "utf8")) as { version?: unknown }).version;
    return typeof version === "string" ? version : null;
  } catch {
    return null;
  }
};

const kit = process.env["DAEDALUS_KIT"] ? process.env["DAEDALUS_KIT"] : null;
const pin = pinnedVersion();
/** Where each Daedalus check runs from on this run, and the arguments that run it. */
export const daedalus: Readonly<Record<"placement" | "deletions" | "canary", KitRun>> = {
  placement: kitRun("placement", kit, pin, root),
  deletions: kitRun("deletions", kit, pin, root),
  canary: kitRun("canary", kit, pin, root),
};

/** A step: its name, the command and its arguments, and, for a generated file, whether the output matches the committed copy. */
export type Step = [name: string, cmd: string, args: string[], matches?: (stdout: string) => boolean];
export type Result = { ok: boolean, output: string, ms: number };

export const steps: Step[] = [
  ["schema records are valid (validate.ts)", "node", ["packages/naive/src/records/validate.ts"]],
  ["validate.ts agrees with Python's jsonschema: same verdicts and failing paths on every record and its mutants", "node", ["packages/naive/src/records/validate-test.ts"]],
  ["every element declaration as nodes on the machine: each slot's tag read back through the slot kind's table, a level 1 slot a proof claims reads declared, and all 2,018 elements and their slots get a state (B1, D2)", "node", ["packages/naive/src/functions/metamodel/element-nodes-test.ts"]],
  ["the explicit element metamodel: a full element decodes, holes are counted, and each output-type rule (one type per step, grant down, union up) has a passing and a failing case", "node", ["packages/naive/src/functions/metamodel/element-test.ts"]],
  ["elements: one Element per element of pcf.json and the business, APQC's words verbatim, the output-type rules hold, holes never past the baseline (check-pcf-elements.ts)", "node", ["packages/naive/src/checks/check-pcf-elements.ts"]],
  ["check-pcf-elements: each rule fails on a broken copy (a missing, doubled or unknown element, reworded APQC words, a value outside the metamodel, a broken output-type rule, holes past the baseline)", "node", ["packages/naive/src/checks/check-pcf-elements-test.ts"]],
  ["programs: one program per level 3 process, activities and tasks match the element tree or are numbered parent.N, every code step attached once or waiting, holes never past the baseline (check-programs.ts)", "node", ["packages/naive/src/checks/check-programs.ts"]],
  ["check-programs: each rule fails on a broken copy (a missing or doubled program, an activity or task off the tree, a code step attached nowhere, twice or while waiting, holes past the baseline)", "node", ["packages/naive/src/checks/check-programs-test.ts"]],
  ["programs are generated: every level 3 process has its module, and the 13 indexes and functions/programs.ts are as the generator writes them", "node", ["packages/naive/importers/generate-programs.ts", "--check"]],
  ["program metamodel: the step grammar per task kind, guards and exit checks, the activity's derived state, holes and owned-field merges", "node", ["packages/naive/src/engine/program/program-test.ts"]],
  ["program sources: the reader takes public http(s) pages only, refuses every local, private, link-local and metadata address by name or literal, and refuses a local URL before any request", "node", ["packages/naive/src/engine/program/sources-test.ts"]],
  ["program runner: no activity opens before its inputs, an unmet activity goes back with the reason, a refused draft is asked for again, used-up tries wait on a person who ends the run, every write through the door", "node", ["packages/naive/src/engine/program/run-test.ts"]],
  ["Strategy 1.1.1's failure modes (B16 5.2, EE-345): no competitor found waits on a person, whose approval meets 1.1.1.1 graded lower, and a rejection leaves it unmet; an obligation or a possible infringement the judge names is unmet until a request for obligation or risk covers it; a cited page is hashed when first read, and one that changed or is gone leaves the claim unmet until it is drafted again", "node", ["packages/naive/src/functions/strategy/programs/p1-1-1-test.ts"]],
  ["run-program records a finished run under its program key: done with the activities met, failed when ended, waiting on records or with no activity written, nothing while a person is waited on; two real runs on a copy of the coaching example read back by due (B15 section 9)", "node", ["packages/naive/importers/run-program-test.ts"]],
  ["element modules: every group and process module exists and the indexes match the generator (packages/naive/importers/generate-pcf-elements.ts --check)", "node", ["packages/naive/importers/generate-pcf-elements.ts", "--check"]],
  ["RecordValidator and record views: every example record decodes, a broken one fails with the validator lines, an unknown schema cannot run, another registry", "node", ["packages/naive/src/records/record-validator-test.ts"]],
  ["checker tests (with cases that must fail)", "node", ["packages/naive/src/checks/test.ts"]],
  ["ventures: examples", "node", ["packages/naive/src/checks/check-ventures.ts", "packages/naive/src/records/examples/workspace"]],
  ["ventures: the software example", "node", ["packages/naive/src/checks/check-ventures.ts", "packages/naive/src/records/examples/software"]],
  ["parties: the schema takes an organization and a person and refuses what each kind forbids; check-ventures fails a relationship record naming an unknown party and a person who is a member of anything but an organization", "node", ["packages/naive/src/checks/parties-test.ts"]],
  ["saved views: the schema holds each layout to its fields; viewProblems finds every field, filter, sort and layout field the viewed record type lacks or types wrongly; check-ventures fails a view that does not fit", "node", ["packages/naive/src/records/views-test.ts"]],
  ["nouns", "node", ["packages/naive/src/checks/check-nouns.ts"]],
  ["ontology membership gate", "node", ["packages/naive/src/terms/ontology-gate-test.ts"]],
  ["ontology metamodel: packages/naive/src/terms/ontology.json validates, change lines with an unknown key or a wrong kind are rejected, SKOS and OWL mappings", "node", ["packages/naive/src/terms/ontology-metamodel-test.ts"]],
  ["operating rules: default module, invalid module, venture override", "node", ["packages/naive/src/terms/operating-rules-test.ts"]],
  ["integrations and interfaces", "node", ["packages/naive/src/checks/check-integrations.ts"]],
  ["data model and kits", "node", ["packages/naive/src/checks/check-data-model.ts"]],
  ["decision ids are unique", "node", ["packages/daedalus/src/checks/check-decisions-test.ts"]],
  ["decision enforcers: every in-force decision names the check, test, gate or bug path that fails when the repository disagrees with it, or is listed in decision-enforcers.json, which only shrinks (EE-357)", "node", ["packages/daedalus/src/checks/check-decisions.ts"]],
  ["decision enforcer gate: each rule breaks on a copy (EE-357)", "node", ["packages/daedalus/src/checks/check-decisions-enforcer-test.ts"]],
  ["the roadmap state: each item's first unmet gate, read from the item files, the views it covers, the gap table list and the ledger (D12)", "node", ["packages/daedalus/scripts/roadmap-state-test.ts"]],
  ["the roadmap plan (EE-360): every bug path of docs/master/daedalus/models/roadmap-plan against the code, a seeded bad input per plan check, and the night of 2026-12-17 replayed with today's plan", "node", ["packages/daedalus/scripts/roadmap-state-plan-test.ts"]],
  ["the master roadmap's products, phases per product and exit rows (EE-418)", "node", ["packages/daedalus/scripts/roadmap-state-products-test.ts"]],
  ["master roadmap coverage: every view in one item and every build record listed, shrink-only (EE-418)", "node", ["packages/daedalus/scripts/roadmap-coverage-test.ts"]],
  ["master roadmap coverage check: the plan's misses only shrink (EE-418, EE-409)", "node", ["packages/daedalus/scripts/roadmap-coverage.ts"]],
  ["master roadmap rank: items in derived order from uses edges (EE-418)", "node", ["packages/daedalus/scripts/roadmap-rank-test.ts"]],
  ["master roadmap exit: a phase reads its exit rows (EE-418)", "node", ["packages/daedalus/scripts/roadmap-exit-test.ts"]],
  ["the roadmap acceptance (EE-360): an item finished by a person's acceptance of an output that is not code, the accept-unanswered bug path of docs/master/daedalus/models/roadmap-plan, and today's bm-7 and bm-8", "node", ["packages/daedalus/scripts/roadmap-state-accept-test.ts"]],
  ["docs/reference/ROADMAP.md renders from the plan in docs/master/roadmap/ and is not committed (print it with node packages/daedalus/scripts/roadmap-state.ts --plan-chart)", "node", ["packages/daedalus/scripts/roadmap-state.ts", "--plan-chart", "--check"]],
  ["claims, one agent per build: the claim kind's four states, take, release, expiry and the merge check's lines (D11)", "node", ["packages/naive/src/engine/kinds/claim-test.ts"]],
  ["the extension SDK: Extension.make, rules E1 to E4 each broken on a copy, and the nomigrate bug path of models/extension (EE-353)", "node", ["packages/naive/src/platform/extensions/extension-test.ts"]],
  ["the extension-install kind and the door's enabled gate: the lifecycle, person-only acts, and the nogate bug path of models/extension (EE-353)", "node", ["packages/naive/src/engine/kinds/extension-install-test.ts"]],
  ["extensions: rules E1 to E4 hold for every bundled extension against the core (EE-353)", "node", ["packages/naive/src/engine/kinds/extension-install-check.ts"]],
  ["extensions: rules E1 to E4 hold for every bundled extension against the core (EE-353, EE-420)", "node", ["packages/daedalus/scripts/check-extensions.ts"]],
  ["core-kit port: the core reads bundled extensions only through its Bundled port (EE-420)", "node", ["packages/daedalus/scripts/core-kit-port-test.ts"]],
  ["daedalus kinds: the module rule is the arch-graph model's State and Truthful on every input, and the view, check and standard rules each state (EE-354)", "node", ["packages/daedalus/src/kinds-test.ts"]],
  ["daedalus placement: the registry.cfg bug path, zones, the shrink-only list, the graph, plan, scaffold and the extension (EE-354)", "node", ["packages/daedalus/src/placement-test.ts"]],
  ["daedalus deletions: an undone five-step delete line fails unless listed, a done listed line is stale, and an entry no build cites is not read (D11)", "node", ["packages/daedalus/src/deletions-test.ts"]],
  ["deletions: every delete line of a five-step entry a build cites matches no file, or is listed in a list that only shrinks (D11, EE-361)", "node", daedalus.deletions.argv],
  ["daedalus build records: an id names one build in either folder, and a record whose realizes names only the build method's views belongs beside the Daedalus design (D11, EE-361)", "node", ["packages/daedalus/src/builds-test.ts"]],
  ["build records: every id is in one of docs/master/builds and docs/master/daedalus/builds, where its realizes names (D11, EE-361)", "node", ["packages/daedalus/src/builds.ts"]],
  ["daedalus citations: C1 to C4 break on an in-memory tree, the detector skips links and dates, and --fix only lowers (EE-403)", "node", ["packages/daedalus/src/citations-test.ts"]],
  ["citations: every ref link in docs/master names a record that names the view, every record's views link it, and unlinked citations stay in a list that only shrinks (EE-403)", "node", ["packages/daedalus/src/citations.ts"]],
  ["daedalus standards coverage: K1 to K4 break on an in-memory tree, and --fix only lowers (EE-403)", "node", ["packages/daedalus/src/standard/coverage-test.ts"]],
  ["standards coverage: every element of each standard index is homed or listed in a list that only shrinks, and no record drops coverage unproven before a person signs off (EE-403)", "node", ["packages/daedalus/src/standard/coverage.ts"]],
  ["daedalus root list: listed folders are outside the graph, a stray root file fails, and the list only shrinks (EE-354)", "node", ["packages/daedalus/src/root-test.ts"]],
  ["placement: every module folder realizes a view on main from its zone's folder, or is listed, and the list only shrinks (EE-354)", "node", daedalus.placement.argv],
  ["claims over the ClaimRefs port: a race one push wins, a retried take, the expiry job and failing closed (D11)", "node", ["packages/daedalus/scripts/claims-test.ts"]],
  ["claims: a skeleton whose only failing nodes are its acceptance tests is open to claim (D11)", "node", ["packages/daedalus/scripts/claims-take-test.ts"]],
  ["claims: take --dry-run gives the take's verdict, writes no claim, and the preflight runs it on every open-build pull request (D11, EE-415)", "node", ["packages/daedalus/scripts/claims-dry-run-test.ts"]],
  ["the preflight: docs-only and dependency pins exempt, every gate read from main at the base, the build record from the head, a merge group read as one (EE-339); gates 4 to 6 read a build's spec (D11)", "node", ["packages/daedalus/scripts/preflight-test.ts"]],
  ["the preflight: a build record the change only moves between the two build folders is the same build, not this change's (D11, EE-361)", "node", ["packages/daedalus/scripts/builds-moved-test.ts"]],
  ["the preflight: doc-claims.lock.json beside a new model is the one file a check writes, so it needs no build spec, and a page under docs/reference is docs like the rest of docs/ (D11, EE-361)", "node", ["packages/daedalus/scripts/preflight-lock-test.ts"]],
  ["the preflight: a build that only shrinks shrink-only lists needs no build spec (D11)", "node", ["packages/daedalus/scripts/preflight-shrink-test.ts"]],
  ["shrink-only baselines: one registry with each check and fix target, none unregistered or grown, and shrink work needs no build record (EE-409)", "node", ["packages/daedalus/scripts/preflight-baselines-test.ts"]],
  ["the preflight: gate 6 counts a frozen file as the builder's edit only when the head differs from the skeleton and from main (D11)", "node", ["packages/daedalus/scripts/preflight-frozen-test.ts"]],
  ["the work list: only checkable builds, ordered by how many views depend on what they realize (Torian 2026-12-17 18:35Z)", "node", ["packages/daedalus/scripts/claims-rank-test.ts"]],
  ["claim gates: a build is claimable only with a complete spec, and a builder's pull request never changes design files (Torian 2026-12-17 18:35Z)", "node", ["packages/daedalus/scripts/claims-spec-test.ts"]],
  ["the context pack: a builder reads only what its build record names, and a pack that misses an entry or passes 40,000 tokens keeps its build from being claimed (EE-415)", "node", ["packages/daedalus/scripts/context-pack-test.ts"]],
  ["the token line: a builder pull request names the tokens it read and wrote, advisory until 2026-12-24 (EE-417)", "node", ["packages/daedalus/scripts/token-line-test.ts"]],
  ["context budgets: AGENTS.md 12 KB, a view README 32 KB, a skill 8 KB, and today's oversized files only shrink (EE-416)", "node", ["packages/daedalus/src/checks/check-context-budgets.ts"]],
  ["context budget check: each rule breaks on a copy (EE-416)", "node", ["packages/daedalus/src/checks/check-context-budgets-test.ts"]],
  ["verifier notes: a PASS+NOTES verdict is filed as an issue owned by the author, so notes outlive the merge (gaps-first item 8)", "node", ["packages/daedalus/scripts/ship/verifier-notes-test.ts"]],
  ["claims hardening: the preflight workflow checks claims on open-build pull requests, and a scheduled job expires stale claims (gaps-first item 6)", "node", ["packages/daedalus/scripts/claims-ci-test.ts"]],
  ["claims hardening: the claim check step gives gh api a token", "node", ["packages/daedalus/scripts/claims-ci-token-test.ts"]],
  ["contact details never enter a box: no record schema could hold one beyond the shrink-only list (EE-412)", "node", ["packages/daedalus/src/checks/check-contact-details-test.ts"]],
  ["the builder queue: open builds with their claims, then the shrink-only lists with the check that decides each (gaps-first item 5)", "node", ["packages/daedalus/scripts/claims-queue-test.ts"]],
  ["the preflight: a build whose kind contracts or models main changed after its skeleton reads re-cut needed and is not claimable (D11)", "node", ["packages/daedalus/scripts/preflight-drift-test.ts"]],
  ["the preflight on a merge group: the queue squashes, so the pull request's head proves the skeleton when every file it changes lands whole (D11, EE-339)", "node", ["packages/daedalus/scripts/preflight-merge-queue-test.ts"]],
  ["the pinned TLC runner: an exit status is holds, breaks or cannot run, and each config finds its module (D11 gate 4)", "node", ["packages/daedalus/scripts/tla-test.ts"]],
  ["the build kit's release pin names a released version, no newer than the package (EE-359)", "node", ["packages/daedalus/src/testing/release-pin-test.ts"]],
  ["the build kit's testing phase: a case is judged by its verdict and the finding it must print, TLC's output reads as the rule it broke, the corpus covers every check and model or lists it in a shrink-only baseline, a health run is due nightly or on the 20th merge, and one issue per check that did not fire (EE-359, HealthRun.tla)", "node", ["packages/daedalus/src/testing/testing-test.ts"]],
  ["the build kit's canary: every case of packages/daedalus/corpus reaches its verdict on this checkout, known-good past pull requests pass, known-bad ones and the models' bug configs fail with the finding they name (EE-359)", "node", daedalus.canary.argv],
  ["the build kit's pin: which Daedalus check a pull request runs from the released kit and which from the branch under test, with no checkout, no release pinned, a pin older than the check and a pin that holds it (EE-371, Inherit.tla)", "node", ["packages/daedalus/src/testing/kit-test.ts"]],
  ["the README template is in the build kit: it sits at packages/daedalus/readme-template.md, not under docs/, it carries the README shape, and the docs that send a writer to it name its new path (EE-359, EE-361)", "node", ["packages/daedalus/src/template-placed-test.ts"]],
  ["the model port and its one adapter: where the reasoning loop asks a model, with a stand-in HTTP client", "node", ["packages/naive/src/core/effect/model-test.ts"]],
  ["the one field path grammar: what the parser takes and refuses, what a path reads, and a list never crossed by a field step (EE-300)", "node", ["packages/naive/src/core/field-path-test.ts"]],
  ["log sync between working copies: the host re-chains a copy's lines, a pull imports another copy's lines once, an edited block is refused", "node", ["packages/naive/src/core/log-sync-test.ts"]],
  ["exercised: a record type by one example that passes its schema, a program by saved answers that replay it", "node", ["packages/naive/src/engine/anatomy/exercised-test.ts"]],
  ["copy element kind over every state, event and actor, and the Copy.tla rules and bug paths (EE-216, EE-300)", "node", ["packages/naive/src/engine/kinds/copy-element-test.ts"]],
  ["loop occurrence kind over every state and event, and the Loop.cfg bug path: an occurrence is never started twice on one answer (EE-183, EE-300)", "node", ["packages/naive/src/engine/kinds/loop-occurrence-test.ts"]],
  ["reasoning-loop kind: the table of Naive's own agent loop against the four invariants of Reason.tla", "node", ["packages/naive/src/engine/kinds/reasoning-loop-test.ts"]],
  ["the loop's watch journal: read back, kept position, and recovery of a start a stopped tick left behind (EE-183)", "node", ["packages/naive/src/engine/loop-journal-test.ts"]],
  ["the site's words before the site: gap report, one decision per element, a person's choice writes the record, the copy gate (EE-216)", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/copy-test.ts"]],
  ["the record type catalog's pure rules: the schema, the data-model entry, the merge and each refusal", "node", ["packages/naive/src/records/record-catalog-test.ts"]],
  ["the registry check: a new file a registry must cover fails until the registry names it, by path, by file name or by the registry's own checker (D11, EE-346)", "node", ["packages/daedalus/scripts/check-registries-test.ts"]],
  ["the decision log: composed from one file per decision, sorted by id with the schema's key order, the combined file refused, and a misnamed file, a shared id and a file that is not an object refused", "node", ["packages/daedalus/scripts/decisions-test.ts"]],
  ["split-ledgers converts a branch's combined ledger into one file per item and leaves the composed bytes equal to that ledger", "node", ["packages/daedalus/scripts/split-ledgers-test.ts"]],
  ["data packages and raw: examples", "node", ["packages/naive/src/checks/check-data-packages.ts", "packages/naive/src/records/examples/workspace"]],
  ["data packages and raw (sensitive streams, originals, idea citations)", "node", ["packages/naive/src/engine/data-packages-test.ts"]],
  ["design additions (use model, gate, uncertain)", "node", ["packages/naive/src/interfaces/tests/design-additions-test.ts"]],
  ["naive port (a project in, files as they are, read-only)", "node", ["packages/naive/src/engine/port-test.ts"]],
  ["naive migrate (a project rewritten as records, decided by a person; stand-in agent)", "node", ["packages/naive/src/engine/migrate-test.ts"]],
  ["releases: naive build and naive start (frozen records, live holes, cover card, export)", "node", ["packages/naive/src/engine/releases-test.ts"]],
  ["caching: record and judgment caches, lifetimes, per-action memo", "node", ["packages/naive/src/interfaces/tests/caching-test.ts"]],
  ["freshness: revalidate records by time and on demand", "node", ["packages/naive/src/interfaces/tests/freshness-test.ts"]],
  ["the venture development lifecycle: phases, gates, exit criteria met by a person", "node", ["packages/naive/src/engine/lifecycle-test.ts"]],
  ["artifacts: views name their records, stale when one changes", "node", ["packages/naive/src/engine/artifacts-test.ts"]],
  ["context: header first, session layouts, prefetch, context budget, agent vitals", "node", ["packages/naive/src/interfaces/context-test.ts"]],
  ["model steps: use model, judgments, kit boundaries, uncertain routing", "node", ["packages/naive/src/interfaces/tests/model-steps-test.ts"]],
  ["the gate: naive.config.json, one gate per venture, who is acting", "node", ["packages/naive/src/interfaces/tests/gate-test.ts"]],
  ["task routing rule 1 on the judge: labels at the line, a possible one-way door to a person, no judge says so (EE-257)", "node", ["packages/naive/src/interfaces/tests/classify-task-test.ts"]],
  ["guardrails on untrusted text: raw sources, remote signals, sync pulls, site pages and migrate, code only with no judge (EE-259)", "node", ["packages/naive/src/interfaces/tests/guardrails-test.ts"]],
  ["the independent write check: the judge's confidence before the gate, never a person's write (EE-257)", "node", ["packages/naive/src/interfaces/tests/write-check-test.ts"]],
  ["a decision under a renamed route still locks what it unlocks; product-exists holds an agent's product card", "node", ["packages/naive/src/interfaces/tests/product-lock-test.ts"]],
  ["check-records: one business's records against their schemas, the done criterion records-valid", "node", ["packages/naive/src/checks/check-records-test.ts"]],
  ["a person withdraws a decision as a duplicate of another (EE-185)", "node", ["packages/naive/src/interfaces/tests/decision-withdraw-test.ts"]],
  ["two people working one decision at once: a stale door or merge writes nothing, a crashed merge converges", "node", ["packages/naive/src/interfaces/tests/decision-race-test.ts"]],
  ["one CLI: naive new, and every record command through naive", "node", ["packages/naive/src/interfaces/tests/naive-cli-test.ts"]],
  ["naive api: the HTTP API started as a harness keeps the capability route lock", "node", ["packages/naive/src/interfaces/tests/naive-api-test.ts"]],
  ["the HTTP API's OpenAPI 3.1 contract: every schema a component, every served route's verbs, every $ref resolves, served at /openapi.json and printed by naive openapi", "node", ["packages/naive/src/interfaces/tests/openapi-test.ts"]],
  ["records as tables: columns from a record schema, rows filtered, searched, sorted and paged, and the API's schema and rows endpoints on a real venture", "node", ["packages/naive/src/interfaces/tests/tables-test.ts"]],
  ["derived read routes: operations/skipped, it/languages, it/languages/score, documents/audiences, strategy/goal-tree and strategy/goal-history/[id] answer through the router and write nothing, and a command route ending in [id] hands the id to its script", "node", ["packages/naive/src/interfaces/tests/derived-routes-test.ts"]],
  ["saved view rows: GET /ventures/<venture>/views/<id>/rows answers with the view's filter, sort and fields, takes paging, search and extra filters from the query, refuses a view that fails its schema or does not fit its record type with 422 and its problems, and a missing view with 404", "node", ["packages/naive/src/interfaces/tests/views-rows-test.ts"]],
  ["saved view drafting: the prompt holds the columns, the saved-view schema and the request and no record; POST /ventures/<venture>/views/draft answers with the prompt and no harness, with a stand-in harness's view and its problems (a field the record type lacks, a schema line), a 502 for no JSON, and writes nothing", "node", ["packages/naive/src/interfaces/tests/view-draft-test.ts"]],
  ["naive agent: list, brief and run an agent from the terminal", "node", ["packages/naive/src/interfaces/tests/naive-agent-test.ts"]],
  ["the setup page (people, sources of truth, the docket, a discovery goal)", "node", ["packages/naive/src/interfaces/dev/test.ts"]],
  ["naive workspace init and rename, and the clock", "node", ["packages/naive/src/engine/workspace-init-test.ts"]],
  ["the Claude Code plugin (manifest, skills, MCP server outside a venture, marketplaces)", "node", ["packages/naive/src/interfaces/plugin-test.ts"]],
  ["the compiled package's build: what is compiled, .ts paths renamed to .js, a relative import that names no file refused (EE-159)", "node", ["packages/daedalus/scripts/build-test.ts"]],
  ["create-venture and the naive commands (Chapter 1: generator, dev, check, info, upgrade)", "node", ["packages/create-venture/test.ts"]],
  ["venture mode: observed or run on venture.json, absence unknown (EE-193)", "node", ["packages/naive/src/engine/venture-mode-test.ts"]],
  ["the Effect pin a venture shares with Naive (EE-161)", "node", ["packages/naive/src/engine/effect-pin-test.ts"]],
  ["durable handoffs: a run killed inside a criterion resumes without rerunning the ones before (EE-161)", "node", ["packages/naive/src/interfaces/tests/durable-handoff-test.ts"]],
  ["durable triggers: a runner killed after its route call landed does not call it again; each trigger runs once per event (EE-161)", "node", ["packages/naive/src/interfaces/tests/durable-triggers-test.ts"]],
  ["venture program behaviors: naive run and effect done-criteria (EE-161, Gherkin scenarios)", "node", ["packages/naive/src/engine/bdd.ts", "packages/naive/src/engine/features/venture-programs.feature"]],
  ["setup in the model's harness (state and artifact over MCP, relayed answers the founder confirms)", "node", ["packages/naive/src/interfaces/tests/setup-test.ts"]],
  ["writes, reads and boundaries: the call wrapper, containment, private folders", "node", ["packages/naive/src/router/writes-test.ts"]],
  ["router write steps as Effects: the schema check through RecordValidator, the gate through Gate, each replaced by a provided service", "node", ["packages/naive/src/router/write-effects-test.ts"]],
  ["the reference library: the CSV parser, an import writing parties through writeRecordEffect and rows through the LibraryStore port to the SQLite store, full-text search, the data room and its gaps, and the /library endpoints answering from any store provided (EE-285)", "node", ["packages/naive/src/interfaces/tests/library-test.ts"]],
  ["the pattern library route: the whole library, one catalog and one block with the blocks that require it, a reference that names nothing, and strategy/target/patterns through the router (EE-268)", "node", ["packages/naive/src/interfaces/tests/pattern-library-test.ts"]],
  ["blob store and as-of reads: each write's blob, the content at t and nothing later, null before the first write, one blob for the same content", "node", ["packages/naive/src/interfaces/tests/as-of-test.ts"]],
  ["researcher read clamp: reads, lists, views and agent files as of the cut and nothing later, no late signal, no read without a cut, no live action, writes not clamped, nothing under _eval/", "node", ["packages/naive/src/interfaces/tests/reads-as-of-test.ts"]],
  ["spend register: finance/spend/[id] is written only by finance-agent or a person (any other role is refused, one the team plan widens included), the template's access matrix masters each field once and check-sources refuses a tie on a register field, and founder-to-finance-agent holds the register's classes", "node", ["packages/naive/src/interfaces/tests/spend-register-test.ts"]],