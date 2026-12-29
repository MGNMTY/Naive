// Runs every test and check in the repository and reports each one (EE-017).
//
//   node test.ts
//   node test.ts --shard 2/8    # one eighth of the steps, as CI runs them in the merge queue
//   node test.ts --shard 1/2 --plan <file>   # half of the steps a pull request touches, as CI runs them on a push (EE-515)
//   node test.ts --shard 2/8 --list          # print the steps, and run nothing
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
import { readFileSync, writeFileSync } from "node:fs";
import { SHARD_SECONDS } from "./packages/daedalus/src/testing/shard-seconds.ts";

export { SHARD_SECONDS };
import { availableParallelism } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { branchCanaryRuns, kitRun, type KitRun } from "./packages/daedalus/src/testing/kit.ts";

const root = new URL(".", import.meta.url).pathname;

/** Resolves the pinned Daedalus version: prefers daedalusVersion in daedalus.manifest.json, falling back to company/daedalus.json (EE-478). */
const pinnedVersion = (): string | null => {
  const semver = /^\d+\.\d+\.\d+$/;
  try {
    const manifest = JSON.parse(readFileSync(join(root, "daedalus.manifest.json"), "utf8")) as { daedalusVersion?: unknown };
    if (typeof manifest.daedalusVersion === "string" && semver.test(manifest.daedalusVersion)) return manifest.daedalusVersion;
  } catch { /* fall through to legacy pin */ }
  try {
    const legacy = JSON.parse(readFileSync(join(root, "company/daedalus.json"), "utf8")) as { version?: unknown };
    return typeof legacy.version === "string" && semver.test(legacy.version) ? legacy.version : null;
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
/** `ended` says how a step that failed came to its end, when that isn't plain from what it printed. */
export type Result = { ok: boolean, output: string, ms: number, ended?: string };

export const steps: Step[] = [
  ["schema records are valid (validate.ts)", "node", ["packages/naive/src/records/validate.ts"]],
  ["validate.ts agrees with Python's jsonschema: same verdicts and failing paths on every record and its mutants", "node", ["packages/naive/src/records/validate-test.ts"]],
  ["validate.ts on a record in draft: a missing required field is still to fill and every other error fails, on small schemas and on one example of every record type (EE-496)", "node", ["packages/naive/src/records/validate-draft-test.ts"]],
  ["every element declaration as nodes on the machine: each slot's tag read back through the slot kind's table, a level 1 slot a proof claims reads declared, and all 2,018 elements and their slots get a state (B1, D2)", "node", ["packages/naive/src/functions/metamodel/element-nodes-test.ts"]],
  ["the level limits (B1): the table equals the levels view's two tables, a compute, compile or judge step by an engine the table does not allow fails, and a level's limits print from the table", "node", ["packages/naive/src/functions/metamodel/level-limits-test.ts"]],
  ["the explicit element metamodel: a full element decodes, holes are counted, and each output-type rule (one type per step, grant down, union up) has a passing and a failing case", "node", ["packages/naive/src/functions/metamodel/element-test.ts"]],
  ["program facts from handles: a record type a program writes or requires becomes its route from the route table, a required process becomes its program key, and a view of a route never stands for the type (EE-483)", "node", ["packages/naive/src/engine/program/facts-test.ts"]],
  ["a process waits only for the records it reads: no program waits for another without naming the law or the decision that wants it, and an activity looks for each record it cannot do without (EE-604)", "node", ["packages/naive/src/engine/program/waits-test.ts"]],
  ["a computation: its function is typed against the record types it reads and runs on their values, its sources are listed in order, and one that reads nothing or says nothing has a problem (the output types view)", "node", ["packages/naive/src/records/computation-test.ts"]],
  ["the slots a rule works out (EE-483): each rule on a small tree and over every element, a group's contract computed and never copied, a computation of another function found by code, and one owed name saying one thing everywhere", "node", ["packages/naive/src/functions/metamodel/derivations-test.ts"]],
  ["the rewritten element (EE-483): no name or definition is stored, code prints both from the slots, the comment above each rewritten element and the file of definitions hold exactly what the slots print, a rewritten element fills its template, and every head noun template is keyed to a noun of the ontology", "node", ["packages/naive/src/functions/metamodel/rewritten-test.ts"]],
  ["a computed output names its function: one that names none, a stored one that names one, a function owed as something else, a computed output of a stored record type and a wrong definition each fail (the output types view)", "node", ["packages/naive/src/functions/metamodel/computed-output-test.ts"]],
  ["elements: one Element per element of pcf.json and the business, APQC's words verbatim, the output-type rules hold, holes never past the baseline (check-pcf-elements.ts)", "node", ["packages/naive/src/checks/check-pcf-elements.ts"]],
  ["check-pcf-elements: each rule fails on a broken copy (a missing, doubled or unknown element, reworded APQC words, a value outside the metamodel, a broken output-type rule, holes past the baseline)", "node", ["packages/naive/src/checks/check-pcf-elements-test.ts"]],
  ["element imports: an element module imports its own function's handles, another function's only at level 1, and the full module of its parent alone; names across functions below level 1 never past the baseline (check-element-imports.ts, EE-483)", "node", ["packages/naive/src/checks/check-element-imports.ts"]],
  ["check-element-imports: each rule fails on a broken copy (a sibling's, a child's or another function's full module, any other import, one more name across functions than the baseline), and the baseline holds today's counts exactly", "node", ["packages/naive/src/checks/check-element-imports-test.ts"]],
  ["string references: the places that still name a thing by a string (what programs write and require, roles and control references in element modules, record fields no check resolves) never past the baseline (check-string-references.ts, EE-483)", "node", ["packages/naive/src/checks/check-string-references.ts"]],
  ["check-string-references: handles and titles count none, each string kind counts one, one more of any kind than the baseline fails, and the baseline holds today's counts exactly", "node", ["packages/naive/src/checks/check-string-references-test.ts"]],
  ["record references: every reference the example businesses make points at a record that is there, or is listed in record-references.json, which only shrinks (check-record-references.ts)", "node", ["packages/naive/src/checks/check-record-references.ts"]],
  ["check-record-references: for every reference that names the check, a value that points at nothing is caught and one that points at a record passes, taken from the data model and the schemas; a type in another system and a reference nothing resolves are said, never passed", "node", ["packages/naive/src/checks/check-record-references-test.ts"]],
  ["check-record-references by place: the same business gives the same words in a folder and in a real Postgres; a record taken back, a waiting draft and another business's record are not held; a type the person may not read is said to be unseen, never missing; a nested business is never read as its parent's (EE-546)", "node", ["packages/naive/src/checks/check-record-references-places-test.ts"]],
  ["program places: a record type a program's guards, checks and tasks name is an imported type; the routes still written as strings are listed by process and place, never more (check-program-places.ts, EE-483)", "node", ["packages/naive/src/checks/check-program-places.ts"]],
  ["check-program-places: the string pull request 1458 wrote fails and names the type to import, a constant hides nothing, a one-word route counts only where a place goes, fixing one string makes no room for another, and a file's move keeps its entries", "node", ["packages/naive/src/checks/check-program-places-test.ts"]],
  ["request names: a request a function raises is named after the record wanted and what it is about, by requestIdFor, never by a model; the other names are listed by process, never more (check-request-names.ts, EE-609)", "node", ["packages/naive/src/checks/check-request-names.ts"]],
  ["check-request-names: a name made from the asker, a count or a helper is found with its file and line, one a model chooses is found by its task, requestIdFor's own is not, mending one makes no room for another, and Strategy 1.1.5 names its request after the deal", "node", ["packages/naive/src/checks/check-request-names-test.ts"]],
  ["unread fields: every field an element or a program states is read by code that runs, found with the TypeScript checker, or is listed by name, never more (check-unread-fields.ts, EE-483)", "node", ["packages/naive/src/checks/check-unread-fields.ts"]],
  ["check-unread-fields: a verb nothing runs fails and is named, a field of the same name on another type is no reader, a loop over every slot reads none, a value handed on under a narrower type is followed, and one field leaving the list makes no room for another", "node", ["packages/naive/src/checks/check-unread-fields-test.ts"]],
  ["owed names: every name an element or a program uses for a thing with no module yet is counted by kind and function in owed-names.json, and one whose module exists, one owed as two kinds or a stale count fails (check-owed-names.ts, EE-483)", "node", ["packages/naive/src/checks/check-owed-names.ts", "packages/naive/src/functions", "packages/naive/src/records/types"]],
  ["process contracts (EE-483, build process-contracts): every process makes and reads what its table on the function view says, states its five slots, and its activities and tasks name only what it has", "node", ["packages/naive/src/checks/check-process-contracts-test.ts", "packages/naive/src/functions/", "docs/master/"]],
  ["check-owed-names: an owed name is found in every slot and in a program, each rule fails on a broken copy (a module that exists, two kinds, a stale count), a derived record type and its computation may share a name, and the shipped report is today's", "node", ["packages/naive/src/checks/check-owed-names-test.ts"]],
  ["source roles: every record type declares of record or mirrored in the data model, or is listed in source-roles.json, which only shrinks (check-source-roles.ts, EE-390)", "node", ["packages/naive/src/checks/check-source-roles.ts"]],
  ["check-source-roles: each rule fails on a copy (a new type not declared, a listed type that declares, an unknown or doubled entry, a wrong key, an unknown role), a catalog entry's role reaches the data model, and the real list agrees", "node", ["packages/naive/src/checks/check-source-roles-test.ts"]],
  ["programs: one program per level 3 process, activities and tasks match the element tree or are numbered parent.N, every code step attached once or waiting, holes never past the baseline (check-programs.ts)", "node", ["packages/naive/src/checks/check-programs.ts"]],
  ["a program and its element agree both ways: a read or a write outside the element's contract, a place with no record type, and, once no hole is left, a stored output no task writes and an input nothing reads each fail (EE-338)", "node", ["packages/naive/src/checks/check-program-contract-test.ts"]],
  ["check-programs: each rule fails on a broken copy (a missing or doubled program, an activity or task off the tree, a code step attached nowhere, twice or while waiting, holes past the baseline)", "node", ["packages/naive/src/checks/check-programs-test.ts"]],
  ["typed triggers and trigger cycles: a record-state trigger names its record type by handle, and record-state triggers that start each other in a loop with no schedule or person step between are refused (B15 8.3, TriggerCycle.tla)", "node", ["packages/naive/src/checks/check-programs-triggers-test.ts"]],
  ["the union loop check: a loop across record-state, request and stale edges is refused with each edge's kind named, and a schedule or a person step breaks it (EE-484 AE-1, ActionEffects.tla)", "node", ["packages/naive/src/checks/check-programs-union-test.ts"]],
  ["the fan-out cap and the unordered writers check: an action that starts more runs than the cap is refused, and so are two programs one action starts that write one record type with no declared order and no distinct keys (EE-484 AE-2 and AE-3, FanOut.tla)", "node", ["packages/naive/src/checks/check-programs-fan-out-test.ts"]],
  ["listed writes and the fields a trigger waits for: a type a program only lists does not clash with a program that names its records and sets off no trigger that waits for a field, and as soon as a task writes it the same pair and the same loop are refused (B15 AE-1 and AE-3)", "node", ["packages/naive/src/checks/check-programs-listed-writes-test.ts"]],
  ["a record a person's yes also writes: the checks over the programs read it by its own act, so its names, its fields and whether it is made or changed count for that record and not for the one the person was asked about (B15 AE-3)", "node", ["packages/naive/src/checks/check-programs-second-record-test.ts"]],
  ["the limit on what one action starts counts new runs, and a program that only reads what was written gets none, though the loop check and the check for two writers still look at it (B15 AE-2)", "node", ["packages/naive/src/checks/check-programs-real-starts-test.ts"]],
  ["two programs one action starts may write one record type when every write of both names what it does and no field is changed by both; a shared field or a write that names nothing is refused (B15 AE-3)", "node", ["packages/naive/src/checks/check-programs-shared-record-test.ts"]],
  ["two processes may change one field only where a person answers for both; one a model or code changes belongs to one (EE-618)", "node", ["packages/naive/src/checks/check-programs-two-askers-test.ts"]],
  ["a process counts as writing a record type beside another only where one of its steps writes it (EE-617)", "node", ["packages/naive/src/checks/check-programs-listed-is-no-write-test.ts"]],
  ["a process that writes a record type only by checking its sources counts as writing it (EE-617)", "node", ["packages/naive/src/checks/check-programs-sources-write-test.ts"]],
  ["element folders (EE-538): every element has one element.ts in its own folder that describes no other element, and no folder keeps one kind of file for every element", "node", ["packages/naive/importers/element-folders-test.ts"]],
  ["programs are generated: every level 3 process has its module, and the 13 indexes and functions/programs.ts are as the generator writes them", "node", ["packages/naive/importers/generate-programs.ts", "--check"]],
  ["program metamodel: the step grammar per task kind, guards and exit checks, the activity's derived state, holes and owned-field merges", "node", ["packages/naive/src/engine/program/program-test.ts"]],
  ["request ids: no two wants share a name, a name says what it wants, a person is no subject, and a person who states a missing record answers the requests it answers and no other", "node", ["packages/naive/src/engine/program/request-id-test.ts"]],
  ["the name of a request for something that falls due again: it carries its due day, so each time is asked about, and a record a person states does not answer it (EE-600)", "node", ["packages/naive/src/engine/program/request-due-test.ts"]],
  ["importing a record: a present one comes with its version, a missing required one fails RecordMissing and raises or joins the one request for its type through the door, a missing optional one is none", "node", ["packages/naive/src/engine/program/import-test.ts"]],
  ["requirement cycles: elements that wait on each other's outputs are found statically, and the shipped elements have none", "node", ["packages/naive/src/checks/check-requirements-test.ts"]],
  ["requirement cycles in the shipped elements: none (check-requirements.ts, EE-345)", "node", ["packages/naive/src/checks/check-requirements.ts"]],
  ["program sources: the reader takes public http(s) pages only, refuses every local, private, link-local and metadata address by name or literal, and refuses a local URL before any request", "node", ["packages/naive/src/engine/program/sources-test.ts"]],
  ["program runner: no activity opens before its inputs, an unmet activity goes back with the reason, a refused draft is asked for again, used-up tries wait on a person who ends the run, every write through the door", "node", ["packages/naive/src/engine/program/run-test.ts"]],
  ["two processes that write one record whole: the later one is told the record changed since it read it, reads again and both changes stand, and a write that names the version it read is refused once the record moved", "node", ["packages/naive/src/engine/program/two-runs-test.ts"]],
  ["programs on every layout: a record written through the door is found by a prerequisite, an entry guard, a task, an exit check and an import (runner-reads-by-layout)", "node", ["packages/naive/src/interfaces/tests/program-layout-test.ts"]],
  ["the framework's readers on every layout: workers, retirements, metrics, the anatomy, glossaries, meetings, need-now, time to ready and the rest find the same records (runner-reads-by-layout)", "node", ["packages/naive/src/engine/layout-readers-test.ts"]],
  ["run version pinning (B1 R5, vp-design.cfg): a budget schema v1 to v2 migration while a Finance 9.2.1 run waits, the door migrating a pinned v1 run write with basedOn preserved, retire refused while a live run pins v1, and derived cache keys carrying the module code hash", "node", ["packages/naive/src/engine/program/version-pin-test.ts"]],
  ["door migration wiring (B1 R5, build spec b1-wire-door-migration): the run start pins the run to the record schema version, the door migrates a write from a run pinned to an old version before storing with basedOn kept, and a retire is refused while a live run pins the old version", "node", ["packages/naive/src/engine/program/door-migration-test.ts"]],
  ["program held drafts: a write the door holds is put to a person, their yes makes it live and their no ends the draft", "node", ["packages/naive/src/engine/program/held-test.ts"]],
  ["program held chain (B15 8.13, hc-design.cfg): later tasks build on the run's own held draft, what they build waits and goes live or is taken back with it, a person is asked once, no check counts it, and a killed run ends the same", "node", ["packages/naive/src/engine/program/held-chain-test.ts"]],
  ["program gated writes: an activity that writes what only a person may let through asks for their yes once, and not whether to try again (B15 8.13)", "node", ["packages/naive/src/engine/program/gated-writes-test.ts"]],
  ["a person's question in a program run says what each record is, a yes the task refuses is asked again with the reason, and code adds its fields to a checked draft", "node", ["packages/naive/src/engine/program/person-yes-test.ts"]],
  ["a person's answer in a program run: the question shows the record, the answer is judged and dated on the day it is given, a yes that cannot stand is sent back with the reason, and a draft is found on every folder layout", "node", ["packages/naive/src/engine/program/person-answer-test.ts"]],
  ["program drafts: a program works on a proposed record of a decision class live, and is held once it moves it past proposed, a person has acted on it or anything else holds it", "node", ["packages/naive/src/engine/program/program-draft-test.ts"]],
  ["program draft doors: only the program runner passes a decision class on a proposed record; an agent, a kit, a batch, MCP, HTTP, the agent filesystem and the CLI are held whatever they say they are", "node", ["packages/naive/src/interfaces/tests/program-draft-doors-test.ts"]],
  ["a program reads a view of venture.json (strategy/core) as one record with the view's own fields, an import finds the same one, and a business that has said none of it has no such record", "node", ["packages/naive/src/engine/program/venture-view-test.ts"]],
  ["program sources: a task that hashes what a record cites writes only the field it owns", "node", ["packages/naive/src/engine/program/sources-act-test.ts"]],
  ["program call: one task runs on its own for the record it creates, and nothing else of its process runs", "node", ["packages/naive/src/engine/program/call-test.ts"]],
  ["a run looks once more, before it says done, for records that came since it read, and asks a person, or a model that is asked record by record, about those alone", "node", ["packages/naive/src/engine/program/look-again-test.ts"]],
  ["the last look of a task that reads back only its own process's records passes over one another process made", "node", ["packages/naive/src/engine/program/look-again-own-test.ts"]],
  ["a model that labels or judges each record is asked only about the one that appeared when a run goes back for it, and a judge also about one that changed", "node", ["packages/naive/src/engine/program/look-again-label-test.ts"]],
  ["a new record a person was asked about is not written again by the model when a run goes back for another one that appeared", "node", ["packages/naive/src/engine/program/look-again-kept-test.ts"]],
  ["two processes ask a person about one field: the second question is put again by what stands now, and no answer is dropped (EE-618)", "node", ["packages/naive/src/engine/program/two-askers-test.ts"]],
  ["two processes ask a person for a plain yes that sets one field: the second is asked again when the first set something else (EE-618)", "node", ["packages/naive/src/engine/program/two-askers-yes-test.ts"]],
  ["the second of two processes that change different fields of one record keeps what the first wrote (EE-608)", "node", ["packages/naive/src/engine/program/shared-record-second-writer-test.ts"]],
  ["a no that writes a field another process changed after it was asked is put again, and is not written over it unseen (EE-618)", "node", ["packages/naive/src/engine/program/two-askers-no-test.ts"]],
  ["a person step without an act is not asked again about a record they said no to when a run goes back (EE-606)", "node", ["packages/naive/src/engine/program/look-again-no-act-test.ts"]],
  ["program compute effects: a task whose rule is an Effect runs inside the run, and one that fails writes nothing and gives its reason (EE-542)", "node", ["packages/naive/src/engine/program/compute-effect-test.ts"]],
  ["program compute effects, worked out again: a rule that is an Effect runs again when what it rests on changed, and one that fails then leaves nothing to say yes to (EE-542, EE-582)", "node", ["packages/naive/src/engine/program/compute-effect-again-test.ts"]],
  ["program ask first: a new record that lacks what only a person can say is asked about before it is written, and a no leaves none", "node", ["packages/naive/src/engine/program/ask-first-test.ts"]],
  ["program behind: a run is told which of its process's records rest on an older input, and nothing is written because of it (B15 8.2)", "node", ["packages/naive/src/engine/program/behind-test.ts"]],
  ["a question about a missing record names what the waiting work checks in it, and an answer that would leave the work waiting is sent back once with the reason (RL-15)", "node", ["packages/naive/src/engine/program/looked-at-test.ts"]],
  ["two processes that lack one record and check different things in it get one question that asks for both, and a question each only where no one value suits both (EE-544, RL-15)", "node", ["packages/naive/src/engine/program/shared-checks-test.ts"]],
  ["program ask first, several at once: one answer speaks for the records it names, and what is worked out again is asked about anew (EE-582)", "node", ["packages/naive/src/engine/program/ask-first-several-test.ts"]],
  ["a program run out of tries goes on once a person writes the record by hand, tries once for each thing a person does, and is never woken by another run's write", "node", ["packages/naive/src/engine/program/out-of-tries-test.ts"]],
  ["the subject of a run: what belongs to it, when it has ended and which activities a run owes", "node", ["packages/naive/src/engine/program/subject-test.ts"]],
  ["program run total: a run that finished, ended or stopped says in one sentence what its answers used, and what is unknown is said", "node", ["packages/naive/src/engine/program/run-total-test.ts"]],
  ["program run cost: each answer of a model leaves one entry with the tokens the provider counted, before the answer is used and whatever happens to the run after it", "node", ["packages/naive/src/engine/program/run-cost-test.ts"]],
  ["program run crash: a run whose workflow fails drops its record schema pin and closes, and the next request starts a new run", "node", ["packages/naive/src/engine/program/run-crash-test.ts"]],
  ["schema migrations (B1 R5, vp-nomigration.cfg): a breaking schema change without a version bump or an unbroken v -> v + 1 migration chain is refused by checkSchemaCatalog, and an additive optional field passes", "node", ["packages/naive/src/records/schema-migrations-test.ts"]],
  ["record schema catalog (B1 R5): checkSchemaCatalog over the real record schemas against main's copies, findings outside the shrink-only baseline fail", "node", ["packages/naive/src/records/schema-catalog-check.ts", "packages/naive/src/records"]],
  ["record schema catalog check (B1 R5): frozen acceptance tests of b1-wire-schema-check, checkSchemaCatalog over the real record schemas against main's copies in test.ts and quick-check with a shrink-only baseline", "node", ["packages/naive/src/records/schema-catalog-check-test.ts"]],
  ["Strategy (APQC 1.0) level 1 contract (B1 open work 5, EE-481, level1.cfg): the 6 sourced slots are declared by pull request and never self-confirmed, confirmStrategyContract refuses an agent and admits only a person, a structural proof is refused on a level 1 slot, and the level 1 boundary holds against level 3 process inputs and outputs", "node", ["packages/naive/src/functions/strategy/level-1-contract-test.ts"]],
  ["Strategy 1.1.1's failure modes (B16 5.2, EE-345): no competitor found waits on a person, whose approval meets 1.1.1.1 graded lower, and a rejection leaves it unmet; an obligation or a possible infringement the judge names is unmet until a request for obligation or risk covers it; a cited page is hashed when first read, and one that changed or is gone leaves the claim unmet until it is drafted again", "node", ["packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program-test.ts"]],
  ["Strategy 1.1.5 run on an in-memory business (B15): a person is asked to pursue one deal and never two at once, a deal pursued asks Finance once for the ownership record, a person who pursues none cancels every deal, and a diligence question with no finding stops the run before the decision", "node", ["packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/program-test.ts"]],
  ["Strategy 1.1 in the agreed element shape (EE-483, build strategy-1-1-elements): the rewritten elements print their pinned names and definitions, a slot is a hole only where listed, every value is a suggestion, programs 1.1.1 to 1.1.3 agree with their elements both ways, and what the exit checks of 1.1.2 and 1.1.3 refuse", "node", ["packages/naive/src/checks/check-programs-1-1-test.ts"]],
  ["the acts of Strategy 1.1.1 and 1.1.2 on a research synthesis and a pre-registration: a draft that is there already stands, only the fields a task fills are written, an approval changes the status alone, and each process writes only the syntheses it names", "node", ["packages/naive/src/checks/check-programs-1-1-acts-test.ts"]],
  ["The rest of Strategy 1.1 in the agreed element shape (EE-483, EE-495, build strategy-1-1-rest): the 32 elements act on admitted nouns with every part filled, print their name and definition, and leave no slot open without saying who owes it; programs 1.1.4 and 1.1.5 agree with their elements both ways, and what their exit checks refuse", "node", ["packages/naive/src/checks/check-strategy-1-1-rest-test.ts"]],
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
  ["recorded runs: a run speaks for the code it ran on until something it read changes, and never passes when no test did (EE-558)", "node", ["packages/daedalus/scripts/runs-test.ts"]],
  ["the state of a design's own requirements (EE-558): a stand-in never reads as real, a real service that gave nothing back proves nothing, and a receipt comes only from the run", "node", ["packages/daedalus/scripts/design-requirements-test.ts"]],
  ["the state of every requirement (EE-558): break the code and it changes by itself, put it back and it goes back, and a state written by hand is refused", "node", ["packages/daedalus/scripts/requirement-state-test.ts"]],
  ["the roadmap plan (EE-360): every bug path of docs/master/daedalus/models/roadmap-plan against the code, a seeded bad input per plan check, and the night of 2026-12-17 replayed with today's plan", "node", ["packages/daedalus/scripts/roadmap-state-plan-test.ts"]],
  ["the roadmap plan check judges what a branch changed, not what main gained since the branch left it (EE-360), on real git histories", "node", ["packages/daedalus/scripts/roadmap-state-behind-test.ts"]],
  ["the master roadmap's products, phases per product and exit rows (EE-418)", "node", ["packages/daedalus/scripts/roadmap-state-products-test.ts"]],
  ["master roadmap coverage: every view in one item and every build record listed, shrink-only (EE-418)", "node", ["packages/daedalus/scripts/roadmap-coverage-test.ts"]],
  ["master roadmap coverage check: the plan's misses only shrink (EE-418, EE-409)", "node", ["packages/daedalus/scripts/roadmap-coverage.ts"]],
  ["master roadmap rank: items in derived order from uses edges (EE-418)", "node", ["packages/daedalus/scripts/roadmap-rank-test.ts"]],
  ["master roadmap exit: a phase reads its exit rows (EE-418)", "node", ["packages/daedalus/scripts/roadmap-exit-test.ts"]],
  ["master roadmap index: the generated index and what waits on a person (EE-418)", "node", ["packages/daedalus/scripts/roadmap-index-test.ts"]],
  ["master roadmap index: an item reads done only when it says itself that its scope is built, never because its listed builds merged (D12, EE-360, EE-418)", "node", ["packages/daedalus/scripts/roadmap-index-done-test.ts"]],
  ["master roadmap index: docs/master/roadmap/README.md is committed as generated (EE-418)", "node", ["packages/daedalus/scripts/roadmap-index.ts", "--check"]],
  ["the tested-build gate (EE-509): a roadmap item whose only merged build lists no acceptance test reads building, the plan-counts bug path of docs/master/daedalus/models/roadmap-plan", "node", ["packages/daedalus/scripts/roadmap-state-tested-test.ts"]],
  ["the plan field (EE-509): the preflight fails a build that is not a plan and lists no acceptance test, and a plan that lists one", "node", ["packages/daedalus/scripts/preflight-plan-test.ts"]],
  ["the design field (EE-564): the preflight refuses a new build that names no design and gives no reason", "node", ["packages/daedalus/scripts/preflight-design-test.ts"]],
  ["the roadmap acceptance (EE-360): an item finished by a person's acceptance of an output that is not code, the accept-unanswered bug path of docs/master/daedalus/models/roadmap-plan, and today's bm-7 and bm-8", "node", ["packages/daedalus/scripts/roadmap-state-accept-test.ts"]],
  ["docs/reference/ROADMAP.md renders from the plan in docs/master/roadmap/ and is not committed (print it with node packages/daedalus/scripts/roadmap-state.ts --plan-chart)", "node", ["packages/daedalus/scripts/roadmap-state.ts", "--plan-chart", "--check"]],
  ["the edges Naive's hand-written kinds imply: each kind says what its nodes depend on or why they depend on nothing, and harm travels with no edge handed in (EE-501)", "node", ["packages/naive/src/engine/kinds/producers-test.ts"]],
  ["the noun kind: its table against the contract, the derived state, the five rules of models/noun over a catalog, the retiring change and the ontology split (EE-404, open build noun-kind)", "node", ["packages/naive/src/engine/kinds/noun-test.ts"]],
  ["the noun governance is admitted by EE-488 (build governance-noun): its text, its standard ISO 37000, the EE-095 verdict and the five rules of models/noun, run through the noun kind", "node", ["packages/naive/src/engine/kinds/noun-governance-test.ts"]],
  ["the twelve nouns Strategy 1.1 waits on are admitted by EE-495 (build strategy-nouns-admitted): each text, its standard, the EE-095 verdict and the five rules of models/noun over every head noun code cites, run through the noun kind", "node", ["packages/naive/src/functions/metamodel/strategy-nouns-test.ts"]],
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
  ["daedalus design shape: a design names only layers, aspects and questions that were decided on, and owes an answer to each question of each aspect of each place it touches (EE-556)", "node", ["packages/daedalus/src/standard/shape-test.ts"]],
  ["daedalus standards coverage: K1 to K4 break on an in-memory tree, and --fix only lowers (EE-403)", "node", ["packages/daedalus/src/standard/coverage-test.ts"]],
  ["a use is played as the person would: a command, a terminal that asks, a page, a Postgres row and a kill halfway, each once as it should go and once not (EE-557)", "node", ["packages/daedalus/src/groundwork/run-use-test.ts"]],
  ["a use is checked when it is loaded: a misspelled field or an unknown step is refused by name, so a use in the product needs no import from the build kit (EE-557, EE-420)", "node", ["packages/daedalus/src/groundwork/load-use-test.ts"]],
  ["a design's groundwork: each thing it owes is broken once, and the change that kept contact details is refused by EE-412, which nobody had named (EE-557)", "node", ["packages/daedalus/src/checks/check-groundwork-test.ts"]],
  ["groundwork: every design has running code, a finish line that failed, its layers, its earlier decisions and a recorded use, and the views with no running code are listed and only shrink (EE-557)", "node", ["packages/daedalus/src/checks/check-groundwork.ts"]],
  ["standards coverage: every element of each standard index is homed or listed in a list that only shrinks, and no record drops coverage unproven before a person signs off (EE-403)", "node", ["packages/daedalus/src/standard/coverage.ts"]],
  ["implementation research: the build method asks a person only about a sketch whose research is clean and current (EE-517)", "node", ["packages/daedalus/src/method/research-guard-test.ts"]],
  ["implementation research: each rule that holds a design back breaks on a copy (EE-517)", "node", ["packages/daedalus/src/research/practice-test.ts"]],
  ["implementation research: every view's research runs our code and leaves nothing open, or the view is in a list that only shrinks (EE-517)", "node", ["packages/daedalus/src/research/check-practices.ts"]],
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
  ["a baseline held entry by entry: an entry leaves or moves to a later list, and none joins in the place of one that left or moves back", "node", ["packages/daedalus/scripts/baseline-moves-test.ts"]],
  ["the preflight: gate 6 counts a frozen file as the builder's edit only when the head differs from the skeleton and from main (D11)", "node", ["packages/daedalus/scripts/preflight-frozen-test.ts"]],
  ["the preflight: an acceptance test is frozen though the spec does not list it, and a spec amended on its old agreement is not agreed (D11)", "node", ["packages/daedalus/scripts/preflight-agreed-test.ts"]],
  ["preflight --claims on two agents and a real git remote: it ends with a verdict, and only the holder of a build passes (D11)", "node", ["packages/daedalus/scripts/preflight-claims-test.ts"]],
  ["the preflight: gate 6 passes a frozen file main also changed only when it is the clean merge of the skeleton and main, so a loosened or dropped test and a settled conflict fail (D11)", "node", ["packages/daedalus/scripts/preflight-frozen-merge-test.ts"]],
  ["the preflight: a build corrects its own locked test only with a recorded correction: the file, the commit, what changed and an agreement of its own, and the difference is printed for the reviewer (D11)", "node", ["packages/daedalus/scripts/preflight-correction-test.ts"]],
  ["the preflight: a corrected locked test is read from the change's own head, also when the head is given by the name HEAD or not at all (D11)", "node", ["packages/daedalus/scripts/preflight-head-name-test.ts"]],
  ["the work list: only checkable builds, ordered by how many views depend on what they realize (Torian 2026-12-17 18:35Z)", "node", ["packages/daedalus/scripts/claims-rank-test.ts"]],
  ["claim gates: a build is claimable only with a complete spec, and a builder's pull request never changes design files (Torian 2026-12-17 18:35Z)", "node", ["packages/daedalus/scripts/claims-spec-test.ts"]],
  ["the context pack: a builder reads only what its build record names, and a pack that misses an entry or passes 40,000 tokens keeps its build from being claimed (EE-415)", "node", ["packages/daedalus/scripts/context-pack-test.ts"]],
  ["the token line: a builder pull request names the tokens it read and wrote, advisory until 2026-12-24 (EE-417)", "node", ["packages/daedalus/scripts/token-line-test.ts"]],
  ["context budgets: AGENTS.md 12 KB, a view README 32 KB, a skill 8 KB, and today's oversized files only shrink (EE-416)", "node", ["packages/daedalus/src/checks/check-context-budgets.ts"]],
  ["context budget check: each rule breaks on a copy (EE-416)", "node", ["packages/daedalus/src/checks/check-context-budgets-test.ts"]],
  ["the verifier passes only a change with nothing wrong and nothing unsettled: one doubt fails, and no workflow accepts a pass with notes", "node", ["packages/daedalus/scripts/ship/verifier-verdict-test.ts"]],
  ["the check on quoted messages: one changed word, an unopened message or no words of a person fails, and a verdict with only quotes left waits for the comparison whichever comes first (EE-661, Quotes.tla)", "node", ["packages/daedalus/scripts/ship/quotes-test.ts"]],
  ["the verifier leaves only a changed decision record to the check on quotes: a build record that names its agreement never waits, and a record that quotes a person always does (EE-661)", "node", ["packages/daedalus/scripts/ship/quotes-left-test.ts"]],
  ["before a push: a commit goes up to a ready pull request only with the gates and a reader passed on that commit and that text, and the gates are the ones GitHub runs (EE-763, BeforePush.tla)", "node", ["packages/daedalus/scripts/ship/before-push-test.ts"]],
  ["before a push: a pull request text that comes back with more blank lines in one place is the text that passed (EE-763)", "node", ["packages/daedalus/scripts/ship/before-push-text-test.ts"]],
  ["before a push: the closing lines that say Claude Code made a text make no other text (EE-763)", "node", ["packages/daedalus/scripts/ship/before-push-made-by-test.ts"]],
  ["before a push: a later reading is told that words which explain a fault are no repair of it (EE-763)", "node", ["packages/daedalus/scripts/ship/before-push-repairs-test.ts"]],
  ["before a push: the short steps that read what changed run here and the longer ones are counted, and the overlaps and lost sentences are asked for from a text GitHub does not hold yet (EE-763)", "node", ["packages/daedalus/scripts/ship/before-push-steps-test.ts"]],
  ["what is shown of a failed check: what it says is wrong, in its own words, and not what passed", "node", ["packages/daedalus/scripts/failed-lines-test.ts"]],
  ["the history of merged builds the verifier gets: every commit of the pull request a changed record names, read only, and a record's text never reaches a shell command", "node", ["packages/daedalus/scripts/ship/builds-history-test.ts"]],
  ["the check on quoted messages reads a choice on a card: only the option the person chose counts, and a card a Claude closed never does (EE-661)", "node", ["packages/daedalus/scripts/ship/quotes-card-test.ts"]],
  ["a verdict that waits for the quotes settles though GitHub shows a status late, and a refused quote never keeps a pass (EE-661, quotes/lateread.cfg)", "node", ["packages/daedalus/scripts/ship/quotes-late-read-test.ts"]],
  ["main tests once: a push to main skips the suite only when the merge queue passed every commit it brings, and no answer runs it (EE-759)", "node", ["packages/daedalus/scripts/ship/queue-passed-test.ts"]],
  ["claims hardening: the preflight workflow checks claims on open-build pull requests, and a scheduled job expires stale claims (gaps-first item 6)", "node", ["packages/daedalus/scripts/claims-ci-test.ts"]],
  ["claims hardening: the claim check step gives gh api a token", "node", ["packages/daedalus/scripts/claims-ci-token-test.ts"]],
  ["contact details never enter a box: no record schema could hold one beyond the shrink-only list (EE-412)", "node", ["packages/daedalus/src/checks/check-contact-details-test.ts"]],
  ["the overlap list of the catch-up gate: open work that shares a view or changes a kind contract a view uses, never a file alone (EE-485, CU-1, CU-2, CU-7)", "node", ["packages/daedalus/scripts/catch-up-test.ts"]],
  ["a partition's view has one id, `kernel/timeline`, that a build record, a manifest, the preflight, a context pack and the overlap list all read", "node", ["packages/daedalus/scripts/partition-view-ids-test.ts"]],
  ["the catch-up gate: every overlapping open pull request answered under Caught up with a reason, after and replaces wait, today's open work excused, a failed read exits 2 (EE-485, CU-3 to CU-6, CU-8)", "node", ["packages/daedalus/scripts/catch-up-gate-test.ts"]],
  ["one line serves two overlapping pull requests: in either body it counts for both, and until one has it neither passes (EE-629, CU-3)", "node", ["packages/daedalus/scripts/catch-up-either-test.ts"]],
  ["the open pull requests are read at the commits one listing named, through git, so a push in the middle of a run changes nothing and GitHub is asked once (EE-485, CU-6)", "node", ["packages/daedalus/scripts/open-pulls-test.ts"]],
  ["a pull request that stands on another branch holds only its own change, and nothing main changed (EE-485)", "node", ["packages/daedalus/scripts/open-pulls-stacked-test.ts"]],
  ["the builder queue: open builds with their claims, then the shrink-only lists with the check that decides each (gaps-first item 5)", "node", ["packages/daedalus/scripts/claims-queue-test.ts"]],
  ["the lost sentences gate: a sentence a pull request takes out of a view is named under Lost sentences with a reason that holds, a page split word for word owes nothing, a failed read exits 2 (D11, LS-1 to LS-8)", "node", ["packages/daedalus/src/checks/check-lost-sentences-test.ts"]],
  ["the lost sentences gate reads every partition's views, the kernel's included (EE-497)", "node", ["packages/daedalus/src/checks/lost-sentences-partitions-test.ts"]],
  ["the catch-up gate reads every partition's views (EE-497)", "node", ["packages/daedalus/scripts/catch-up-partitions-test.ts"]],
  ["the only-shrinks check: a pull request brings no new open question and no new not-built line, clearing one makes no room for another, and a branch keeps what it held before the answer (EE-699)", "node", ["packages/daedalus/src/checks/check-only-shrinks-test.ts"]],
  ["a moved line number is not a new line (EE-699)", "node", ["packages/daedalus/src/checks/check-only-shrinks-links-test.ts"]],
  ["the preflight: a build whose kind contracts or models main changed after its skeleton reads re-cut needed and is not claimable (D11)", "node", ["packages/daedalus/scripts/preflight-drift-test.ts"]],
  ["the preflight on a merge group: the queue squashes, so the pull request's head proves the skeleton when every file it changes lands whole (D11, EE-339)", "node", ["packages/daedalus/scripts/preflight-merge-queue-test.ts"]],
  ["the preflight: a change takes back nothing main holds without saying so, on a pull request and in the merge queue: a decision in force goes only with a successor, and a commit written from an old working tree fails (D11, EE-339)", "node", ["packages/daedalus/scripts/preflight-lost-test.ts"]],
  ["the pinned TLC runner: an exit status is holds, breaks or cannot run, and each config finds its module (D11 gate 4)", "node", ["packages/daedalus/scripts/tla-test.ts"]],
  ["the build kit's release pin names a released version, no newer than the package (EE-359)", "node", ["packages/daedalus/src/testing/release-pin-test.ts"]],
  ["the build kit's testing phase: a case is judged by its verdict and the finding it must print, TLC's output reads as the rule it broke, the corpus covers every check and model or lists it in a shrink-only baseline, a health run is due nightly or on the 20th merge, and one issue per check that did not fire (EE-359, HealthRun.tla)", "node", ["packages/daedalus/src/testing/testing-test.ts"]],
  ["the model checker's words for a broken action property are read as that property, broken (EE-359)", "node", ["packages/daedalus/src/testing/action-property-test.ts"]],
  ["the build kit's canary: every case of packages/daedalus/corpus reaches its verdict on this checkout, known-good past pull requests pass, known-bad ones and the models' bug configs fail with the finding they name (EE-359)", "node", daedalus.canary.argv],
  ["the build kit's pin: which Daedalus check a pull request runs from the released kit and which from the branch under test, with no checkout, no release pinned, a pin older than the check and a pin that holds it (EE-371, Inherit.tla)", "node", ["packages/daedalus/src/testing/kit-test.ts"]],
  ["the build kit's runner worktree isolation: node_modules symlinking, verification, dangling-link rejection and cleanup (EE-371, daedalus-ci-pin)", "node", ["packages/daedalus/src/testing/runner-worktree-test.ts"]],
  ["the build kit's canary runs several cases at once: every case runs and is reported in order, git's worktrees are added and removed one at a time, and each TLC run has its own temporary folder (EE-359, EE-371)", "node", ["packages/daedalus/src/testing/runner-at-once-test.ts"]],
  ["the build kit's canary says why: a case that cannot run names the signal or exit code that ended it and the machine's memory, still fails, and is run once (EE-359)", "node", ["packages/daedalus/src/testing/canary-says-why-test.ts"]],
  ["the build kit's cases follow a file that moved: a case edits it at its new place once nothing is at the old one, and says both places when it is at neither (EE-359)", "node", ["packages/daedalus/src/testing/moved-files-test.ts"]],
  ["no case of the build kit repeats a count of today's tree, so a released kit still judges a pull request that moves the count (EE-359)", "node", ["packages/daedalus/src/testing/counted-cases-test.ts"]],
  ["the build kit's release migrations: versioned registry, 0.2.0 -> 0.3.0 codemod, check/dry-run/apply modes and strict idempotency (EE-371, daedalus-release-migrations)", "node", ["packages/daedalus/src/migrations/migrations-test.ts"]],
  ["the README template is in the build kit: it sits at packages/daedalus/readme-template.md, not under docs/, it carries the README shape, and the docs that send a writer to it name its new path (EE-359, EE-361)", "node", ["packages/daedalus/src/template-placed-test.ts"]],
  ["the model port and its one adapter: where the reasoning loop asks a model, with a stand-in HTTP client", "node", ["packages/naive/src/core/effect/model-test.ts"]],
  ["what the model port says of a call that did not go well, and the span each call leaves: asked too often, cut off, given up (EE-544)", "node", ["packages/naive/src/core/effect/model-answers-test.ts"]],
  ["the one field path grammar: what the parser takes and refuses, what a path reads, and a list never crossed by a field step (EE-300)", "node", ["packages/naive/src/core/field-path-test.ts"]],
  ["log sync between working copies: the host re-chains a copy's lines, a pull imports another copy's lines once, an edited block is refused", "node", ["packages/naive/src/core/log-sync-test.ts"]],
  ["exercised: a record type by one example that passes its schema, a program by saved answers that replay it", "node", ["packages/naive/src/engine/anatomy/exercised-test.ts"]],
  ["copy element kind over every state, event and actor, and the Copy.tla rules and bug paths (EE-216, EE-300)", "node", ["packages/naive/src/engine/kinds/copy-element-test.ts"]],
  ["loop occurrence kind over every state and event, and the Loop.cfg bug path: an occurrence is never started twice on one answer (EE-183, EE-300)", "node", ["packages/naive/src/engine/kinds/loop-occurrence-test.ts"]],
  ["reasoning-loop kind: the table of Naive's own agent loop against the four invariants of Reason.tla", "node", ["packages/naive/src/engine/kinds/reasoning-loop-test.ts"]],
  ["the loop's watch journal: read back, kept position, and recovery of a start a stopped tick left behind (EE-183)", "node", ["packages/naive/src/engine/loop-journal-test.ts"]],
  ["the loop loses no start: a program that stops part way is recorded failed and asked about, over the real runner (EE-183)", "node", ["packages/naive/src/engine/loop-outcome-test.ts"]],
  ["the loop starts no program twice: one killed by a signal is settled by the run log, over the real runner (EE-183)", "node", ["packages/naive/src/engine/loop-killed-test.ts"]],
  ["the site's words before the site: gap report, one decision per element, a person's choice writes the record, the copy gate (EE-216)", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/copy-test.ts"]],
  ["the reason shown for skipping approval of a site's words is one the person gave, never an agent's that stands on the decision (EE-216, EE-031)", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/copy-reason-test.ts"]],
  ["the record type catalog's pure rules: the schema, the data-model entry, the merge and each refusal", "node", ["packages/naive/src/records/record-catalog-test.ts"]],
  ["the registry check: a new file a registry must cover fails until the registry names it, by path, by file name or by the registry's own checker (D11, EE-346)", "node", ["packages/daedalus/scripts/check-registries-test.ts"]],
  ["strategy document fields: the markets a unit serves, what drives a metric, and which stage of a customer journey matters and how it feels are taken in their shape and refused in any other", "node", ["packages/naive/src/records/strategy-document-fields-test.ts"]],
  ["initiative and projects: an initiative holds its rank and method, and a project names the initiative it carries out, which the business must hold", "node", ["packages/naive/src/records/initiative-and-projects-test.ts"]],
  ["the decision log: composed from one file per decision, sorted by id with the schema's key order, the combined file refused, and a misnamed file, a shared id and a file that is not an object refused", "node", ["packages/daedalus/scripts/decisions-test.ts"]],
  ["split-ledgers converts a branch's combined ledger into one file per item and leaves the composed bytes equal to that ledger", "node", ["packages/daedalus/scripts/split-ledgers-test.ts"]],
  ["data packages and raw: examples", "node", ["packages/naive/src/checks/check-data-packages.ts", "packages/naive/src/records/examples/workspace"]],
  ["data packages and raw (sensitive streams, originals, idea citations)", "node", ["packages/naive/src/engine/data-packages-test.ts"]],
  ["design additions (use model, gate, uncertain)", "node", ["packages/naive/src/interfaces/tests/design-additions-test.ts"]],
  ["naive port (a project in, files as they are, read-only)", "node", ["packages/naive/src/engine/port-test.ts"]],
  ["naive migrate (a project rewritten as records, decided by a person; stand-in agent)", "node", ["packages/naive/src/engine/migrate-test.ts"]],
  ["record schemas: every record type has a schema but the nine named with a reason, and each schema of Naive's own reference files takes every real file and refuses a broken copy", "node", ["packages/naive/src/records/record-schemas-test.ts"]],
  ["text records: each text file of the example businesses whose record type has a schema reads as a record that meets it, with no front matter lost, and each schema refuses an empty text and an unknown field", "node", ["packages/naive/src/engine/text-records-test.ts"]],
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
  ["a business keeps a founder: a list of people that names none is refused, it can change hands in one step, and a founder an older list left off still answers and puts themselves back", "node", ["packages/naive/src/interfaces/tests/people-founder-test.ts"]],
  ["a person withdraws a decision as a duplicate of another (EE-185)", "node", ["packages/naive/src/interfaces/tests/decision-withdraw-test.ts"]],
  ["two people working one decision at once: a stale door or merge writes nothing, a crashed merge converges", "node", ["packages/naive/src/interfaces/tests/decision-race-test.ts"]],
  ["two people moving one record at once: a finished record stays finished, the later write is refused, and a killed write leaves a state the table has", "node", ["packages/naive/src/interfaces/tests/record-race-test.ts"]],
  ["two people moving one connection, worker or permission at once: what a person ended stays ended", "node", ["packages/naive/src/interfaces/tests/door-race-test.ts"]],
  ["two commands changing one record at once, outside the router: a goal, the target, exit criteria, the phase, a publication, an artifact, a field's visibility and a page keep both changes, or the later one is refused", "node", ["packages/naive/src/interfaces/tests/writer-race-test.ts"]],
  ["one request per missing record: a second ask for a request joins the first, which keeps who asked and for what, and the element that joined is met by it (EE-345)", "node", ["packages/naive/src/interfaces/tests/request-join-test.ts"]],
  ["a second ask joins the request that waits for a person as a draft, and the joined one is what the person accepts (EE-345, OneRequest)", "node", ["packages/naive/src/interfaces/tests/request-join-held-test.ts"]],
  ["an ask that comes while another is writing the draft that waits, waits for it, and no ask is lost (EE-345, OneRequest)", "node", ["packages/naive/src/interfaces/tests/request-join-race-test.ts"]],
  ["a process that corrects its own request is not a second ask: its words stand, and who joined stays, on files and on Postgres (EE-345)", "node", ["packages/naive/src/interfaces/tests/request-correct-test.ts"]],
  ["naive process: a founder starts a process, reads every question in words and answers it by flags or at the terminal; a stranger, an agent, a wrong field, a no without a reason and a second answer are refused and leave the question as it was", "node", ["packages/naive/src/interfaces/tests/process-test.ts"]],
  ["what a run lacks (EE-544): the real 1.1.1 on an empty business asks a person for each record nobody makes and for the AI model it cannot use, with the exact reason, and goes on once they answer", "node", ["packages/naive/src/interfaces/tests/process-lacks-test.ts"]],
  ["The force on `version` (EE-546): the owner's own connection obeys the policies, so it reads no business record, counts no hidden row and rewrites nothing, while the engine still reads what it must; and what the force does not stop", "node", ["packages/naive/src/store/postgres/forced-test.ts"]],
  ["Strategy's first process on its own tables (EE-546): the real process runs on a real Postgres, the founder's answers are kept, and each record is a row in its own table that SQL can question", "node", ["packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/on-its-own-tables-test.ts"]],
  ["Every record type's table really loads (EE-546): each one and its copy made on a real Postgres beside the history, and every type that cannot have one yet named with its reason", "node", ["packages/naive/src/store/postgres/shape/all-tables-test.ts"]],
  ["A record written through the door fills its own table (EE-546): real columns, what has no column kept whole, one row per record at the newest version, the history still whole, and nothing but the copy writing it", "node", ["packages/naive/src/store/postgres/shape/fills-test.ts"]],
  ["A field a record must have and may leave empty is kept empty on a real Postgres, for every record type that has one, and a record that leaves it out is refused (EE-546)", "node", ["packages/naive/src/store/postgres/shape/empty-fields-test.ts"]],
  ["A field may have any name, also a word Postgres keeps for itself (EE-546): a table loads with every one of them", "node", ["packages/naive/src/store/postgres/shape/column-names-test.ts"]],
  ["Every function's documents rest on fields that keep what they are given: every field a register names is written through the door and read back from its own table on a real Postgres, for every register there is", "node", ["packages/naive/src/checks/held-fields-test.ts"]],
  ["A record type's table, worked out from its schema (EE-546): every field becomes a column or waits in rest, and two rows for one record can never cover the same day", "node", ["packages/naive/src/store/postgres/shape/table-from-schema-test.ts"]],
  ["The database tests run on Postgres 18, the version Neon gives a new project (EE-546): any other version, or none, is refused with what the machine has and how to install it", "node", ["packages/naive/src/store/postgres/postgres-version-test.ts"]],
  ["People's rights on Postgres (HP-1, EE-546): plain SQL and many connections at once try to read, write and approve what they may not, on a real Postgres", "node", ["packages/naive/src/store/postgres/rights-test.ts"]],
  ["A business that begins gets a record of itself in the same write, or nothing at all, on a real Postgres", "node", ["packages/naive/src/store/postgres/begin-test.ts"]],
  ["A decision a person settles in a run on a real Postgres is signed as on files: who, when, in which phase, whose words, and each cited record as it was; what cannot be proved is refused by name, and what a run settles waits for that person", "node", ["packages/naive/src/engine/program/signed-on-postgres-test.ts"]],
  ["A program goes on with what it drafted itself on a real Postgres, as on files, and nothing it wrote counts as approved; run by an assistant with a key of its own, the same write waits", "node", ["packages/naive/src/engine/program/own-draft-on-postgres-test.ts"]],
  ["A person's one yes takes a record on a real Postgres through each state on the way, a version for each, and writes over nobody else's change", "node", ["packages/naive/src/engine/program/yes-walks-on-postgres-test.ts"]],
  ["What a colleague writes who may write and not approve waits on a real Postgres wherever an AI's change waits because of what the record is, such as a contract, until somebody who may approve it says yes", "node", ["packages/naive/src/store/postgres/colleague-waits-test.ts"]],
  ["A field a rule clears is left out of a record on a real Postgres, as in a file, in a person's own write and in the words they say yes with", "node", ["packages/naive/src/store/postgres/left-out-fields-test.ts"]],
  ["A move of a record that is a person's waits for a person on Postgres too: an assistant or a program cannot save a decision, a goal, a worker or the business's phase as settled in somebody's name, take one back or write a record type the tables do not know, for every record type with a lifecycle and every part of a list inside one, held to the files' door", "node", ["packages/naive/src/store/postgres/person-moves-test.ts"]],
  ["What a person registered stays on a real Postgres, whoever writes and by whatever door: a test's results wait until it is registered, and a bet's claim stays; the tables and a business folder judge every pair of examples alike (EE-220, EE-221)", "node", ["packages/naive/src/store/postgres/registered-test.ts"]],
  ["Only who asked for a hand-off and who claimed it write it on a real Postgres, and an agent never rewords a goal a person adopted; the tables and a business folder judge every pair of examples alike, in the same words", "node", ["packages/naive/src/store/postgres/whose-work-test.ts"]],
  ["What a worker, a signing key and a time box were given stays so on a real Postgres, for the founder too: a reach never widens, a key is never handed on, and a time box ends after it starts", "node", ["packages/naive/src/store/postgres/as-given-test.ts"]],
  ["A run on a real Postgres does not take a test answered with its results before it is registered (EE-220)", "node", ["packages/naive/src/engine/program/registered-on-postgres-test.ts"]],
  ["A strategy document is drafted at any time on a real Postgres and goes live only once there is a test plan: an AI's waits as a draft, a person's own write or yes is refused unless they say why, and the tables wait for the same record types as a business folder (EE-700)", "node", ["packages/naive/src/store/postgres/live-after-test.ts"]],
  ["The short brief of a hand-off is kept on the hand-off itself on a real Postgres: only who may read the hand-off reads it, it stays as it was claimed, and erased words leave it too (EE-707)", "node", ["packages/naive/src/store/postgres/handoff-brief-test.ts"]],
  ["packages/naive/src/store/postgres/person-moves.json matches the kinds (regenerate with node packages/naive/importers/person-moves.ts)", "node", ["packages/naive/importers/person-moves.ts", "--check"]],
  ["A business on Postgres keeps a founder on its list of people: a list that names none is refused as a version, as a draft and in the words of a yes, on a real Postgres", "node", ["packages/naive/src/store/postgres/people-founder-rows-test.ts"]],
  ["Process 1.1.1 on a real Postgres (HP-3, EE-546): it waits on what only a person can say, an assistant and a stranger cannot answer, and a program killed or cut off from its database leaves one record and goes on", "node", ["packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/on-postgres-test.ts"]],
  ["two processes at once on a real Postgres: neither waits for the other's AI call, a run holds no transaction and three locks (the command's on the run, the engine's on the run, and its copy's number), no two copies have one number, one whose command is killed is taken over at once, and one process started twice is one run (EE-546)", "node", ["packages/naive/src/interfaces/tests/side-by-side-on-postgres-test.ts"]],
  ["program held chain on a real Postgres: two tasks fill one draft, the person is asked once for the whole of it, and what was built on it goes live with it (B15 8.13, EE-546)", "node", ["packages/naive/src/interfaces/tests/refill-on-postgres-test.ts"]],
  ["program ask first on a real Postgres: nothing is in the database until the person answers, their yes writes it once as them, and a no leaves nothing (EE-582)", "node", ["packages/naive/src/interfaces/tests/ask-first-on-postgres-test.ts"]],
  ["records that rest on an older input, on a real Postgres: a later run is told which, also where one draft held what two tasks wrote, and no longer once it is worked out again (B15 8.2)", "node", ["packages/naive/src/interfaces/tests/behind-on-postgres-test.ts"]],
  ["a record type the business approves itself, on a real Postgres: the run asks once for the yes, and a no leaves nothing (B15 8.13)", "node", ["packages/naive/src/interfaces/tests/gated-writes-on-postgres-test.ts"]],
  ["Process 1.1.1 when its database is cut off at every stage, or stays away (HP-3, EE-546): each answer is kept once, and the program says why it stopped", "node", ["packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/lost-database-test.ts"]],
  ["The job engine holds its places again within eight seconds, or ends, when a real Postgres cuts its connection and the one opened in its place fails too (HP-3, EE-546)", "node", ["packages/naive/src/store/postgres/lock-lost-twice-test.ts"]],
  ["Process 1.1.1 leaves the same records on a folder and on Postgres (HP-6, EE-546)", "node", ["packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/same-records-test.ts"]],
  ["every rule of the record kinds that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-records-cover-test.ts"]],
  ["naive process on Postgres looks for no business folder: the key says which business it is, and the message is about the database", "node", ["packages/naive/src/interfaces/tests/process-on-postgres-test.ts"]],
  ["A founder whose business is on a real Postgres types the commands the terminal shows: they see and take a decision, write a record, and are known by their name, and nothing reaches the folder", "node", ["packages/naive/src/interfaces/tests/terminal-on-postgres-test.ts"]],
  ["A question in a harness (EE-554): it opens as a link in the harness's own window, from a folder and from Postgres, and nothing the harness says counts as the person's answer", "node", ["packages/naive/src/interfaces/tests/ask-in-harness-test.ts"]],
  ["A link nobody opens (EE-554, H-17): the call that put it ends, the next one is answered, and the server ends when the harness leaves", "node", ["packages/naive/src/interfaces/tests/held-call-test.ts"]],
  ["What a harness can do with a business on Postgres (EE-546): it is offered only tools that work there, reads and writes records with their versions, never says yes for a person, and opens no business over HTTP", "node", ["packages/naive/src/interfaces/tests/tools-on-postgres-test.ts"]],
  ["The first message for a business on Postgres names only tools that the same caller is offered, over HTTP too (EE-546)", "node", ["packages/naive/src/interfaces/tests/tools-on-postgres-first-words-test.ts"]],
  ["A link nobody opens, on a business on Postgres (EE-554, H-17): the same two cases over a real local Postgres", "node", ["packages/naive/src/interfaces/tests/held-call-on-postgres-test.ts"]],
  ["one record two processes lack is asked for once, the code either process shows answers it, both go on, and a second answer never writes over the first (EE-544)", "node", ["packages/naive/src/interfaces/tests/shared-question-test.ts"]],
  ["A record type's table, worked out from its schema (EE-546): every field becomes a column or waits in rest, and two rows for one record can never cover the same day", "node", ["packages/naive/src/store/postgres/shape/table-from-schema-test.ts"]],
  ["Naive's own search (EE-547): the real 1.1.1 searches on Exa or the service the founder chose, says why when it cannot, keeps only pages Naive opened as proof, and refuses the links a harness found by itself", "node", ["packages/naive/src/interfaces/tests/process-search-test.ts"]],
  ["one CLI: naive new, and every record command through naive", "node", ["packages/naive/src/interfaces/tests/naive-cli-test.ts"]],
  ["writing a record shows which fields it needs (EE-712): typed with no file, it names each field the record must have and what it may hold, and each it may have, for every record a person can write", "node", ["packages/naive/src/interfaces/tests/write-help-test.ts"]],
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
  ["the record kinds whose contract names a test of their own: only a person makes a person's move, a model moves nothing and a system's move is that system's, with who may fire each event read from the contract (EE-300, EE-348)", "node", ["--test", "packages/naive/src/engine/kinds/audit-finding-test.ts", "packages/naive/src/engine/kinds/audit-test.ts", "packages/naive/src/engine/kinds/authority-notice-test.ts", "packages/naive/src/engine/kinds/bug-test.ts", "packages/naive/src/engine/kinds/continuity-plan-test.ts", "packages/naive/src/engine/kinds/control-test.ts", "packages/naive/src/engine/kinds/corrective-action-test.ts", "packages/naive/src/engine/kinds/customs-declaration-test.ts", "packages/naive/src/engine/kinds/exercise-test.ts", "packages/naive/src/engine/kinds/expense-claim-test.ts", "packages/naive/src/engine/kinds/filing-test.ts", "packages/naive/src/engine/kinds/financial-instrument-test.ts", "packages/naive/src/engine/kinds/financial-statement-test.ts", "packages/naive/src/engine/kinds/forecast-test.ts", "packages/naive/src/engine/kinds/fraud-case-test.ts", "packages/naive/src/engine/kinds/goal-test.ts", "packages/naive/src/engine/kinds/invoice-test.ts", "packages/naive/src/engine/kinds/journal-entry-moves-test.ts", "packages/naive/src/engine/kinds/ledger-account-test.ts", "packages/naive/src/engine/kinds/legal-hold-test.ts", "packages/naive/src/engine/kinds/pay-run-test.ts", "packages/naive/src/engine/kinds/payment-moves-test.ts", "packages/naive/src/engine/kinds/policy-exception-test.ts", "packages/naive/src/engine/kinds/policy-test.ts", "packages/naive/src/engine/kinds/support-case-test.ts", "packages/naive/src/engine/kinds/tax-registration-test.ts"]],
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
  ["marketing content through the router: marketing/content/<page>/<item> takes one public variant as text, the marketing agent's lands live with provenance where the layout keeps it, an agent's variant naming approved_by is held as a draft, another function's agent is refused, and the public gate checks it", "node", ["packages/naive/src/interfaces/tests/marketing-content-test.ts"]],
  ["a yes to an old draft never replaces what changed after the draft was made, for a JSON record or a text one, and the refusal names the version to read", "node", ["packages/naive/src/interfaces/tests/old-draft-test.ts"]],
  ["every rule of gaps, elements, their slots, extensions and signing keys that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-structure-cover-test.ts"]],
  ["a person changes a record while an agent's write of it is becoming a draft: a yes to that draft is refused and the person's words stay", "node", ["packages/naive/src/interfaces/tests/draft-race-test.ts"]],
  ["handoff brief through the router: brief_text beside a handoff's fields writes the Markdown brief its record names, with provenance, so check-ready.ts finds it; a brief outside the folder, an empty one, one after a claim and one the gate would hold are refused", "node", ["packages/naive/src/interfaces/tests/handoff-brief-test.ts"]],
  ["research programs: programs/<function>.md is a person's (an agent's write is refused, a researcher's included, through the router and the agent filesystem; a person's lands live with provenance), a researcher reads its own program live, and a program's methods are research methods (the router refuses one that is not, and check-research-programs catches a hand edit)", "node", ["packages/naive/src/interfaces/tests/research-programs-test.ts"]],
  ["detection ledger through the router: an accepted held draft is a false alarm, a reverted write a miss, the chain holds under parallel appends", "node", ["packages/naive/src/router/detection-ledger-test.ts"]],
  ["agent tools over MCP: mentura_agent_brief gives a function agent's role SKILL.md, workflows, decision matrix and MENTURA_ACTOR_ID with repo-relative paths, a lead's spec, and an error naming the roles for an unknown one; mentura_route_task sends finance and risk and compliance to finance-lead", "node", ["packages/naive/src/interfaces/tests/mcp-agent-brief-test.ts"]],
  ["MCP over HTTP: naive api serves Streamable HTTP at POST /mcp, a worker token writes provenance naming the worker and the token, a bad token and --require-token with none are 401, and stdio still answers initialize", "node", ["packages/naive/src/interfaces/tests/mcp-http-test.ts"]],
  ["handoff claim through the router: claims race and one wins, a claim on a non-ready or wrong-role handoff is refused, only the claimant writes progress and evidence and only the requester verifies and accepts", "node", ["packages/naive/src/interfaces/tests/handoff-claim-test.ts"]],
  ["brand: tokens, voice, glossary, sitemap and assets", "node", ["packages/naive/src/interfaces/tests/brand-test.ts"]],
  ["investors lint: raise, terms, unconfirmed update numbers", "node", ["packages/naive/src/interfaces/tests/lint-investors-test.ts"]],
  ["product lint: ICP, feature jobs and pricing", "node", ["packages/naive/src/interfaces/tests/lint-product-test.ts"]],
  ["money lint: transfer approver and account owner", "node", ["packages/naive/src/checks/lint-money-test.ts"]],
  ["every rule of loops, recipes and workflow runs that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-programs-cover-test.ts"]],
  ["customers lint: ICP match and promises the product keeps", "node", ["packages/naive/src/interfaces/tests/lint-customers-test.ts"]],
  ["finance lint: spend, price below cost, metric targets", "node", ["packages/naive/src/interfaces/tests/lint-finance-test.ts"]],
  ["legal lint: a public claim with no source, an agreement with no counterparty", "node", ["packages/naive/src/interfaces/tests/lint-legal-test.ts"]],
  ["strategy lint: mission, ICP jobs, alignment checks, problem forms", "node", ["packages/naive/src/interfaces/tests/lint-strategy-test.ts"]],
  ["upgrades: migrations, pins, early adoption, canary, staged agent upgrades", "node", ["packages/naive/src/engine/upgrades-test.ts"]],
  ["the version guides sit in the product zone: packages/naive/upgrades/ holds one per version, the registry names them there and naive upgrade reads them (U-6, EE-361)", "node", ["packages/naive/src/engine/upgrade-guides-test.ts"]],
  ["strategy-elements migration: the telos, exit criteria, constraints and core fields folded into the strategy records (EE-283)", "node", ["packages/naive/src/engine/migrations/strategy-elements-test.ts"]],
  ["src layout: naive upgrade --layout src and init-venture --layout src (EE-118 step 8)", "node", ["packages/naive/src/engine/src-layout-test.ts"]],
  ["the hidden layout's path mapping: where each logical path sits under .naive/, every mapping reads back, the reserved names are free", "node", ["packages/naive/src/core/hidden-layout-test.ts"]],
  ["the hidden layout end to end: init-venture --layout hidden, every record route through the router, provenance and blobs, sync's list unchanged, and naive upgrade --layout hidden from flat and structured", "node", ["packages/naive/src/interfaces/tests/hidden-layout-test.ts"]],
  ["what a program writes names the files it was worked out from, so a change to one finds the record", "node", ["packages/naive/src/interfaces/tests/derived-from-test.ts"]],
  ["relation names in kebab-case: rename-relations renames old idea relation names and nothing else", "node", ["packages/naive/src/engine/rename-relations-test.ts"]],
  ["every rule of ideas, decisions, phases, routes and requests that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-inputs-cover-test.ts"]],
  ["traces: spans in traces/, chained and linked from provenance, naive trace, check-traces (EE-121)", "node", ["packages/naive/src/interfaces/tests/traces-test.ts"]],
  ["function agent reach: <function>-agent writes only decisions/* and its function's record routes (finance-agent writing a customer is refused before the schema and nothing lands; its decision and a person's customer are not refused)", "node", ["packages/naive/src/interfaces/tests/agent-reach-test.ts"]],
  ["agent files: ls, read, write, edit, glob and grep over the router, drafts for gated writes, tool spans (EE-122)", "node", ["packages/naive/src/interfaces/tests/agent-files-test.ts"]],
  ["hosted mode: each feature that reaches outside the tenant refuses and says why, host hooks stand in, the laptop path is unchanged", "node", ["packages/naive/src/interfaces/tests/hosted-runtime-test.ts"]],
  ["every rule of connections, disclosures and meetings that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-outward-cover-test.ts"]],
  ["naive upgrade --layout structured: a flat venture moves onto k-base/ and meta/", "node", ["packages/naive/src/engine/structured-layout-test.ts"]],
  ["structure checks read where files sit: a migrated telos, departments in k-base/, what stays at the top", "node", ["packages/naive/src/interfaces/tests/structure-checks-test.ts"]],
  ["the decision library (frames name no answer, premises judged, decisions proposed open)", "node", ["packages/naive/src/engine/frames-test.ts"]],
  ["premise-attack linter (questions by formula, rules off|warn|error, findings proposed open)", "node", ["packages/naive/src/checks/premise-lint-test.ts"]],
  ["effect base: tagged errors, VentureFs on memory and on disk, and the runners (EE-125)", "node", ["packages/naive/src/core/effect/effect-test.ts"]],
  ["naive.config.json as an Effect service: the file layer, fixed configs, the runtime override", "node", ["packages/naive/src/core/effect/config-test.ts"]],
  ["judge protocol: Noul, Choice up to 255 options, Score of 2 to 10 levels and Box; each answer read against its question; Typesafe's lines (EE-252)", "node", ["packages/naive/src/core/judge-protocol-test.ts"]],
  ["the judge on effect/ai's DecisionModel: each question type as its decision and back, what the mapping refuses, an answer in Naive's shape, a site's Effect on a stand-in model, and Naive's judge as the provider with its cache, its answer log, an image asset and both refusals (EE-252)", "node", ["packages/naive/src/engine/judge-model-test.ts"]],
  ["scope levels: which level a folder is, workspace before venture, every level's Naive name, and the two schemas that fix a level (EE-264)", "node", ["packages/naive/src/core/scope-test.ts"]],
  ["HostRuntime and Judge as layers: laptop, hosted with its hooks, the live layer reading registerHook at each call, the judge on each", "node", ["packages/naive/src/core/effect/host-test.ts"]],
  ["Provenance as a service: the log over MemoryFs chains and stores blobs, an override, two ventures apart", "node", ["packages/naive/src/core/effect/provenance-test.ts"]],
  ["NaiveProcess as a service: a process runs and is read, stdin, cwd, env and a shell, a missing program, a hosted refusal and the stand-in", "node", ["packages/naive/src/core/effect/process-test.ts"]],
  ["every rule of workers and roadmap items that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-workers-cover-test.ts"]],
  ["NaiveTracer: an Effect.fn run writes chained spans that check-traces accepts, nested under withSpan, errors as status error, nothing with traces off, provenance naming its Effect span", "node", ["packages/naive/src/checks/effect-tracer-test.ts"]],
  ["the engine reads naive.config.json through NaiveConfig with its old shapes and messages", "node", ["packages/naive/src/engine/naive-config-test.ts"]],
  ["the function list: the 13 functions EE-090 names, each with its module folder, read without the departments module (EE-090)", "node", ["packages/naive/src/engine/function-list-test.ts"]],
  ["agent specs: one function agent per function with its module's files and a reach that covers its workflows, four leads covering the 13 functions, and routing", "node", ["packages/naive/src/engine/agents/agents-test.ts"]],
  ["activity assignments reach the agent: a function agent's brief for a venture carries its function's assigned activities with the rule for each, a step naming one is marked, and the prompt lists them, for catalog activities and APQC level 4 activities, and an unassigned activity whose kind a person performs carries a default the venture's assignment replaces (EE-173, EE-176, EE-179)", "node", ["packages/naive/src/engine/agents/assignments-test.ts"]],
  ["the loop: the mode for a workflow, the plan for manual, ask and auto, and ticks over a venture with a stand-in starter (EE-183)", "node", ["packages/naive/src/engine/loop-test.ts"]],
  ["the reasoning loop on a stand-in model and router: the pure halves, the five rules, the invariants of Reason.tla, the hook, and a generate step of the frozen strategy intake run through the observed runner to the loop", "node", ["packages/naive/src/engine/agents/loop-test.ts"]],
  ["where a business is: the walk of a phase's subphases over checkpoints judged by the EE-217 lock, in-order progress, a parallel group opening, a join waiting on one region, a held draft that does not count, a recycle to an earlier phase, and naive position with its route", "node", ["packages/naive/src/engine/position-test.ts"]],
  ["capabilities unlock at subphase checkpoints: what each capability covers, the router refusing the doing of a locked one for a person and an agent alike while a read stays open, the offer statement site-publish and outreach need beyond their checkpoint, a lock that fails closed, and several route locks composing", "node", ["packages/naive/src/interfaces/tests/capability-lock-test.ts"]],
  ["what waits to go live (EE-700, EE-714): every process starts without a test plan; before there is one an agent's strategy document is held as a draft and a person's is refused unless they say why, which is kept; bets, interviews, tests of an idea and company deals never wait", "node", ["packages/naive/src/engine/live-after-test.ts"]],
  ["prerequisites: a workflow's requires judged fail closed, the shipped chain, the checks, and one venture where the strategy records, a closed meeting and a person's line open each lock while due, the loop, naive agent run and the router refuse a blocked workflow for an agent and a person alike (EE-217)", "node", ["packages/naive/src/engine/prerequisites-test.ts"]],
  ["need-now follows the checkpoints: what the next unmet checkpoint needs is ranked above the phase priors, with the workflow that would produce each record and what the checkpoint unlocks, over a venture walked from D1 through a parallel group to its gate, and naive need-now (EE-028, P8)", "node", ["packages/naive/src/engine/need-now-test.ts"]],
  ["the element graph: edges from workflow reads and writes, feeds with their evidence, upstream and downstream, unfed and unread routes, determinism, and naive graph (EE-188)", "node", ["packages/naive/src/engine/element-graph-test.ts"]],
  ["every rule of a disclosure and a connection moved by two writers at once that this list covers has a test its contract lists (EE-348, EE-558)", "node", ["packages/daedalus/scripts/rule-tests-two-writers-cover-test.ts"]],
  ["element state: the statechart over every state and event, capability levels, propagation over feeds with a chain and cycles, determinism and the what-if (EE-190)", "node", ["packages/naive/src/engine/element-state-test.ts"]],
  ["the worker kind: the one machine over every status, event and actor, ended absorbing, only a person activating, reach only while active, and the record it shows in (EE-235, EE-300)", "node", ["packages/naive/src/engine/kinds/worker-test.ts"]],
  ["the role kind: proposed, temporary, durable and retired on the one machine, only a person promoting or retiring, retired absorbing, an agent refused, and the door on role record writes (EE-229, EE-300)", "node", ["packages/naive/src/engine/kinds/role-test.ts"]],
  ["the phase kind: the five phases on the one machine, advance and recycle a person's acts, one phase on through a passed gate or further with an override, a recycle back with a reason and its decided decision, and a change decided on a phase the business has since left refused (EE-126, EE-264, EE-300)", "node", ["packages/naive/src/engine/kinds/phase-test.ts"]],
  ["the publication kind: request and rollback a person's acts, deploy only once decided, and live only when the host was read serving the decided sha256 (LiveIsServed, docs/master/B9-documents-and-snapshots/models/publish/Publish.tla)", "node", ["packages/naive/src/engine/kinds/publication-test.ts"]],
  ["the start kind: a business folder unclaimed, writing, done, undone or filled on the one machine, the claim re-checking the folder, only the claimant finishing or failing it, and the claim, undo and release through VentureFs (EE-300, Start.tla)", "node", ["packages/naive/src/engine/kinds/start-test.ts"]],
  ["the permission kind: drafted, active, widening and superseded on the one machine, only a person activating or allowing, a reach that never widens in place, and the door on permission record writes (EE-308, EE-300)", "node", ["packages/naive/src/engine/kinds/permission-test.ts"]],
  ["permission configurations, the ceiling: the role's derived reach and the business's delegation, what check-delegation.ts reports for a record at rest, and a business with no record ruled on as it was (EE-308)", "node", ["packages/naive/src/engine/permissions-test.ts"]],
  ["permission configurations through the router: the door refuses to activate a record wider than the role's reach, only a person activates one, an active record is the reach the router enforces, and the widening path goes through a person (EE-308)", "node", ["packages/naive/src/interfaces/tests/permission-config-test.ts"]],
  ["the authority door: a person may accept a target part and activate a worker, an agent may not, and the sentences are the ones the router already returned (EE-300)", "node", ["packages/naive/src/interfaces/tests/admit-test.ts"]],
  ["one authority point: code outside admit does not read the actor to decide who may act, except the allow list rows 8 and 9 empty (EE-300)", "node", ["packages/naive/src/checks/check-authority-test.ts"]],
  ["teams: Team Topologies' four topologies and three interaction modes, seats that are known roles (several of one role allowed), a seat's worker of that role, people the venture names, a record type or route owned by one team, interactions between two teams that exist in one mode, and the relay example's platform and stream-aligned teams (EE-276); vacant seats, a worker and its seat naming one team, and a memory naming its own worker (EE-277)", "node", ["packages/naive/src/engine/agents/teams-test.ts"]],
  ["element effects: state, level and effects from a venture's provenance, run log, schedules and freshness, and naive effects (EE-190)", "node", ["packages/naive/src/engine/element-effects-test.ts"]],
  ["what one action sets off: the programs it starts by cause, counts, the person break, loops, races, records written and documents moved (EE-484)", "node", ["packages/naive/src/engine/action-effects-test.ts"]],
  ["whom a missing record asks: the one program that writes it, and nobody when several do or none does (EE-484 AE-11, RequestOwner.tla)", "node", ["packages/naive/src/engine/request-owner-test.ts"]],
  ["what is due: each workflow trigger kind against the run log and the provenance log, cadence arithmetic, the route match, and naive due with record (EE-182)", "node", ["packages/naive/src/engine/due-test.ts"]],
  ["a time box write is refused unless it ends after it starts, an agent never writes one, and a closed one names who closed it (EE-186, EE-264)", "node", ["packages/naive/src/interfaces/tests/time-box-write-test.ts"]],
  ["a time box's exit criteria: a record route, a goal measure against a threshold and a person's confirmation judged fail closed, the states a time box passes through, and a met one covering no workflow (EE-264)", "node", ["packages/naive/src/engine/time-box-exit-test.ts"]],
  ["judge steps in an observed run and the judge's review of proof of work: the feed-decisions call against its lines, the fallback to the agent with no judge or no consent, a judge step's answer line as its evidence, and the review flag beside the verdict (EE-256, EE-261)", "node", ["packages/naive/src/engine/step-judge-test.ts"]],
  ["the weekly reviews' judge sites: bug triage down the product tree, pipeline stage criteria, lead screening, compliance duties with their dates in code, the postmortem screen settling the rest of a run, and bet evidence screening (EE-263)", "node", ["packages/naive/src/interfaces/tests/weekly-judges-test.ts"]],
  ["the step checks' judge sites: the citation check, spend matching and inline step criteria, each settled by code where it can be, asked of the judge otherwise, falling back with why, and verified by its answer line", "node", ["packages/naive/src/interfaces/tests/judge-sites-test.ts"]],
  ["simple memory for meetings: three Nouls per minute line, facts and commitments proposed as takeaways in an open decision a person chooses, each decision made filed as its own open decision, and nothing proposed with no judge (EE-263)", "node", ["packages/naive/src/engine/meeting-memory-test.ts"]],
  ["memory search across runs: plain term matching and its ranking, a person seeing every memory and an agent only its own worker memory and the takeaways addressed to it, a private record kept from every agent, narrowing to one worker or one meeting, the command and the MCP tool", "node", ["packages/naive/src/interfaces/tests/memory-search-test.ts"]],
  ["the model cascade's plan and per-field check: the cheap model only with a person's config and its variable set, a field passing only at or below the no line, and every other case escalating (EE-263)", "node", ["packages/naive/src/engine/cascade-test.ts"]],
  ["the run log's hash chain: recordRun chains each line, a rewritten, removed or inserted line breaks it, check-runs fails on a break, and the routes system/runs and system/runs/chain", "node", ["packages/naive/src/engine/run-chain-test.ts"]],
  ["proof of work: each step result checked against the provenance log and the blob store, every way a claim can be false, a hand-recorded package, naive workflow run over a stand-in harness and a durable run resumed after a kill (EE-227)", "node", ["packages/naive/src/engine/run-proof-test.ts"]],
  ["a run whose person answered carries on: over real processes on the sqlite engine, started again before and after the answer, and answered the moment it asks (EE-227)", "node", ["packages/naive/src/engine/workflow-answered-test.ts"]],
  ["a person's step waits: the question the runner files, the refusals that keep the answer a person's, one decision per run and step, the answer read before the wait, the wake through the DurableDeferred, a run picked up in another process and the same on sqlite (EE-227)", "node", ["packages/naive/src/engine/workflow-wait-test.ts"]],
  ["the run event stream: a run's events from the two journals in timeline order, the cursor a watcher resumes with, and a run a stand-in agent drives, followed as it goes (EE-227)", "node", ["packages/naive/src/engine/run-events-test.ts"]],
  ["starting the API in a test: a port another program holds is left for the next one drawn, five draws at most, and any other failure is told in the server's own words", "node", ["packages/naive/src/interfaces/tests/api-for-tests-test.ts"]],
  ["the run event stream over HTTP and MCP: naive api serves a run's events as Server-Sent Events while a stand-in agent drives the run, Last-Event-ID resumes, and mentura_run_events gives the same events after a cursor (EE-227)", "node", ["packages/naive/src/interfaces/tests/run-events-api-test.ts"]],
  ["naive runs show: the workflow-run kind's chart as mermaid from its own table with the run's state marked, each step with its result, engine, why and evidence, and the children a run has (EE-227)", "node", ["packages/naive/src/engine/run-show-test.ts"]],
  ["phase proof: gate records whose bytes match their last recorded write, the phase's latest runs verified and its intakes walked, before a venture leaves the phase (EE-227)", "node", ["packages/naive/src/engine/phase-proof-test.ts"]],
  ["skipped work: what each kind of run leaves behind, the hierarchical order, what an item blocks, the handback decision, and naive skipped with the loop's plan line (EE-213)", "node", ["packages/naive/src/engine/skipped-test.ts"]],
  ["digital workers: the deploy rules, a person activating, a reach never wider than the role or the deployer, the router refusing a write outside it or a move off the statechart, naive workers, naive agent spawn as a temporary worker, and lead-written roles promoted only by a person (EE-235)", "node", ["packages/naive/src/interfaces/tests/workers-test.ts"]],
  ["worker tokens: only a person issues one to an active worker, only its hash is kept, the HTTP API acts as the worker it names and writes the token on the provenance line, refuses one that no longer answers or a header naming someone else, and ending a worker revokes its tokens", "node", ["packages/naive/src/interfaces/tests/worker-tokens-test.ts"]],
  ["worker end: through the router, killed halfway or raced, an ended worker keeps no unrevoked token or key and stays ended (End.tla)", "node", ["packages/naive/src/interfaces/tests/worker-end-test.ts"]],
  ["workers on teams, each with its own memory: two data architects on two teams both active, each in a vacant seat of its role and naming its team; each writes its own memory and no other agent may, a person may; each brief and prompt carries its own team and memory only; no vacant seat or no team refuses a deployment; the team never changes; an ended worker's seat is taken again; check-team holds worker, seat and memory to one another (EE-277)", "node", ["packages/naive/src/interfaces/tests/worker-teams-test.ts"]],
  ["staffing gate: SAD's 0A to 1B gate questions asked of the venture's records, holes that never block, a staffing plan drafted as one decision with candidates only once 1B is reached, and only a person applying it (EE-236)", "node", ["packages/naive/src/engine/staffing-test.ts"]],
  ["pre-registration: a draft is written freely, a person registers it, and the thesis, assumptions, method, measures, thresholds, dates, exclusions and decision rules then do not change for anyone; deviations and results are append-only, a measure's pass or fail is arithmetic, and a new version supersedes with a reason (EE-220)", "node", ["packages/naive/src/interfaces/tests/pre-registration-test.ts"]],
  ["naive disclose: a drafted disclosure keeps its bytes in the blob store, only a person approves it (an agent is refused by the command and at the door), nothing is delivered before it is logged, a log is refused when the bytes changed after approval, a disclosure is delivered once, known is the latest delivered per document kind, and changed names the sections that differ (EE-334)", "node", ["packages/naive/src/interfaces/tests/disclose-test.ts"]],
  ["a metric's reading through the real router is kept (B17)", "node", ["packages/naive/src/interfaces/tests/metric-reading-door-test.ts"]],
  ["pre-registration check: a registered field that differs from the version in the blob store fails, a hand edit is caught, a record with no blob is unverifiable and not failed (EE-220)", "node", ["packages/naive/src/checks/check-pre-registration-test.ts"]],
  ["bets, the pure rules: the fixed sentence per kind rendered from the parts, what is missing before a person may register, the lifecycle, who may write what, the freeze by the bet's own registration and by a plan that tests it, two lines that cannot both hold, and the Brier score of the prior (EE-221)", "node", ["packages/naive/src/engine/bets-test.ts"]],
  ["bets end to end: an agent's draft held and a person's write live, an agent's odds and verdict refused with the person's command named, registration fixing the claim, a plan that names the bet freezing it, a person's resolution scored on the prior, and check-bets catching a hand edit, two disjoint lines and a premise cycle (EE-221)", "node", ["packages/naive/src/interfaces/tests/bets-test.ts"]],
  ["element owners: one accountable owner per APQC element by default, inheritance, an owner the venture names and the delegation root for a person's activity; naive owners text, JSON and filters (EE-187)", "node", ["packages/naive/src/engine/element-owners-test.ts"]],
  ["owners check: every element a venture runs is owned, and an owner names a real role within its reach or a person; broken on venture folders made in the test (EE-187)", "node", ["packages/naive/src/checks/check-owners-test.ts"]],
  ["activity briefing: per function its APQC category and process groups, the activities a person performs or approves by the venture's assignment or by default, the count left to the agent, and the command's text and JSON (EE-180)", "node", ["packages/naive/src/engine/activity-briefing-test.ts"]],
  ["activity kinds: a statement's verb and terms meet a kind's clauses, the first kind wins, the shipped kinds read APQC's own names, and a kind listed twice or a clause that can never apply is refused (EE-179)", "node", ["packages/naive/src/engine/activity-kinds-test.ts"]],
  ["provenance and blobs as Effects: the lock resource, the gate chain and the blob store on memory (EE-125)", "node", ["packages/naive/src/core/provenance-effect-test.ts"]],
  ["function modules check, part 1 of 3: the real modules, one third of the broken copies, and --complete", "node", ["packages/naive/src/checks/check-functions-test.ts", "--part", "1/3"]],
  ["function modules check, part 2 of 3: one third of the broken copies", "node", ["packages/naive/src/checks/check-functions-test.ts", "--part", "2/3"]],
  ["function modules check, part 3 of 3: one third of the broken copies", "node", ["packages/naive/src/checks/check-functions-test.ts", "--part", "3/3"]],
  ["phase modules check: each of the five phases as a folder with its subphases and their entry and exit checkpoints, its stage gate, exit evidence from a record type, active workflows that exist and function weights that sum to 1, and the only place a gate is defined (EE-126)", "node", ["packages/naive/src/checks/check-phases-test.ts"]],
  ["each metric picks count, sum, average or share, and code works its figure out (B17)", "node", ["packages/naive/src/interfaces/tests/metric-computation-test.ts"]],
  ["language rubric check: the language rubric's criteria describe scores 0 and 4, weights sum to 1, sources are reference ids, decisions are EE ids, and the worked examples name only its criteria and rank with no candidate unscored (EE-189)", "node", ["packages/naive/src/checks/check-language-rubric-test.ts"]],
  ["language rubric scorer: scoreLanguages ranks Naive's worked examples, rules out a 0 on a gate or a score below a must-have whatever the rest, leaves out a criterion weighted 0, ties totals within the band and says a person decides (EE-189)", "node", ["packages/naive/src/engine/language-rubric-test.ts"]],
  ["naive languages: the rubric's criteria, a score file ranked with a person deciding, a must-have ruling a candidate out, and the refusals (EE-189)", "node", ["packages/naive/src/engine/languages-test.ts"]],
  ["visibility rubric check: the visibility rubric's criteria describe scores 0 and 4, weights sum to 1, sources are reference ids, exactly one channel is the default, channels and tool kinds name each other both ways, and a person's choice of a blind spot never fails it (EE-222)", "node", ["packages/naive/src/checks/check-visibility-rubric-test.ts"]],
  ["visibility rubric scorer: scoreTools ranks the tool kinds, rules out a 0 on the consent gate or a score below a must-have whatever the rest, flags a candidate that records nothing without ruling it out, ties totals within the band, and channelOf reads an activity's channel from its words (EE-222)", "node", ["packages/naive/src/engine/visibility-rubric-test.ts"]],
  ["tool recommendations: a goal's requirements put functions in scope, the activities a person performs or whose step writes nothing need a tool, each channel's candidates are scored once, and propose files one open decision per function as that function's agent, once, never deciding (EE-222)", "node", ["packages/naive/src/engine/tool-recommendations-test.ts"]],
  ["the pattern library: every catalog validates, block ids unique, requires and conflicts name blocks of the same catalog, conflicts symmetric, no block requires what it conflicts with, every slot a sub-matrix of the Venture Anatomy Matrix, every source a reference id, and the business model vocabulary's St. Gallen ids are the catalog's (EE-268)", "node", ["packages/naive/src/checks/check-patterns.ts"]],
  ["check-patterns breaks on copies: one case per rule, the vocabulary naming a missing catalog and an extra repeating a block id included (EE-268)", "node", ["packages/naive/src/checks/check-patterns-test.ts"]],
  ["the experiment catalog: every experiment's phase is a phase module, its themes are the catalog's, its four scores sit in their scales, its page kind is one the site has and only on a public experiment, every record it writes is in the data model, pre-registration among them, a confirmed title names a locator, and every example threshold and action is one a pre-registration can carry", "node", ["packages/naive/src/checks/check-experiments.ts"]],
  ["check-experiments breaks on copies: one case per rule", "node", ["packages/naive/src/checks/check-experiments-test.ts"]],
  ["the observed runner on a workflow with a subject: the subject rules, and customer-interview run end to end through a frozen strategy/run-experiment on a copy of the software example venture with a stand-in agent, ending in a registered plan, a result per measure and the founder's verdict and decision", "node", ["packages/naive/src/interfaces/tests/run-experiment-test.ts"]],
  ["the capability registry: every capability some subphase unlocks is registered and no other, every route it claims is one the router serves and belongs to it alone, every program it names is a program in programs-facts.json, and what it requires beyond its checkpoint resolves", "node", ["packages/naive/src/checks/check-capabilities.ts"]],
  ["a metric covers the period its named date puts a record in, and says how many records had no date (B17)", "node", ["packages/naive/src/interfaces/tests/metric-period-test.ts"]],
  ["check-capabilities breaks on copies: one case per rule, in the registry, the phase data and the program keys", "node", ["packages/naive/src/checks/check-capabilities-test.ts"]],
  ["the target architecture end to end on a venture made with init-venture: an agent proposes parts and cannot accept one by the command or by writing accepted_by through the router, a person's accept and mentura's decide and merge land the part accepted in their name, a St. Gallen block adopted and a wrong-slot adoption refused, a product target nested under the business target, and naive target show printing it (EE-266)", "node", ["packages/naive/src/interfaces/tests/target-test.ts"]],
  ["a value an agent wrote never shows as accepted by the founder: two parts of a target under one id are refused at the door for an agent, a person and a held draft, and a target already holding two is read as neither until a person settles it (B11 AcceptedByPerson)", "node", ["packages/naive/src/interfaces/tests/target-one-part-per-id-test.ts"]],
  ["a merged decision's part is the acceptance of the person who merges: whatever a candidate brings, the parts it changes carry the merge's own stamp and the rest keep theirs, an id used twice writes nothing, and a role under a grant never changes an accepted part (B11 AcceptedByPerson)", "node", ["packages/naive/src/interfaces/tests/target-merge-test.ts"]],
  ["the first door end to end: naive capture resolve marks an idea resolved into a business by a person, refuses a missing person, an acting agent, a stranger, a business outside the workspace and a rerun, and an override with a reason keeps the earlier resolution and is recorded in provenance (EE-271)", "node", ["packages/naive/src/interfaces/tests/capture-resolve-test.ts"]],
  ["the default start: a business with no type lists strategy and products only, need-now suggests the rest, and every typed start keeps its departments (EE-270)", "node", ["packages/naive/src/engine/default-start-test.ts"]],
  ["naive sandbox: Claude Code and Codex settings that deny direct writes to a business's records and allow the naive MCP server, as a worker when named", "node", ["packages/naive/src/engine/harness-sandbox-test.ts"]],
  ["naive sandbox openshell: policyFor maps an active worker to an OpenShell policy inside its role's boundary, refuses a worker that is not active or that writes more than its role, and prints the same bytes twice", "node", ["packages/naive/src/engine/runtime-policy-test.ts"]],
  ["worker sandboxes: sandboxActions follows the worker kind, sync creates on activate, stops on suspend, creates generation 2 on resume and deletes on end, a rerun does nothing, a worker wider than its role is refused before any command, an agent cannot cause a create, and hosted sync refuses without an agent hook", "node", ["packages/naive/src/engine/agents/openshell-bridge-test.ts"]],
  ["worker sandboxes and a revoked connection: after a sync no running sandbox reaches it, over a stand-in for OpenShell that takes, refuses or cannot change a policy (Cut.tla)", "node", ["packages/naive/src/interfaces/tests/connection-revoked-test.ts"]],
  ["worker sandboxes, killed or raced: real sync processes over a stand-in for OpenShell leave one sandbox the log names, and none after the worker ends (Sync.tla)", "node", ["packages/naive/src/interfaces/tests/openshell-sync-test.ts"]],
  ["the OpenShell stand-in and NVIDIA's pages: each command and flag it takes is in a line copied from the page it names, and a change to either opens the pages over the network and finds each line", "node", ["packages/naive/src/interfaces/tests/openshell-pages-test.ts"]],
  ["openshell proposals: one pending rule files one decision, a rerun files none, the class follows the target, allow approves and records the rule, deny rejects with the reason, an agent cannot decide, automatic approval is refused, and an approved rule leaves writes unchanged", "node", ["packages/naive/src/engine/agents/openshell-proposals-test.ts"]],
  ["the reason sent to OpenShell with a person's no is one the person gave, never an agent's that stands on the decision (EE-031)", "node", ["packages/naive/src/engine/agents/openshell-reason-test.ts"]],
  ["naive watch: a record changed outside the router is filed as an adopt or restore decision, and merging either reads clean again", "node", ["packages/naive/src/engine/unattributed-test.ts"]],
  ["check-target breaks on copies: level and product against the file, nesting, slots, links, adopted blocks, the concept of operations, duplicate ids and acceptance by someone who is not a person (EE-266)", "node", ["packages/naive/src/checks/check-target-test.ts"]],
  ["the gap kind on the one machine every node kind runs and the baseline rules: the table held to kindProblems, every state by event by actor through step, only a person's decision leaves open, changing the target needs a reason, target_changed absorbing, met reopening only on differing evidence, differed counting the readings that did not match, the state a decision and the evidence give, and what counts as a match (EE-267, EE-269, EE-300)", "node", ["packages/naive/src/engine/gap-state-test.ts"]],
  ["the baseline and the gap end to end on a venture made with init-venture: accepted parts met, open (differs) and open (unknown) from cited evidence, only parts the Discovery gate reads blocking, naive target gap --propose filing change-the-thing and change-the-target drafted by strategy-agent and a rerun filing nothing, only a person deciding, change-the-target clearing the block only with a reason, change-the-thing clearing it once the evidence matches, and the strategy/target/gap route (EE-267, EE-269)", "node", ["packages/naive/src/interfaces/tests/gap-test.ts"]],
  ["a changed target carries the person's own reason: an agent's reason, an accepted draft's and another person's leave the gap open and blocking, the person's own closes it, said when deciding, said again after the agent or written before, and an older decision is read from the versions the log names (EE-269)", "node", ["packages/naive/src/interfaces/tests/gap-reason-test.ts"]],
  ["each reason on a decision says who gave it: Naive writes the name, an agent cannot make its reason a person's, and an approval, a write through the router and a rollback keep it (EE-031, EE-683)", "node", ["packages/naive/src/interfaces/tests/reason-giver-test.ts"]],
  ["on Postgres too each reason on a decision says who gave it, whatever a run or a person sent (EE-031, EE-683)", "node", ["packages/naive/src/engine/program/reason-giver-on-postgres-test.ts"]],
  ["gated gaps block the phase change on a venture made with init-venture: no target and an unaccepted part hold nothing, an ungated open gap never blocks, a gated open gap refuses naive phase naming the part and its decision, phase-gate and its route list it, a person's --override passes and is recorded, and a person's change-the-target with a reason lets the move pass (EE-269)", "node", ["packages/naive/src/interfaces/tests/gap-phase-test.ts"]],
  ["borrowed parts, the pure half: empty slots are the sub-matrices a block fills that no accepted part fills, the short list drops a block that conflicts with an adopted one from either side and, in turn, one that requires a block neither adopted nor listed, an empty slot with nothing left is still listed, the request sends the redacted original parts, and the answers are read at 0.7 and 0.3 (EE-268)", "node", ["packages/naive/src/engine/borrowed-parts-test.ts"]],
  ["borrowed parts end to end on a venture made with init-venture with a stand-in judge: nothing ranked before the maker's own part, the catalog order with why and nothing filed with no consent and with no judge, the judge ranking the short list, --propose filing target-borrow-business-model with adopted parts as candidates and a rerun filing nothing, an agent's accept refused, a person adopting through decide and merge and through naive target accept, and the filled slot no longer recommended for (EE-268)", "node", ["packages/naive/src/interfaces/tests/target-recommend-test.ts"]],
  ["tools check: the tool catalog is a function, APQC process group, tool taxonomy; every group under its function's APQC number, every function and group served, every record type a tool reads or writes in the data model and every one it proposes not, every cluster known", "node", ["packages/naive/src/checks/check-tools-test.ts"]],
  ["activities check: the activity catalog files O*NET task statements under APQC process groups the tool catalog has; ids and statements unique per group and scope, statements of one sentence and at most 30 words, ratings inside their scale's range and only with who rated them, every source a reference id", "node", ["packages/naive/src/checks/check-activities-test.ts"]],
  ["PCF check: APQC's Process Classification Framework 8.0 as data keeps APQC's attribution and a reference source, unique hierarchy ids, levels that agree with the ids, every parent, sibling numbers with no gap and 13 categories; and a tool catalog whose process groups drift from it fails (EE-165, EE-166)", "node", ["packages/naive/src/checks/check-pcf-test.ts"]],
  ["APQC citations: departments.json and ontology.json cite PCF 8.0 by element id, and a wrong element id, a 7.4 version and a wrong name each fail (EE-199)", "node", ["packages/naive/src/checks/check-citations-test.ts"]],
  ["connections check: the capability cluster catalog names no vendor and only known functions and gap kinds; a send, payment or signature names public-commitment, spend-money or legal-or-terms; a connection never claims a field the source map gives another source", "node", ["packages/naive/src/checks/check-connections-test.ts"]],
  ["provider profiles: one profile per connected connection a function owns that has endpoints, GET when access has no writes, read-write otherwise, and no rule for an action that names an approval class (EE-304, EE-310)", "node", ["packages/naive/src/engine/runtime-providers-test.ts"]],
  ["seam detectors: tools against spend fires on a drifted copy and stays quiet on a clean one, opens a decision for the finance lead carrying its trial, files the same drift once, and a decision acted on resolves a hit and one dismissed a false alarm", "node", ["packages/naive/src/interfaces/tests/seams-test.ts"]],
  ["judges check: every question file validates and names its site, a module that loads it, a default detector whose line it shares and a reason for any line but Typesafe's default; a Choice has 1 to 255 options with no near twins, a Score 2 to 10 levels, no criteria need arithmetic or a date, every placeholder is filled; option order tested on stand-in judges (EE-253)", "node", ["packages/naive/src/checks/check-judges-test.ts"]],
  ["judges: the shipped question files (EE-253)", "node", ["packages/naive/src/checks/check-judges.ts"]],
  ["detectors check: fails only on structure, never on a number; a criterion change is proposed once, with 30 resolved trials and an interval that excludes zero, never for a one way door", "node", ["packages/naive/src/checks/check-detectors-test.ts"]],
  ["frames: instance", "node", ["packages/naive/src/engine/frames.ts", "check"]],
  ["decision roadmaps and lifecycle playbooks (no cycles, known frames, a decider per step, one-way doors the founder's; installs propose open; gate evidence from the playbook)", "node", ["packages/naive/src/engine/roadmap-test.ts"]],
  ["roadmaps: instance", "node", ["packages/naive/src/engine/check-roadmap.ts"]],
  ["the site's marketing pages carry no internal text (Naive's terms and the frozen gate list in company/site/gate)", "node", ["packages/naive/src/engine/check-leaks.ts", "company/site/content/marketing", "--venture", "company/site/gate"]],
  ["the site's marketing pages carry no internal text", "node", ["packages/naive/src/engine/check-leaks.ts", "company/site/content/marketing"]],
  ["roles: the role library (every role file valid against role.schema.json, its id its folder, every verifier a known role and never itself, ids and aliases unique, no person role with an agent tier, every library role.ts a valid program) (EE-229, EE-237)", "node", ["packages/naive/src/checks/check-roles.ts"]],
  ["roles: every PCF element of levels 1 to 3 has a responsible or accountable role (EE-232)", "node", ["packages/naive/src/checks/check-roles.ts", "--complete", "--level", "3"]],
  ["roles check broken on copies of the role library and on a venture's own roles (EE-229)", "node", ["packages/naive/src/checks/check-roles-test.ts"]],
  ["pcf-roles: packages/naive/src/functions/pcf-roles.json is what the role library's pcf fields generate, so the link between roles and PCF elements is held both ways (regenerate with node packages/naive/importers/pcf-roles.ts) (EE-232)", "node", ["packages/naive/importers/pcf-roles.ts", "--check"]],
  ["pcf-roles generator: links turned around, sorted, stale and unknown elements refused, on copies of the library (EE-232)", "node", ["packages/naive/src/engine/generators/pcf-roles-test.ts"]],
  ["role tools: the ceiling a role declares (its own tools, else its function module's clusters, else its portfolio's as preferred), the catalog's required-or-preferred split, which connections fill each entry, and the cap on a business's configuration (EE-311)", "node", ["packages/naive/src/engine/role-tools-test.ts"]],
  ["tool lock: each tool a role requires bound, degraded or unmet, an element locked for workers by an unmet one and never by a degraded one, a hole not judged, and due, the loop, naive blocked, naive agent run, the workflow runner and a worker's write through the router (EE-487)", "node", ["packages/naive/src/interfaces/tool-lock-test.ts"]],
  ["role programs: the default checks from role.json, the architect's and product and design lead's role.ts over an in-memory VentureFs, findings logged with lint role, and naive role check (EE-237)", "node", ["packages/naive/src/checks/role-program-test.ts"]],
  ["a role's instructions are rendered from its role.json alone: derived sections, guidance as data, the rules every role keeps, and no role keeps a SKILL.md (EE-346)", "node", ["packages/naive/src/roles/render-test.ts"]],
  ["page layout: the container catalog holds against the marketing matrix, messages land in their containers in sitemap order, loose words, refused kinds, doubled slots and a second h1 are named, and a container source with a forbidden framework or a raw colour is refused (EE-280)", "node", ["packages/naive/src/roles/web-and-digital-interface-designer/layout-test.ts"]],
  ["every library role's program runs clean with no venture (EE-237)", "node", ["packages/naive/src/checks/role-check.ts", "--all"]],
  ["delegation: template (grants within the grantor's, chains reach the founder, no self-verification)", "node", ["packages/naive/src/checks/check-delegation.ts"]],
  ["a role merges only inside its grant's scope, whichever of the decision or its chosen candidate names the files (EE-211)", "node", ["packages/naive/src/interfaces/tests/grant-scope-merge-test.ts"]],
  ["delegation and the verification substrate (cases that must fail)", "node", ["packages/naive/src/interfaces/tests/delegation-test.ts"]],
  ["docs claim only what is built (commands, flags, files and routes in the docs, master docs and skills)", "node", ["packages/daedalus/src/checks/docs-claims-test.ts"]],
  ["ci paths: a plan edit (JSON under docs/master/ or docs/decisions/) runs the suite but stays docs for the preflight", "node", ["packages/daedalus/scripts/ci-plan-data-test.ts"]],
  ["ci paths: a docs-only change skips the suite, and the site job starts only for the website and the files it imports", "node", ["packages/daedalus/scripts/ci-paths-test.ts"]],
  ["doc claims pinned to source lines: fresh, moved, stale, broken and unlocked, on lines in memory", "node", ["packages/daedalus/src/checks/doc-pins-test.ts"]],
  ["doc claims pinned to source lines: --fix-pins records and drops, --renumber-pins repins, --confirm takes a stale claim back, none writes without --by", "node", ["packages/daedalus/src/checks/doc-pins-cli-test.ts"]],
  ["governance: examples", "node", ["packages/naive/src/checks/check-governance.ts", "packages/naive/src/records/examples/workspace"]],
  ["the canonical core and frameworks for thinking (telos-to-goals, canonical exit criteria, fallback)", "node", ["packages/naive/src/interfaces/tests/canonical-core-test.ts"]],
  ["frameworks map onto canonical records only", "node", ["packages/naive/src/engine/check-frameworks.ts"]],
  ["a founder's own frameworks and playbooks (list, new, check, publish --dry-run)", "node", ["packages/naive/src/engine/user-frameworks-test.ts"]],
  ["transcript diagnosis (human words only, redacted first, one raw draft per run)", "node", ["scripts/diagnose-transcripts-test.ts"]],
  ["dependency rules (no new cycle between units, one version per shared dependency)", "node", ["packages/daedalus/scripts/dependency-rules.ts"]],
  ["dependency rules break on copies that violate them", "node", ["packages/daedalus/scripts/dependency-rules-test.ts"]],
  ["code placement (every file under packages/ sits in the lowest folder that contains everything using it, or below it, beyond the shrink-only list in packages/daedalus/scripts/code-placement.json, EE-523)", "node", ["packages/daedalus/scripts/code-placement.ts"]],
  ["code placement breaks on copies that violate it (EE-523)", "node", ["packages/daedalus/scripts/code-placement-test.ts"]],
  ["layer rules (every source file has a layer in packages/daedalus/scripts/layers.json, and no import goes the wrong way between layers beyond the list in packages/daedalus/scripts/layer-rules.json, which may only shrink)", "node", ["packages/daedalus/scripts/layer-rules.ts"]],
  ["layer rules break on copies that violate them", "node", ["packages/daedalus/scripts/layer-rules-test.ts"]],
  ["stack rules (every source file has a stack layer in packages/daedalus/scripts/stack-layers.json, and no file tagged model, harness or runtime sits outside packages/naive/src/interfaces/ beyond the list in packages/daedalus/scripts/stack-rules.json, which may only shrink)", "node", ["packages/daedalus/scripts/stack-rules.ts"]],
  ["stack rules break on copies that violate them", "node", ["packages/daedalus/scripts/stack-rules-test.ts"]],
  ["the stack register (every name a tracked package.json or pin file holds is in packages/daedalus/scripts/stack-register.json at the version it pins, and each entry names a view that exists or none, EE-355)", "node", ["packages/daedalus/scripts/check-stack-register.ts"]],
  ["the stack register check breaks on copies that violate it", "node", ["packages/daedalus/scripts/check-stack-register-test.ts"]],
  ["vendored repositories match their pins (tools/repos/effect is the installed effect version)", "node", ["packages/daedalus/scripts/vendored.ts"]],
  ["the vendored XState source is the one in XState's own repository at its release tag (asks github.com)", "node", ["packages/daedalus/scripts/vendored.ts", "--upstream"]],
  ["vendored check breaks on copies", "node", ["packages/daedalus/scripts/vendored-test.ts"]],
  ["quick-check: a plan and a list longer than a pipe holds reach the program that reads them whole (EE-515)", "node", ["packages/daedalus/scripts/quick-check-pipe-test.ts"]],
  ["quick-check: a new checker, lint or gate runs every test that lists the checkers, and a new helper beside them does not", "node", ["packages/daedalus/scripts/quick-check-test.ts"]],
  ["pr-watchdog: a required check that never started, stopped or hangs, and a green pull request with auto-merge off, are found; drafts, hold and red checks are not", "node", ["packages/daedalus/scripts/ship/pr-watchdog-test.ts"]],
  ["the PR watchdog on slow rounds: a check whose workflow is queued or running is at work, not never started (EE-347)", "node", ["packages/daedalus/scripts/ship/pr-watchdog-running-test.ts"]],
  ["branch sweep: a branch whose pull request merged, or closed a week ago, is deleted; one with an open pull request, new commits or no pull request is kept or reported", "node", ["packages/daedalus/scripts/ship/branch-sweep-test.ts"]],
  ["md-reflow: one sentence per line over bullets, tables, headings and code, the guarded splits left alone, joining the lines back gives the input bytes, and --check and --same refuse what they should", "node", ["packages/daedalus/scripts/md-reflow-test.ts"]],
  ["to-ts: references to a converted module are rewritten, others left", "node", ["packages/daedalus/scripts/to-ts-test.ts"]],
  ["effect-codemods: a node:fs call becomes a VentureFs call and its callers become Effects across files, a print becomes out or a log, a throw becomes a tagged error with the error set widened, an async function becomes an Effect.fn, a run away from an entry point is listed, a refusal holds back the files that call it, a test gains a runSync instead, and a second run changes nothing", "node", ["packages/daedalus/scripts/effect-codemods/codemods-test.ts"]],
  ["reference-methods: every reference names the research method that found it, filled from its id or kind after kind, a rerun writes nothing, and a reference no rule places fails (EE-233)", "node", ["packages/naive/importers/reference-methods-test.ts"]],
  ["storage-needs: a record type's storage needs are declared or its category's defaults, a type with no category is listed, together is named back, the three stores state the page's values, and fits names every unmet need and writes nothing (EE-486)", "node", ["packages/naive/src/records/storage-needs-test.ts"]],
  ["record-type-modules: every record type held to a schema, its own or one it shares, has one generated module, the committed modules match a fresh render with none left over, and a handle names its record type by a literal id and decodes a record against the type's JSON Schema (EE-483)", "node", ["packages/naive/importers/record-type-modules-test.ts"]],
  ["record-type-modules source role: a module carries sourceRole only when the data model declares it, and a handle with none reads null (EE-390)", "node", ["packages/naive/importers/record-type-modules-source-role-test.ts"]],
  ["the acts of every kind generated from a record schema: a person's event moves the record for a person and leaves it for an agent or a worker, a system's event only for that system, and nothing leaves an absorbing state; the fixture the kind contracts name (EE-300, EE-348)", "node", ["packages/naive/src/engine/kinds/record-acts-test.ts"]],
  ["supply chain kinds: every move a supplier and a purchase order may make and may not, for a person, an agent and Naive's code", "node", ["packages/naive/src/engine/kinds/supply-chain-kinds-test.ts"]],
  ["supply chain at the router's door: an agent's write waits, a retired supplier and a cancelled order stay so, and a killed order goes on", "node", ["packages/naive/src/interfaces/tests/supply-chain-door-test.ts"]],
  ["never overpaid: what is approved plus what is paid against one bill never passes what it owes, for a founder's two commands, an edit of an approved payment, an agent, and two approvals at once (FN-1, InvoicePayment.tla)", "node", ["packages/naive/src/engine/kinds/payment-test.ts"]],
  ["the books balance: a journal entry is not issued, started or edited out of balance in any currency, compared as decimals, a draft may be, and an entry already on file still loads", "node", ["packages/naive/src/engine/kinds/journal-entry-test.ts"]],
  ["a budget is a person's: what an agent writes of one, a new one included, waits for a person and changes nothing live, and a person's own write is live at once", "node", ["packages/naive/src/router/budget-held-test.ts"]],
  ["service delivery kinds: every move an offer, an engagement, a change of scope and a deliverable may make, written out by hand, and every pair of states they may not, for a person, an agent and Naive's own code", "node", ["packages/naive/src/engine/kinds/service-delivery-kinds-test.ts"]],
  ["service delivery at the router's door: an agent offers nothing for sale and accepts nothing for the client, a cancelled engagement stays so and no deliverable is lost when two people act at once, and one killed halfway goes on", "node", ["packages/naive/src/interfaces/tests/service-delivery-door-test.ts"]],
  ["capabilities kinds: every move a process and a postmortem may make, written out by hand, and every pair of states they may not, for a person, an agent and Naive's own code", "node", ["packages/naive/src/engine/kinds/capabilities-kinds-test.ts"]],
  ["capabilities at the router's door: an agent adopts no process and reviews no postmortem, a retired process and a closed postmortem stay so when two people act at once, and one killed halfway goes on", "node", ["packages/naive/src/interfaces/tests/capabilities-door-test.ts"]],
  ["risk and compliance kinds: every move an obligation may make, written out by hand, and every pair of states it may not, for a person, an agent and Naive's own code", "node", ["packages/naive/src/engine/kinds/obligations-kinds-test.ts"]],
  ["obligations at the router's door: an agent never says a duty was met, a duty ruled out stays so when two people act at once, and one killed halfway goes on", "node", ["packages/naive/src/interfaces/tests/obligations-door-test.ts"]],
  ["assets kinds: every move a lease and an item on the asset register may make, written out by hand, and every pair of states they may not, for a person, an agent and Naive's own code", "node", ["packages/naive/src/engine/kinds/assets-kinds-test.ts"]],
  ["assets at the router's door: an agent's lease and item wait, an ended lease and a disposed item stay so when two people act at once, and a lease killed halfway goes on", "node", ["packages/naive/src/interfaces/tests/assets-door-test.ts"]],
  ["record-kinds: a record schema's transitions block is held to its published shape, merges with the shared lifecycle it extends, becomes a kind the machine accepts, and the door passes, holds or refuses a write by the table alone (EE-300, EE-305)", "node", ["packages/naive/importers/record-kinds-test.ts"]],
  ["import-pcf: APQC's PCF hierarchy is written to pcf.json sorted and one element per line, the same hierarchy always gives the same bytes, and the committed file is its output (EE-165)", "node", ["packages/naive/importers/import-pcf-test.ts"]],
  ["import-onet: an O*NET release becomes a compact reference of occupations, work activities and their links, sorted, a rerun writes the same bytes, and a release it cannot use is refused (EE-232)", "node", ["packages/naive/importers/import-onet-test.ts"]],
  ["element anatomy: every part sits in a listed group, every group has a part, rule ids are derived from their part, levels and lone performer, and every part, level and performer is covered by exactly one rule (EE-302)", "node", ["packages/naive/src/checks/check-anatomy.ts"]],
  ["element anatomy check: each rule breaks on a copy of the parts and the profiles (EE-302)", "node", ["packages/naive/src/checks/check-anatomy-test.ts"]],
  ["venture graph coverage: every element graph node kind and every schema status field is a node kind or listed with a reason of a fixed class, and the list only shrinks (EE-305)", "node", ["packages/naive/src/checks/check-graph-coverage.ts"]],
  ["venture graph coverage check: each rule breaks on a copy (EE-305)", "node", ["packages/naive/src/checks/check-graph-coverage-test.ts"]],
  ["business folder check (B18): the conventions, route, state and acts rules each break on a copy, and a copy of the relay example passes once it names its conventions", "node", ["packages/naive/src/checks/check-folder-test.ts"]],
  ["decisions beside their function (B18): a folder's records take a decision in decisions/ and under a function's folder in one order, a decision in another function's folder and one id in two files are findings, and the shipped examples pass", "node", ["--test", "packages/naive/src/interfaces/decisions-by-function-test.ts"]],
  ["business folder check, the decider rule: a decision that claims decided names the person who decided it, a signer still unverified passes, and an open decision needs no one (B6, B18)", "node", ["packages/naive/src/checks/check-folder-decider-test.ts"]],
  ["business folder check, records in draft: a draft with required fields missing passes and is listed as still to fill, and every other error, state and record type fails as before (EE-496, B7, B18)", "node", ["packages/naive/src/checks/check-folder-draft-test.ts"]],
  ["a record in draft: which states are draft, what a draft may lack, and an incomplete record may not leave it (EE-496, B7)", "node", ["packages/naive/src/engine/record-draft-test.ts"]],
  ["leaving draft at the door: a person who accepts a draft with gaps is refused and told each field still to fill (EE-496, B7)", "node", ["packages/naive/src/router/leave-draft-test.ts"]],
  ["who moves a goal, a risk, a bug and a support case: only a person makes a person's move and a model moves none of them, with who may fire each event read from the kind's contract (EE-628, EE-348)", "node", ["--test", "packages/naive/src/engine/kinds/bug-test.ts", "packages/naive/src/engine/kinds/goal-test.ts", "packages/naive/src/engine/kinds/risk-test.ts", "packages/naive/src/engine/kinds/support-case-test.ts"]],
  ["gap tables: every master design view and node kind answers the 12 gap questions, or is listed as missing, and the list only shrinks (EE-341)", "node", ["packages/daedalus/src/checks/check-gap-table.ts"]],
  ["gap table check: each rule breaks on a copy (EE-341)", "node", ["packages/daedalus/src/checks/check-gap-table-test.ts"]],
  ["shared gap answers: a record type answers only its own questions, and fails without them (EE-341)", "node", ["packages/daedalus/src/checks/shared-gap-rows-test.ts"]],
  ["page gap table: each rule for a page under a view breaks on a copy (EE-485)", "node", ["packages/daedalus/src/checks/check-gap-table-pages-test.ts"]],
  ["page gap table: an open row on a page is owned in the not-built ledger and passes both checks (EE-485)", "node", ["packages/daedalus/src/checks/check-not-built-pages-test.ts"]],
  ["view header: every master design view has the header rows, a Serves row citing an A0 driver, resolving Evidence links and no old section numbers, or is listed, and the list only shrinks (EE-346)", "node", ["packages/daedalus/src/checks/check-view-header.ts"]],
  ["view header check: each rule breaks on a copy (EE-346)", "node", ["packages/daedalus/src/checks/check-view-header-test.ts"]],
  ["view sections: every master design view has EE-406's 13 sections with text under each and the eight aspects on its black box and white box (EE-406)", "node", ["packages/daedalus/src/checks/check-view-sections.ts"]],
  ["view bindings: every white-box aspect answer names a binding that resolves, or none with a reason (EE-410)", "node", ["packages/daedalus/src/checks/check-view-bindings-test.ts"]],
  ["view sections check: each rule breaks on a copy (EE-355)", "node", ["packages/daedalus/src/checks/check-view-sections-test.ts"]],
  ["draft check: Daedalus's rules read a draft wherever it sits, each breaks on a copy, and every view on main passes as a draft of itself (EE-527)", "node", ["packages/daedalus/src/checks/check-draft-test.ts"]],
  ["draft check: a record type the shared gap table answers for owes only its own rows in a draft too (EE-603)", "node", ["packages/daedalus/src/checks/check-draft-shared-rows-test.ts"]],
  ["design grid: every design in the repository answers each question in each aspect of each place it touches, and names only parts and proofs that are there (EE-556)", "node", ["packages/daedalus/src/checks/check-design-grid.ts", "--landing"]],
  ["design grid check: each cell, part and proof taken out of a whole design is named (EE-556)", "node", ["packages/daedalus/src/checks/check-design-grid-test.ts"]],
  ["plumbing: a part is found where the code defines it, and a test by its name, never where they are only mentioned (EE-556)", "node", ["packages/daedalus/src/standard/plumbing-test.ts"]],
  ["stand-ins: a test that runs against a stand-in is found from the files it loads or starts (EE-556)", "node", ["packages/daedalus/src/standard/stand-ins-test.ts"]],
  ["Daedalus's skills: the plugin is listed and enabled, every skill's links resolve, and the way in names every instruction (EE-527)", "node", ["packages/daedalus/src/checks/daedalus-skills-test.ts"]],
  ["view sections, list retired: a view with one section removed fails and is named, and no list excuses it (EE-406, EE-409)", "node", ["packages/daedalus/src/checks/view-sections-retired-test.ts"]],
  ["view interfaces: every uses edge in a view's interface.json resolves, answered requests name a person, and README links between views with no edge are listed, a list that only shrinks (EE-379)", "node", ["packages/daedalus/src/checks/check-view-interfaces.ts"]],
  ["view interfaces check: each rule breaks on a copy (EE-379)", "node", ["packages/daedalus/src/checks/check-view-interfaces-test.ts"]],
  ["design docs: the D11 docs gates (platform word, binding terms, B concepts bound, runtime view, bug paths, model pins) hold, or their findings are listed, and the list only shrinks (EE-346)", "node", ["packages/daedalus/src/checks/check-design-docs.ts"]],
  ["design docs text gates: each rule breaks on a copy (EE-346)", "node", ["packages/daedalus/src/checks/check-design-docs-text-test.ts"]],
  ["design docs model gates: each rule breaks on a copy (EE-346)", "node", ["packages/daedalus/src/checks/check-design-docs-models-test.ts"]],
  ["build contract gates: each rule breaks on a copy (EE-348)", "node", ["packages/daedalus/src/checks/kind-contract-test.ts"]],
  ["roadmap-item kind: the state is the first unmet gate (standing, items it follows, a person, what it lists, then decisions, builds and the lowest level of its views), derived and never stored, and an item has no events (D12)", "node", ["packages/naive/src/engine/kinds/roadmap-item-test.ts"]],
  ["build kind: the state is the first unmet gate (views, five-step coverage, decisions), derived and never stored, and a build has no events (EE-339)", "node", ["packages/naive/src/engine/kinds/build-test.ts"]],
  ["route kind: locked beats held beats open, and a route has no events of its own (EE-305)", "node", ["packages/naive/src/engine/kinds/route-test.ts"]],
  ["decision kind: only a person decides, withdraws or reopens, withdrawn absorbing, a late reopen only with an override and a reason, and the door reading a decision record's write (EE-306)", "node", ["packages/naive/src/engine/kinds/decision-test.ts"]],
  ["decisions name a person: the router refuses a decided decision approved by a role or by a name nobody in the business has, in an accepted draft too (EE-058)", "node", ["packages/naive/src/engine/kinds/decision-by-person-test.ts"]],
  ["workflow run kind: absent, running, waiting, finished, failed and abandoned on the one machine, the end states absorbing, only a person answering or abandoning, a waiting run never finishing, and a run line with its verdicts folded to its state (EE-227, EE-300)", "node", ["packages/naive/src/engine/kinds/workflow-run-test.ts"]],
  ["naive disclose never marks a document for a party for the founder: drafting, approving and sending one are refused with the audiences that may be used, and a person withdraws an old one (EE-334, EE-303)", "node", ["packages/naive/src/interfaces/tests/disclose-founder-test.ts"]],
  ["connection kind: declared, connected, failing and the absorbing revoked; only a person connects or revokes one, calls failing and succeeding are the system's, and the door decodes one write into one event (EE-310)", "node", ["packages/naive/src/engine/kinds/connection-test.ts"]],
  ["who may approve: a process marked as an agent is held and logged as that agent when it says a person approved, and a call that says it is a person and gives an agent's own name is refused; an agent's edit of a record a person approved is held for every kind (EE-300)", "node", ["packages/naive/src/interfaces/tests/approval-door-test.ts"]],
  ["a document a person approved keeps their words: an agent's or a program's change, approval or taking back is held, and its publish refused, and a person's writes pass (EE-312, EE-300)", "node", ["packages/naive/src/interfaces/tests/approved-artifact-test.ts"]],
  ["a new version of a document a person approved waits beside it: the approved words and name stay until a person takes the new one, which then carries their name (EE-543, EE-312)", "node", ["packages/naive/src/interfaces/tests/new-version-waits-test.ts"]],
  ["the record door: a record whose schema carries a transitions block is admitted at the one door, so a move the table has no row for is refused for a person too and a move only a person makes is held for an agent, over a bug, a meeting with its agenda items and a goal (EE-305, EE-300)", "node", ["packages/naive/src/interfaces/tests/record-door-test.ts"]],
  ["signing an act: a signature verifies only for its own act and key, and judgeSigned names each way a signed act fails to stand (signed identity)", "node", ["packages/naive/src/core/signing-test.ts"]],
  ["signing-key kind: proposed, active and the absorbing revoked; only a person activates or revokes, the root alone bootstraps the first person key, the last one is never revoked, and a key revoked under the lock signs nothing (signed identity)", "node", ["packages/naive/src/engine/kinds/signing-key-test.ts"]],
  ["box kind (D13 section 10.1): absent, provisioning, importing, active, suspended, closing and the absorbing deleted; a person's acts only from a person, with the close right, the door's reports only from the door's code, the delete only from the cleanup singleton after the 30-day grace period and the final archive, and the Box.tla bug paths refused (EE-300, EE-344)", "node", ["packages/naive/src/engine/kinds/box-test.ts"]],
  ["signed identity end to end: bootstrap, unsigned person acts refused, signed ones kept on the provenance line, forged holders, replays and stale acts refused, and check-signatures catching an edited line", "node", ["packages/naive/src/interfaces/tests/signed-identity-test.ts"]],
  ["a client signs one HTTP act: a person signature is a person act, a replay and a changed body are refused, a worker token cannot sign a person act, and a header that is not a signed act writes nothing", "node", ["packages/naive/src/interfaces/tests/api-signer-test.ts"]],
  ["the connection door: an agent's connect or revoke is refused and writes nothing, a person's lands, a jump the table has no row for is refused, and a revoked connection stays revoked (EE-310)", "node", ["packages/naive/src/interfaces/tests/connection-door-test.ts"]],
  ["what each activity's document must contain, held against the records it writes: a held item names a field the schema really defines, on a record the activity really writes, an absent item names a way to close it, and the gap may only shrink", "node", ["packages/naive/src/checks/check-document-contents-test.ts"]],
  ["every function's document register covers all its activities, says where each row comes from, and claims no field that is not there", "node", ["packages/naive/src/checks/document-registers-test.ts"]],
  ["a master record keeps the period each of its versions held, on a real Postgres: a later version closes the old period instead of overwriting it, two writes on one day leave one row, the database refuses an overlap, and every period is made again from the history", "node", ["packages/naive/src/store/postgres/shape/dated-test.ts"]],
  ["the idea graph worked out from the idea map: the coaching example gives the graph that used to be stored beside it, a change upstream changes the hash of what builds on it and of nothing else, and ten layers of ten ideas are worked out at once", "node", ["packages/naive/src/functions/strategy/1.2-develop-business-strategy/idea-graph-test.ts"]],
  ["record types worked out when they are read (EE-639): the activity summary, the impact of a decision, the idea graph and the competitive landscape leave no file, their routes say what the other records say now, a file left at an address is not read, and the one writer refuses to store one", "node", ["packages/naive/src/router/computed-on-read-test.ts"]],
  ["what each record type's class obliges and whether the repository keeps it: the obligations of each class, every rule broken on a made-up type, the counts and the real data model", "node", ["packages/naive/src/checks/check-record-obligations-test.ts"]],
  ["check-record-obligations: a count above the baseline fails, one below it fails and says what to lower it to, one obligation never pays for another, --fix lowers and never raises, and the real data model equals the baseline", "node", ["packages/naive/src/checks/check-record-obligations-baseline-test.ts"]],
  ["record obligations: an event's table is never dated, a type worked out on read has no file, and each count of unkept obligations and of record types with no class equals record-obligations.json, which only shrinks (check-record-obligations.ts, EE-409)", "node", ["packages/naive/src/checks/check-record-obligations.ts"]],
  ["where every document fetches from and everywhere each record is fetched to: the field paths of a list, a table and a caret, a section that reads nothing, a path no record type resolves to, the handwritten sections held to no record, and both directions over the real catalog", "node", ["packages/naive/src/checks/check-document-fetching-test.ts"]],
  ["the headings noted from the documents a register's sourced rows cite: a row that names too few or none, a passage instead of a heading, a list left to a person that grows, which sources a change opens, the text of a PDF, an Office file, an old Word file and a page, and a site that refuses, stumbles or is gone", "node", ["packages/naive/src/checks/check-document-sources-test.ts"]],
  ["the sources check run whole over a small repository: a change opens only what it touches, the merge queue opens nothing, and a site that gives no answer, or one with none of the headings, is asked again", "node", ["packages/naive/src/checks/check-document-sources-run-test.ts"]],
  ["the sources check and a site that is asked too often: it waits as long as the site says, up to a limit, asks one site for one address at a time, asks a silent site again over several minutes, and fails a source it could not open", "node", ["packages/naive/src/checks/check-document-sources-too-often-test.ts"]],
  ["every document register has the file of headings for its sourced rows, none stands on the list of those without, and two of Strategy's documents carry their clearer names (EE-746, EE-764)", "node", ["packages/naive/src/checks/registers-with-headings-test.ts"]],
  ["the document of every sourced row of a register is there and holds the headings noted from it: the sources this change touches are opened over the network, row by row, and a heading that is not found fails", "node", ["packages/naive/src/checks/check-document-sources.ts", "packages/naive/src/functions"]],
  ["what a business holds: a content item with no binding can never be filled, one whose record the business lacks is empty rather than impossible, one of several records holding it is enough, and the three counts add up to the contents", "node", ["packages/naive/src/interfaces/what-it-holds-test.ts"]],
  ["a document made from the records in the business's own tables: every section reads the record type its binding names, a copy follows the records and cites the version it was made of, a reader with no right gets it withheld rather than unwritten, a record taken back and a draft waiting for a person are not in it, and two records at one path are refused", "node", ["packages/naive/src/engine/document-records-test.ts"]],
  ["document component: filled by code from the records as they stand, approved by a person or by Naive within a limit the business set, computed with no approval, a stored computation whose figures a later write leaves standing, and stale once a record it binds moves", "node", ["packages/naive/src/engine/kinds/component-test.ts"]],
  ["who may act on a document component: only code fills or computes one, a person approves the version they read, an agent's yes is held as a draft, Naive approves only within a limit that is on the graph, and a yes a person took back stays with a person", "node", ["packages/naive/src/engine/kinds/component-who-test.ts"]],
  ["what a message to a document component may say: a yes or a fill whose list of records is not one is refused by the guard, for an agent and a person alike, and never stops the machine", "node", ["packages/naive/src/engine/kinds/component-message-test.ts"]],
  ["document kind: every state, event, actor and guard reading through one rung, only a person approves, an agent is refused at publish, the ladder holds, a published rung needs a decided decision, and staleness cascades up the ladder (EE-312)", "node", ["packages/naive/src/engine/kinds/document-test.ts"]],
  ["recipe kind: none, held, live and rollback-proposed on the one machine, only a person making a recipe live, the evaluator's keep held for a person, a failed holdout only over it, the monitor filing one question per live recipe and changing nothing else, and the experiment log folded to its state (EE-300, Recipe.tla)", "node", ["packages/naive/src/engine/kinds/recipe-test.ts"]],
  ["element anatomy cells: every shipped rule becomes a cell, a rule that is not required cites itself, the lowest member holds the cell, switched off by departments or a decision, a coverage defect is returned, and grade, complete and rollUp follow the state order (EE-302)", "node", ["packages/naive/src/engine/anatomy/cells-test.ts"]],
  ["element anatomy count: enumerate lists members by element, category, level, part, layer and state, not-applicable counts cells, and count is that list's length (EE-302)", "node", ["packages/naive/src/engine/anatomy/count-test.ts"]],
  ["element overlap: one accountable element per record type, an open decision for each overlap the data model and the source map do not settle, and a rerun files nothing (EE-302)", "node", ["packages/naive/src/engine/anatomy/overlap-test.ts"]],
  ["element anatomy framework cells: each part's members are the element's neighbours along the edges the parts catalog names, cellOf grades them, dropping one edge changes the cell, and naive anatomy show 3.5.1.6 matches a fixture (EE-302)", "node", ["packages/naive/src/engine/anatomy/framework-test.ts"]],
  ["element anatomy records: strategy's category and process groups read built on the six parts that had no home, and each broken copy fails (EE-302)", "node", ["packages/naive/src/checks/check-element-anatomy.ts"]],
  ["element anatomy records check: an empty part, a missing practice, link or control, and a wrong element, name, function or provenance each fail on a copy (EE-302)", "node", ["packages/naive/src/checks/check-element-anatomy-test.ts"]],
  ["element anatomy per function: frameworkCells builds each element's cells, a level 4 cell cites the inherited rule, and rollUp keeps a parent incomplete while a child is (EE-302)", "node", ["packages/naive/src/engine/anatomy/function-cells-test.ts"]],
  ["element anatomy business layer: a switched-off part is not applicable and cites departments or the decision, and naive anatomy count on the coaching example matches a fixture (EE-302)", "node", ["packages/naive/src/engine/anatomy/business-test.ts"]],
  ["NAICS check: the Census NAICS 2022 list as data keeps a reference source, unique codes, levels that agree with the codes and every parent, with each ranged sector (31-33, 44-45, 48-49) the parent of the subsectors under it (EE-278)", "node", ["packages/naive/src/checks/check-naics-test.ts"]],
  ["import-naics: the Census 2-6 digit codes workbook, read as published, is written to naics.json sorted and one code per line with its level, the same workbook always gives the same bytes, a workbook it cannot use is refused, and the committed file is its output (EE-278)", "node", ["packages/naive/importers/import-naics-test.ts"]],
  ["NAICS hierarchy: a code's level, parent, ancestors nearest first and children, ranged sectors included, on a small file and the committed one (EE-278)", "node", ["packages/naive/src/engine/naics-test.ts"]],
  ["the element slot kind: absent, proposed, declared and verified on the one machine, a proposal never over a choice, only a person declaring, clearing or confirming, a proof verifying only a declared value below level 1, and a failed proof never taking back a person's confirmation (EE-302, B1)", "node", ["packages/naive/src/engine/kinds/element-slot-test.ts"]],
  ["the element kind: derived from its slot nodes, the weakest slot wins, and it refuses every event (B1, D2)", "node", ["packages/naive/src/engine/kinds/element-test.ts"]],
  ["the idea slot kind: empty, unconfirmed and confirmed on the one machine, a reading anyone's and kept only when it quotes the person's words at or above the no line, only a person setting, confirming or clearing a slot, and a reading never overwriting a confirmed slot (EE-279, EE-300)", "node", ["packages/naive/src/engine/kinds/idea-slot-test.ts"]],
  ["the idea slot engine: readiness to start, the next question, each act through the idea slot table and the schema to the workspace's provenance, only the idea's own person confirming, and naive idea listen reading the closed-answer slots through the judge seam and failing closed without a judge or --send (EE-278, EE-279)", "node", ["packages/naive/src/engine/idea-test.ts"]],
  ["two acts on one idea profile at once: a reading under way never overwrites what the person set or confirmed, neither act costs the other its slot, listen goes on past a slot the person took, and six commands at once all land (EE-279)", "node", ["packages/naive/src/engine/idea-race-test.ts"]],
  ["two commands on one idea at once: one idea resolves into one business unless a person overrides, an override keeps the resolution it replaced, seeding keeps what landed in venture.json meanwhile, and a new idea never writes over another (EE-114, EE-271, EE-279)", "node", ["packages/naive/src/engine/idea-resolve-race-test.ts"]],
  ["a person confirms an idea slot in exactly the words shown: show and next print the words and the command, a confirm of a reading replaced since is refused, writes nothing and shows the new words, and a confirm at a terminal that names no reading is refused (EE-279)", "node", ["packages/naive/src/engine/idea-words-test.ts"]],
  ["activity proposals: a rule picks rated cross-industry activities whose scores meet every condition, under the functions the venture lists; propose files one open decision per rule and function once, a decided one is left alone, and a venture's own lines in naive.config.json turn a rule off or replace its lines and an activity for a NAICS industry applies to a venture in it and merging a decided answer writes who performs each activity (EE-169 to EE-172)", "node", ["packages/naive/src/engine/activity-proposals-test.ts"]],
  ["import-scinet: SciNet's tasks become activities with their statement, source and scores, a rerun writes the same bytes, and other activities are kept (EE-167)", "node", ["packages/naive/importers/import-scinet-test.ts"]],
  ["import-spdx: an SPDX License List release becomes the identifiers alone, sorted and one per line, a rerun writes the same bytes, and a folder it cannot use is refused (EE-264)", "node", ["packages/naive/importers/import-spdx-test.ts"]],
  ["SPDX license expressions: every shape the grammar allows parses and names its identifiers, every shape it does not is refused with one reason, and the committed release holds the common licences (EE-264)", "node", ["packages/naive/src/engine/spdx-test.ts"]],
  ["authorship: examples", "node", ["packages/naive/src/checks/check-authorship.ts", "packages/naive/src/records/examples/software"]],
  ["authorship check: a licence that is no SPDX expression, a deprecated identifier, a role outside CRediT, a person the venture does not have, a role Naive does not know and a contributor credited twice; broken on venture folders made in the test (EE-264)", "node", ["packages/naive/src/checks/check-authorship-test.ts"]],
  ["activity (active minutes, days in the venture's zone, streak)", "node", ["packages/naive/src/engine/activity-test.ts"]],
  ["telos: examples", "node", ["packages/naive/src/checks/check-telos.ts", "packages/naive/src/records/examples/workspace"]],
  ["goals: examples", "node", ["packages/naive/src/checks/check-goals.ts", "packages/naive/src/records/examples/workspace"]],
  ["goal ledger: the lifecycle as a state machine, the goal tree with held drafts, a person settling a goal, and every version read back from provenance and the blob store (EE-210)", "node", ["packages/naive/src/engine/goals-test.ts"]],
  ["goals check: parents, successors, results, active goals and requirements that derive from a goal no longer live; broken on venture folders made in the test (EE-210)", "node", ["packages/naive/src/checks/check-goals-test.ts"]],
  ["goal ledger through the router: an agent proposes and is held, its settling write is never live, a person's lands, rewording an adopted goal is refused (EE-210)", "node", ["packages/naive/src/interfaces/tests/goal-ledger-test.ts"]],
  ["version scopes through the router: an agent's proposed cut of the vision lands, its commit, ship or supersede is held as a draft, a person's commit lands, and check-ventures passes on what was written (EE-264)", "node", ["packages/naive/src/interfaces/tests/version-scope-test.ts"]],
  ["derivation: the software example", "node", ["packages/naive/src/checks/check-derivation.ts", "packages/naive/src/records/examples/software"]],
  ["ventures: the coaching example", "node", ["packages/naive/src/checks/check-ventures.ts", "packages/naive/src/records/examples/coaching"]],
  ["derivation: the coaching example", "node", ["packages/naive/src/checks/check-derivation.ts", "packages/naive/src/records/examples/coaching"]],
  ["goals: the coaching example", "node", ["packages/naive/src/checks/check-goals.ts", "packages/naive/src/records/examples/coaching"]],
  ["problem trees: the coaching example", "node", ["packages/naive/src/checks/check-problems.ts", "packages/naive/src/records/examples/coaching"]],
  ["telos: the coaching example", "node", ["packages/naive/src/checks/check-telos.ts", "packages/naive/src/records/examples/coaching"]],
  ["governance: the coaching example", "node", ["packages/naive/src/checks/check-governance.ts", "packages/naive/src/records/examples/coaching"]],
  ["teams: the coaching example", "node", ["packages/naive/src/checks/check-team.ts", "packages/naive/src/records/examples/coaching"]],
  ["derivation check: the declared chain of goals, requirements, capabilities, bets and plans; a missing, dropped, superseded or unadopted parent, a circle and an orphan, broken on venture folders made in the test (EE-264)", "node", ["packages/naive/src/checks/check-derivation-test.ts"]],
  ["publishing gate: field visibility, leak canaries, internal terms", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/leaks-test.ts"]],
  ["field visibility: only a person sets public, the public reader, the publish check", "node", ["packages/naive/src/interfaces/tests/visibility-test.ts"]],
  ["internal terms: the founder-edited dictionary, its schema, warn and fail terms", "node", ["packages/naive/src/engine/internal-terms-test.ts"]],
  ["publish lint: copy distance, leaks, brand, claims, marks, personal data, secrets, and the findings loop", "node", ["packages/naive/src/engine/publish-lint-test.ts"]],
  ["lint findings log: one schema for the publish and artifact lints, append and read through VentureFs, report by rule, role and harness (EE-231)", "node", ["packages/naive/src/engine/lint-findings-test.ts"]],
  ["leak canaries: every internal record seeded, facts and both artifacts built through the publish build, only known leaks", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/canaries-test.ts"]],
  ["publish lint: copy distance, leaks, brand, claims, marks, personal data, secrets, and the findings loop", "node", ["packages/naive/src/engine/publish-lint-test.ts"]],
  ["publish build: every public word compiled through the gate; canaries reach no channel", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/publish-build-test.ts"]],
  ["publishing: build, the one-way/two-way door gate, the manifest, rollback, embargo, republish on change", "node", ["packages/naive/src/engine/publish-test.ts"]],
  ["publications: examples", "node", ["packages/naive/src/engine/check-publications.ts", "packages/naive/src/records/examples/workspace"]],
  ["decision versions: propose, approve, merge, rollback", "node", ["packages/naive/src/engine/decision-versions-test.ts"]],
  ["decision candidates: several ideas on one undecided record, one command to withdraw a question or an idea, the chosen idea written, a person's reopen (EE-211)", "node", ["packages/naive/src/interfaces/tests/decision-candidates-test.ts"]],
  ["one id names one idea on a decision: two under one id are refused when proposed or written, and a stored pair decides and merges nothing until each has its own (EE-211)", "node", ["packages/naive/src/interfaces/tests/decision-option-ids-test.ts"]],
  ["an agent proposes a target by its parts and never as a whole: refused at propose, mentura option add and the router's write of a decision, while a person's whole target, a part and the unattributed watch go on (EE-266, EE-211)", "node", ["--test", "packages/naive/src/interfaces/tests/target-proposed-by-part-test.ts"]],
  ["decision index: open-decision impact, phase weight and requirements, updates equal to a rebuild, rank history", "node", ["packages/naive/src/interfaces/tests/decision-index-test.ts"]],
  ["decision drafts: every held draft gets a decision that accepts it, several drafts of one strategy collection each their own, none waiting on its statement", "node", ["packages/naive/src/engine/decision-drafts-test.ts"]],
  ["decision queue: owning function, per-function index, cross-function score by phase weight and bound measures, themes, the queue in the index (EE-127)", "node", ["packages/naive/src/engine/decision-queue-test.ts"]],
  ["the views of the venture record: each view reads and writes only its own fields, a new section is seeded, the statements a write confirms, and the fields no view owns (strategy/core, strategy/industry)", "node", ["packages/naive/src/engine/venture-views-test.ts"]],
  ["the macrostep, run by XState, gives what SCXML's own procedures give on random charts, and the three shapes where they differ are refused (EE-549)", "node", ["packages/statechart/src/macrostep-test.ts"]],
  ["the machine runs a kind with nested states: regions, history, entry and exit, done events, replay from a checkpoint, and the rules of its tree (EE-499)", "node", ["packages/statechart/src/machine-statechart-test.ts"]],
  ["a state's own timers on the machine: entry starts one, leaving drops it, a recorded date wins over the rule, and what kindProblems refuses (EE-525)", "node", ["packages/statechart/src/machine-timers-test.ts"]],
  ["a thing with named states and checklists, as Essence 1.2 writes one: its state is worked out on every read, and its generated chart lands on the same state run on the machine (EE-727)", "node", ["packages/statechart/src/alpha-test.ts"]],
  ["a build as the four things Essence 1.2 gives for it: each state from a fact Daedalus has, the three facts a new build must answer, and the items left out with their reasons (EE-731, EE-736)", "node", ["packages/daedalus/src/essence/build-things-test.ts"]],
  ["what is seen of a real build becomes the facts its four things are judged on, with nothing guessed, and the lines a person reads (EE-731, EE-736)", "node", ["packages/daedalus/src/essence/facts-test.ts"]],
  ["what the state command asks GitHub of a build: the last run of each check on the pushed head, the verdict, the merge and the claim, and a failed read gives no fact (EE-731)", "node", ["packages/daedalus/src/essence/state-test.ts"]],
  ["two faults the Lean model found: a parallel finishes with its last region, and a kind starts in a top-level state (EE-499)", "node", ["packages/statechart/src/done-order-test.ts"]],
  ["every statechart feature the machine view lists runs on the conformance kind with nested states, its case fails on the kind without it, and a Lean case takes each row (EE-499)", "node", ["packages/statechart/src/conformance-features-test.ts"]],
  ["every flat kind follows its table on the statechart machine, in every state, on every event and under every answer of its guards (EE-499)", "node", ["packages/naive/src/engine/kinds/flat-on-macrostep-test.ts"]],
  ["kernel design: the kind contract refuses an undeclared guard read, an irreversible effect with no person, a wrong none, a missing slot and a hand-made guard", "node", ["packages/naive/src/platform/graph/kind-aspects-probe-test.ts"]],
  ["kernel goal: a person declares met only when the measures say reached, missed needs a passed due date, and progress is computed", "node", ["packages/naive/src/platform/graph/kernel-goal-test.ts"]],
  ["kernel design: a sealed checkpoint loses no line", "node", ["packages/naive/src/platform/graph/durable-design-test.ts"]],
  ["kernel design: a message waits for its sender's previous message to this receiver (prev, not line seq - 1) and for every message in after (models/causal-order)", "node", ["packages/naive/src/platform/graph/messages-test.ts"]],
  ["kernel design: a timer lives while its state is active, a release compares the dates a node waits on, and each due date is its own work (models/chained-timer, models/timer)", "node", ["packages/statechart/src/timers-test.ts"]],
  ["lean canvas: the shared kernel, owners from the data model, the gate-first roadmap, unlocks, each box at its own route (EE-155)", "node", ["packages/naive/src/engine/lean-canvas-test.ts"]],
  ["venture anatomy: every cell unknown at init, a router write raises confidence, as-of and valid-at time travel, S-K coverage, views, routes (EE-157)", "node", ["packages/naive/src/engine/venture-anatomy-test.ts"]],
  ["gate strength: evidence ladders per gate item, policies and presets, enforcement in the lifecycle, the CLI and the route (EE-156)", "node", ["packages/naive/src/engine/phase-gate-test.ts"]],
  ["gate calibration: interview counts, item minimums and boundaries, staleness, override policy and problem confirmation from the venture's market and industry, unknown cells as assumptions, the proposed decision, the CLI and the route (EE-157)", "node", ["packages/naive/src/engine/gate-calibration-test.ts"]],
  ["decision impact: a merge maps what depends on it across functions, marks it stale, proposes follow-ups", "node", ["packages/naive/src/engine/decision-impact-test.ts"]],
  ["decision reasons: cited reasons frozen at approval; a changed citation makes the decision stale", "node", ["packages/naive/src/interfaces/tests/decision-reasons-test.ts"]],
  ["publication: examples", "node", ["packages/naive/src/checks/check-publication.ts", "packages/naive/src/records/examples/workspace"]],
  ["venture types and people: examples", "node", ["packages/naive/src/checks/check-people.ts", "packages/naive/src/records/examples/workspace"]],
  ["people lint: role, hire, decision", "node", ["packages/naive/src/checks/lint-people-test.ts"]],
  ["observed org: null owners and decision-makers, no guessed founder or agent (EE-193)", "node", ["packages/naive/src/engine/observed-org-test.ts"]],
  ["provenance: examples", "node", ["packages/naive/src/platform/check-provenance.ts", "packages/naive/src/records/examples/workspace"]],
  ["traces: examples", "node", ["packages/naive/src/platform/check-traces.ts", "packages/naive/src/records/examples/workspace"]],
  ["recipes: the example venture's recipe, plan, experiment log and receptions agree (check-recipes)", "node", ["packages/naive/src/checks/check-recipes.ts"]],
  ["recipe types: naive typegen writes .naive/types/records.d.ts and recipes.d.ts in a venture; the example recipe rewritten to import type them lints, renders the same and type-checks in strict mode, and every other import is refused", "node", ["packages/naive/src/engine/recipes/types-test.ts"]],
  ["sources: examples", "node", ["packages/naive/src/platform/check-sources.ts", "packages/naive/src/records/examples/workspace"]],
  ["where-used: examples", "node", ["packages/naive/src/platform/check-where-used.ts", "packages/naive/src/records/examples/workspace"]],
  ["departments: examples", "node", ["packages/naive/src/checks/check-departments.ts", "packages/naive/src/records/examples/workspace"]],
  ["framework/platform boundary", "node", ["packages/naive/src/checks/check-boundary.ts"]],
  ["the type gate fails on what it must catch", "node", ["packages/naive/src/checks/check-types-test.ts"]],
  ["recipe sandbox: the example recipe renders; clock, random, import, eval, loop, state, fs and env each fail closed; 1,000 calls of 40 signals in one child", "node", ["packages/naive/src/engine/recipes/sandbox-test.ts"]],
  ["recipe sandbox where node_modules is a link, as in a git worktree that shares its packages: a recipe renders, and the child reads the QuickJS packages and no other file", "node", ["packages/naive/src/engine/recipes/sandbox-linked-packages-test.ts"]],
  ["recipe sandbox under main's read trace: the test of a linked node_modules passes with the trace preloaded in every process, which the sandbox's child may not read", "node", ["packages/naive/src/engine/recipes/sandbox-traced-test.ts"]],
  ["recipe scoring: losses, Brier, the seeded bootstrap and verdict; only people and producers settle a claim; a decision forecast resolves from a person's decided decision", "node", ["packages/naive/src/engine/recipes/scoring-test.ts"]],
  ["recipe eval sets: windows purged, an agent's write resolves nothing, the verdict identical over two runs; plan is a person's, check reports noise disagreements; a library behind another connector is read once confirmed, screened, and frozen", "node", ["packages/naive/src/engine/recipes/eval-set-test.ts"]],
  ["recipe hindsight: a decision forecast is scored by a person deciding its decision inside the window after the render, as the plan scores it", "node", ["packages/naive/src/engine/recipes/hindsight-test.ts"]],
  ["recipe routes: an agent's keep lands as a held draft, a discard is refused, a retry spends nothing; stale base, budget and gate refuse before scoring; no recipe file is written around the route", "node", ["packages/naive/src/interfaces/tests/recipe-routes-test.ts"]],
  ["recipe accept and monitor: the holdout check passes, fails and is overridden; a retry spends nothing; a regression on forward points proposes one rollback decision; the recipe kind holds a keep the gate passed and a masked call, and files one question per live recipe", "node", ["packages/naive/src/interfaces/tests/recipe-accept-test.ts"]],
  ["recipe budgets: a kill at any write of a landing is finished once by the next call and counted, and two processes over a dead one's lock spend one evaluation once (Landing.tla)", "node", ["packages/naive/src/interfaces/tests/recipe-budgets-test.ts"]],
  ["check-recipes breaks on copies: lint, exports, heard types, facts, projected pattern, plan sha and windows, the log's chain, bases, holdout of the tip, budgets, the live recipe, renders again and noise by ablation", "node", ["packages/naive/src/checks/check-recipes-test.ts"]],
  ["recipe knobs: read from the source, one value rewritten with every other byte unchanged, steps for numbers, booleans and rating floors", "node", ["packages/naive/src/engine/recipes/knobs-test.ts"]],
  ["recipe probes: a deterministic share of noise per consumer, the probe mark and its schema, propensities and the inverse propensity estimate", "node", ["packages/naive/src/engine/recipes/probes-test.ts"]],
  ["recipe probe outcomes: only a person records one, only for a signal a record surfaced; a second supersedes; an agent's is not read; the estimate scores a candidate against the live recipe from logged receptions", "node", ["packages/naive/src/engine/recipes/probe-outcomes-test.ts"]],
  ["recipe search: a fixture venture improves with no model; every knob step an agent's experiment write, held as a draft, none scored twice; stops at the budget", "node", ["packages/naive/src/interfaces/tests/recipe-search-test.ts"]],
  ["one writer per file: only the signal projector writes a projection record; a person is refused with the emit hint; the person's master record stays theirs", "node", ["packages/naive/src/interfaces/tests/projector-test.ts"]],
  ["the signal pull end to end: two ventures, one shared library, local corrections; a second pull writes nothing", "node", ["packages/naive/src/interfaces/tests/signals-pull-test.ts"]],
  ["durable signal pull: a pull killed after its first record write resumes with its plan, writes each record once and moves the cursor (EE-161)", "node", ["packages/naive/src/interfaces/tests/durable-signals-test.ts"]],
  ["rendering through recipes end to end: two ventures, naive recipes init and the example recipe, receptions beside each record, hindsight past the horizon; a second pull writes nothing", "node", ["packages/naive/src/interfaces/tests/recipe-render-test.ts"]],
  ["a recipe for a pattern with no [id] end to end: init, a pull renders the one record with its receptions, plan, check and scoring on the one subject, hindsight, monitor, check-recipes, the probe estimate and the lint", "node", ["packages/naive/src/interfaces/tests/recipe-whole-test.ts"]],
  ["check-signals: Naive's packages and the example library (types, worked cases, signals, the day log, listeners)", "node", ["packages/naive/src/checks/check-signals.ts"]],
  ["check-signals breaks on copies: each rule of signal libraries, types and listeners", "node", ["packages/naive/src/checks/check-signals-test.ts"]],
  ["kits' listeners: merged after packages and before frames and config, listeners_off, a listed kit not installed, a listener outside the kit's boundary, check-signals over installed kits", "node", ["packages/naive/src/checks/signals-kits-test.ts"]],
  ["competitors package: its open signal types and listeners hold together, its projections write records it owns, and every worked case matches its type and its records", "node", ["packages/naive/src/checks/competitors-package-test.ts"]],
  ["raw triage: the Jev request, sure labels file, unsure ones are held, a possible one-way door goes to a person", "node", ["packages/naive/src/engine/triage-test.ts"]],
  ["a customer's words without contact details: addresses, phone numbers and keys go, dates, order numbers and product ids stay", "node", ["packages/naive/src/platform/redact-contacts-test.ts"]],
  ["a customer's words without names: each place a name is written, and other words stay", "node", ["packages/naive/src/platform/without-names-test.ts"]],
  ["customer case triage (6.2.2.2, EE-258): severity, reason, what it concerns, duplicates, escalations and the route, then the real 6.2.2 program with a stand-in judge writing the sure labels, a person taking on an escalation, and no consent", "node", ["packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.2-analyze-problems-requests-and-inquiries/case-triage-test.ts"]],
  ["citation checks: the answer format, a fabricated quote caught by code, and the support check through the judge seam only on what passed (EE-260)", "node", ["packages/naive/src/engine/citations-test.ts"]],
  ["duplicate decisions: open decisions that share words are paired by code and a sure same question proposes a withdrawal a person runs, writing nothing (EE-262)", "node", ["packages/naive/src/engine/decision-duplicates-test.ts"]],
  ["spend matching: unlinked spend lines against unpaid tools and line pairs on a short list, the request without amounts, links, duplicates and overlaps from the judge, writing nothing (EE-262)", "node", ["packages/naive/src/engine/spend-match-test.ts"]],
  ["premise lint's judge: a vague term the word list missed, a paraphrase Jaccard missed, a contradiction, a related pair cleared, the band at most warn, and the word list and Jaccard with no judge (EE-262)", "node", ["packages/naive/src/checks/premise-lint-judge-test.ts"]],
  ["publish lint's claims judge: a claim the regular expressions miss, a harmless number cleared, the band at most warn, a claim its source contradicts, and the regular expressions with no judge (EE-262)", "node", ["packages/naive/src/engine/publish-lint-judge-test.ts"]],
  ["activity kinds' judge: a kind Choice and a person-kind Noul per activity, a person at the no line, an agent only on a clear no with a sure other, and the verb rule with no judge (EE-262)", "node", ["packages/naive/src/engine/activity-kinds-judge-test.ts"]],
  ["migrate grounding: each planned record's fields checked against its source text, the judge's confidence beside the agent's, an item below the line named in its note, and the self-report with no judge (EE-262)", "node", ["packages/naive/src/interfaces/tests/migrate-grounding-test.ts"]],
  ["interview coding: a staged Choice down the problem tree and three Nouls on the form reached, the band left uncoded, no transcript sent without consent, writing nothing (EE-262)", "node", ["packages/naive/src/engine/interview-coding-test.ts"]],
  ["handoff review: conformance and missing evidence settled by code, self-proof and review read against their evidence through the citation check, accept, rework or unsure, writing nothing (EE-262)", "node", ["packages/naive/src/engine/handoff-review-test.ts"]],
  ["the Obsidian mirror: one note per record with wikilinks, a Bases file per record type and saved view, a rerun that replaces only its own folder", "node", ["packages/naive/src/interfaces/harness/obsidian-test.ts"]],
  ["reading Obsidian document edits back into records through the router as the person", "node", ["packages/naive/src/interfaces/harness/obsidian-read-test.ts"]],
  ["the business folder: one plain-named folder per function the business runs, its pages from the document renderer, each open question under the function that owns it, and a rerun that writes nothing", "node", ["packages/naive/src/interfaces/folders-test.ts"]],
  ["the rules a person's agents read in the business folder: AGENTS.md at the top and in each function folder, the subagents and settings in .claude/, the Cursor rule, a rerun that writes nothing and a file a person changed that is kept", "node", ["packages/naive/src/interfaces/rules-test.ts"]],
  ["reading a person's edits to the business folder's pages back into the records, with an edited question refused and every page of a record that changed rendered again", "node", ["packages/naive/src/interfaces/folders-read-test.ts"]],
  ["the read-back test hears the watch's line however late it comes: with every line held back 15 seconds it still passes", "node", ["packages/naive/src/interfaces/folders-read-late-test.ts"]],
  ["the citation hook: the agent's last answer checked on Stop, blocking only with --block, and named by the Claude Code adapter (EE-260)", "node", ["packages/naive/src/interfaces/harness/citation-hook-test.ts"]],
  ["routing a classified task (lead agents rules 1 to 5): a one-way door or never-redelegated class to a person, one function to its agent, one portfolio to its lead, across portfolios to the lead accountable for the measure or else a person", "node", ["packages/naive/src/engine/route-task-test.ts"]],
  ["the venture graph's machine: the node id, the cause list, every outcome of step, replay with its timers and anomalies, describe and each rule of kindProblems", "node", ["packages/statechart/src/machine-test.ts"]],
  ["a step says which guards held and failed, a person passes the guard they name, replay reads the recorded answers, and an amend changes what the next guard reads (EE-499, EE-500, EE-525)", "node", ["packages/statechart/src/guard-answers-test.ts"]],
  ["the graph of an executable model: edges from each node's own state, harm to its roots in any graph, and ten thousand nodes read in time (EE-188, EE-501)", "node", ["packages/naive/src/platform/graph/model-graph-test.ts"]],
  ["Naive's kinds and Daedalus's in one model, over the real products: they break no rule together, and Daedalus's kinds need its words (EE-497, EE-498)", "node", ["scripts/naive-with-daedalus-test.ts"]],
  ["the kernel is out: its package and seven views are gone, nothing imports it, and effect-base and statechart import no product (EE-539)", "node", ["scripts/kernel-left-test.ts"]],
  ["the venture graph's timeline: one counter under one lock, old provenance lines decode, a retry returns its line, and a crash repairs the counter from the journals' tails", "node", ["packages/naive/src/platform/graph/timeline-test.ts"]],
  ["the venture graph's timeline upcasters: event versioning, pure v -> v + 1 upcaster chains, box pin move refusal without chain, non-rewriting reads, and Ed25519-signed release-pin snapshots (EE-391)", "node", ["packages/naive/src/platform/graph/upcasters-test.ts"]],
  ["the venture graph's timeline event versions wired into production: appendJournal stamps event versions, every production read goes through readUpcastedTimeline, and naive box pin move refuses a move with no upcaster chain and cuts exactly one signed snapshot per explicit move (b1-wire-timeline-versions, EE-391, EE-482)", "node", ["packages/naive/src/platform/graph/wire-timeline-versions-test.ts"]],
  ["propagation over the venture graph's edges: the fixpoint over the four graphs of the TLA model, order freedom on a cycle, each edge rule, and the derived pass", "node", ["packages/naive/src/platform/graph/propagate-test.ts"]],
  ["Naive's own words: they merge with the kernel's, match the vocabulary view, and no registered kind uses a word outside its vocabulary (EE-498)", "node", ["packages/naive/src/engine/kinds/naive-words-test.ts"]],
  ["Daedalus's own words: they merge with the kernel's and match the vocabulary view (EE-498)", "node", ["packages/daedalus/src/words-test.ts"]],
  ["the realizes edge: a module goes stale when its view moves past the pin, is orphaned when the view is deleted or retired, and only a build re-pins it (models/realizes)", "node", ["packages/daedalus/src/realizes-test.ts"]],
  ["the uses edge: a consumer pins a capability or interface member hash, goes stale when the hash moves, and is orphaned when the target is absent or gone (EE-379, EE-437)", "node", ["packages/daedalus/src/uses-test.ts"]],
  ["one replay over every node and the checkpoint cache: the three keys of the TLA model, a read as of an earlier clock, and checkState against a full replay", "node", ["packages/naive/src/platform/graph/checkpoints-test.ts"]],
  ["the timeline check: every example venture's old logs decode to the records as they stand, and a hand-edited judge log fails", "node", ["packages/naive/src/platform/check-timeline-test.ts"]],
  ["the field merge for offline sync: the five rules, removals, arrays merged by id, records created on both sides, key order is not a change", "node", ["packages/naive/src/platform/merge-test.ts"]],
  ["provenance re-chaining for offline sync: a working copy's lines are written again onto the store's chain, keep what they said and prove their original hash, and check-provenance refuses a tampered block, a wrong prev or no working copy", "node", ["packages/naive/src/core/rechain-test.ts"]],
  ["retrieval export: one cited document per record of the folder, a private or sensitive record left out, two runs byte-identical, nothing written inside the venture", "node", ["packages/naive/src/engine/retrieval-export-test.ts"]],
  ["detection arithmetic: Macmillan and Creelman worked examples, Wilson intervals, ROC area equals 2AFC, best criterion is an observed score", "node", ["packages/naive/src/engine/detection-test.ts"]],
  ["thresholds as detectors: shipped defaults hold today's constants, a venture's detector file moves the line, overrides keep precedence, yes_when below matches the gate", "node", ["packages/naive/src/engine/detectors-test.ts"]],
  ["founders before ventures: opaque ids, ideas, references, inspirations, _private/ secrets, only the founder confirms", "node", ["packages/naive/src/engine/founders-test.ts"]],
  ["founders: examples", "node", ["packages/naive/src/engine/founders.ts", "check", "packages/naive/src/records/examples/workspace"]],
  ["term engine: bad tests rejected, relations total, freezing notices change", "node", ["packages/naive/src/terms/engine-test.ts"]],
  ["data labels: a generated record under a venture passes nothing, an accepted observed record is not gold, a sourced record with a method is estimated", "node", ["packages/naive/src/terms/labels-test.ts"]],
  ["eval terms: a held-out id in an exemplar does not pass, and a label an agent set does not pass", "node", ["packages/naive/src/terms/evals-test.ts"]],
  ["raw source write: text.md with the record, naive check passes, a second write, a duplicate text and a linkedin.com url are refused", "node", ["packages/naive/src/interfaces/tests/raw-source-write-test.ts"]],
  ["every glossary term admitted: valid test, cross-run, Lean theorems named (regenerate with node packages/naive/src/terms/admit.ts)", "node", ["packages/naive/src/terms/admit.ts", "--check"]],
  ["no symbolic check bypasses EE-095: each check and gate is registered, and a symbolic one reaches the engine, admit or a Lean theorem", "node", ["packages/naive/src/terms/bypass-guard-test.ts"]],
  ["Lean agreement: every theorem an admitted term cites is declared in packages/naive/lean/Naive, and every Lean concept has an admitted term", "node", ["packages/naive/src/terms/lean-agreement-test.ts"]],
  ["faithful author: the process is the author, a subject named with --name is not, and an agent cannot override a phase", "node", ["packages/naive/src/terms/authorship-test.ts"]],
  ["Lean ontology concepts: a two-noun fixture regenerates both, --check catches an edited noun, name clashes stop the run", "node", ["packages/naive/src/terms/gen-concepts-test.ts"]],
  ["upper ontology: every noun reaches exactly one top category through broader (term top-category); an orphan, a noun with two top categories and a cycle are named", "node", ["packages/naive/src/terms/upper-test.ts"]],
  ["ontology catalog: one name@function scope per function, imports acyclic (term layer, L2), every term defined or imported; a cycle is printed and a missing term is an open item for its owning scope", "node", ["packages/naive/src/terms/catalog-test.ts"]],
  ["standards catalog: each id is its file name, every noun and record type named exists, an adopted or mapped standard names a user, an unconfirmed one says why (EE-150)", "node", ["packages/naive/src/terms/standards-test.ts"]],
  ["adopted standards: every standard a sentence of docs/master says the design adopts has an adopted record in the standards catalog (EE-356, EE-357)", "node", ["packages/naive/src/terms/standards/check-adopted.ts"]],
  ["adopted standards check: each rule breaks on an in-memory tree (EE-356, EE-357)", "node", ["packages/naive/src/terms/standards/check-adopted-test.ts"]],
  ["cited references: every standard and source the master design cited on 2026-12-17 has a record that names the views citing it (EE-150, EE-356)", "node", ["packages/naive/src/terms/standards/cited-references-test.ts"]],
  ["standards view shards: the views that cite a standard are one shard per view, and no record holds used_by.views (standards-view-shards)", "node", ["packages/naive/src/terms/standards/view-shards-test.ts"]],
  ["record types match the schemas (regenerate with node packages/naive/src/records/record-types.ts)", "node", ["packages/naive/src/records/record-types.ts", "--check"]],
  ["workflows as TypeScript modules: the builders, finding a module, and code bodies and tests settling steps by rule on an in-memory business", "node", ["packages/naive/src/engine/workflow-module-test.ts"]],
  ["assets code steps: the servicing rule on the coaching venture and on an in-memory business, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/assets/code-steps-test.ts"]],
  ["capabilities code steps: the active processes with checks, the retired and unreviewed ones, the functions the venture runs and the people it records, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/capabilities/code-steps-test.ts"]],
  ["customer service code steps: every code body and step test on an in-memory business, and CODE_STEPS names each rule once", "node", ["packages/naive/src/functions/customer-service/code-steps-test.ts"]],
  ["external-relationships code steps: the monthly update stopped while the founders are the only holders and each test on an in-memory business and the coaching example, and CODE_STEPS runs only functions the file exports with no step named twice", "node", ["packages/naive/src/functions/external-relationships/code-steps-test.ts"]],
  ["finance code steps: the tax-compliance monitor and every test on an in-memory business and the coaching example, and CODE_STEPS runs only what finance.ts exports or builds with no step named twice", "node", ["packages/naive/src/functions/finance/code-steps-test.ts"]],
  ["finance documents on a real Postgres: the budget and spend against budget show the owners, accounts, projects, quantities and campaigns that the records hold", "node", ["packages/naive/src/functions/finance/documents-test.ts"]],
  ["human-capital code steps: who works on the venture besides its founders and whether the team plan holds a lead role, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/human-capital/code-steps-test.ts"]],
  ["the record types human-capital's documents need, as proposed: they settle every content no record can hold, or name who will, and the check of a built type catches one that is not the same", "node", ["packages/naive/src/functions/human-capital/new-types-test.ts"]],
  ["human-capital record types its documents need: each is the same as agreed, field by field, is written by its activities and is named in the register", "node", ["packages/naive/src/functions/human-capital/new-types-acceptance-test.ts"]],
  ["human-capital's 22 record types on a real Postgres: each is written whole through the door, fills its own table, is replaced by its second version, and leaves no row when its schema refuses it", "node", ["packages/naive/src/functions/human-capital/new-types-on-postgres-test.ts"]],
  ["IT code steps: every step test on an in-memory business, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/it/code-steps-test.ts"]],
  ["marketing and sales code steps: the three bodies and five tests on a copy of the coaching example business, and CODE_STEPS runs only functions the file exports with no step named twice", "node", ["packages/naive/src/functions/marketing-and-sales/code-steps-test.ts"]],
  ["products code steps: the week's touchpoints and every test on an in-memory business and the coaching example, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/products/code-steps-test.ts"]],
  ["risk-and-compliance code steps: the obligations past their alert date, the register read against the risk process and each test, and CODE_STEPS runs only functions the file exports with no step named twice", "node", ["packages/naive/src/functions/risk-and-compliance/code-steps-test.ts"]],
  ["service delivery code steps: the five tests on a copy of the coaching example business, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/service-delivery/code-steps-test.ts"]],
  ["strategy code steps: the competitor review's bodies and tests, the bets, lines, idea graph, handoffs, people and what has been heard, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/strategy/code-steps-test.ts"]],
  ["supply chain code steps: each rule on the coaching venture and an in-memory business, and CODE_STEPS runs only functions its files export with no step named twice", "node", ["packages/naive/src/functions/supply-chain/code-steps-test.ts"]],
  ["parallel step groups: a workflow's steps as blocks, what each step waits for, what check-functions refuses, and a group whose steps run at once", "node", ["packages/naive/src/engine/workflow-group-test.ts"]],
  ["child runs: what a call must hold, the id a parent run and its step derive against the RunPlusNoKey bug path, what run proof makes of a calling step, and a real child that finishes, one that does not and one that cannot start", "node", ["packages/naive/src/engine/workflow-child-test.ts"]],
  ["rerunning a workflow from a step: which steps a rerun carries, every refusal the command gives, and a real rerun that carries the proven steps and runs the rest", "node", ["packages/naive/src/engine/workflow-rerun-test.ts"]],
  ["record types: the mapping, its refusals, the stale check and every record against its type", "node", ["packages/naive/src/records/record-types-test.ts"]],
  ["one clock: every module under packages/naive/src reads business time from platform/clock.ts, never the system clock directly (EE-281)", "node", ["packages/naive/src/checks/check-clock.ts"]],
  ["one clock: NAIVE_NOW pins now() for every reader, an unreadable one refuses, hosted runs ignore it, Effect's Clock agrees, and check-clock finds a direct read", "node", ["packages/naive/src/checks/check-clock-test.ts"]],
  ["route, not path: no skill, agent or harness adapter tells an agent to write a record file instead of naming its route", "node", ["packages/naive/src/checks/check-route-not-path.ts"]],
  ["route, not path: the check fails a write verb before a record file and passes a named route, a command, a mention and a file no route serves", "node", ["packages/naive/src/checks/check-route-not-path-test.ts"]],
  ["record paths: every schema and data-model path goes through packages/naive/src/records", "node", ["packages/naive/src/platform/check-record-paths.ts"]],
  ["record paths: the resolver resolves every schema, and the check breaks on copies that bypass it", "node", ["packages/naive/src/platform/check-record-paths-test.ts"]],
  ["direct writes: code outside the router writes a file only through the shared record writer, or is on a list that only shrinks", "node", ["packages/naive/src/platform/check-direct-writes.ts"]],
  ["direct writes: the check breaks on copies that write directly, add a write, or keep a stale entry", "node", ["packages/naive/src/platform/check-direct-writes-test.ts"]],
  ["Effect is the foundation: no source file runs more outside Effect than packages/daedalus/src/checks/effect-foundation.json allows, a baseline that only shrinks (EE-125)", "node", ["packages/daedalus/src/checks/check-effect-foundation.ts"]],
  ["Effect is the foundation: each rule breaks on a copy, a pattern in a string or at an entry point is not counted, and the baseline only shrinks", "node", ["packages/daedalus/src/checks/check-effect-foundation-test.ts"]],
  ["every line of a living doc that says a thing the code does not do yet is owned by a workstream in docs/debt/not-built/, a ledger that only shrinks", "node", ["packages/daedalus/src/checks/check-not-built.ts"]],
  ["the split ledgers stay one file per item: docs/debt/not-built.json and docs/decisions/decisions.json are not back, and docs/debt holds no new single-file ledger", "node", ["packages/daedalus/src/checks/check-ledger-shape.ts"]],
  ["the ledger shape check fails when a combined ledger or a new single-file ledger under docs/debt is put back", "node", ["packages/daedalus/src/checks/check-ledger-shape-test.ts"]],
  ["old designs and old code: each one in docs/master/removals.json is there, names the decision that replaced it, and is used by what it says", "node", ["packages/daedalus/src/checks/check-removals.ts"]],
  ["the removals check finds a use by import, path, script and name, and breaks on a used safe thing, a gone path, a lost user and a decision not in force", "node", ["packages/daedalus/src/checks/check-removals-test.ts"]],
  ["the ledger check finds each kind of line, excludes code and headings, and breaks on a missing, gone, misanchored or unowned entry", "node", ["packages/daedalus/src/checks/check-not-built-test.ts"]],
  ["canonical repository manifest (daedalus.manifest.json), allowed top-level folders, and package.json / plugin.json metadata stay aligned (EE-471)", "node", ["packages/daedalus/src/checks/check-config-manifest.ts"]],
  ["configuration manifest validator catches missing manifests, stray top-level folders, and package/plugin metadata drift (EE-471)", "node", ["packages/daedalus/src/checks/check-config-manifest-test.ts"]],
  ["packages/effect-base: the shared Effect primitives (errors, files, processes, tracing, run) pass with no Naive or Daedalus import (EE-539)", "node", ["packages/effect-base/src/effect-base-test.ts"]],
  ["the vocabulary: the kernel's words, whose word is whose, one hash in any order, and a word's life (EE-498, models/vocabulary-merge)", "node", ["packages/statechart/src/vocabulary-test.ts"]],
  ["Daedalus Build #1 driving ports: capability table, pure renderers, OnlyPersonWrites, WriteNeverOverTheWire, and in-memory Kit/GitRepoPort pass (EE-477, EE-478, EE-511)", "node", ["packages/daedalus/src/ports/ports-test.ts"]],
  ["Daedalus Build #1 WSV-5 smoke: real temporary git repo, detached worktree at earlier commit, daedalusVersion pin + legacy fallback, cleanup, and CLI subprocess pass (EE-477, EE-478)", "node", ["packages/daedalus/src/ports/wsv5-git-smoke-test.ts"]],
  ["Daedalus unified Rule Registry: schema, state table, corpus parity, validation, dispatch refusal, and ports wiring pass (EE-392, EE-429 to EE-436)", "node", ["packages/daedalus/src/rules/rules-test.ts"]],
  ["the docs baselines, one file for each subject: each shard keeps its shrink-only rule", "node", ["packages/daedalus/src/checks/baseline-shards-test.ts"]],
  ["the vendor-fact and recommendation models: every config has a canary case, the design ones hold and the bug ones break (EE-394 to EE-397)", "node", ["packages/daedalus/src/testing/aspects-corpus-test.ts"]],
  ["the inherit model: every config has a canary case, the design one holds and the bug ones break (EE-371)", "node", ["packages/daedalus/src/testing/inherit-corpus-test.ts"]],
  ["an element slot's events on the timeline: a judge's proposal is kept with its version, and nobody else can propose", "node", ["packages/naive/src/engine/kinds/element-slot-timeline-test.ts"]],
  ["a metric's state, worked out from its readings (B17)", "node", ["packages/naive/src/engine/kinds/metric-state-test.ts"]],
  ["computing a metric's reading (B17)", "node", ["packages/naive/src/engine/metric-reading-test.ts"]],
  ["is it done: each item that was finished still is, proved by its runs, and no new test or check is run by nothing (EE-409)", "node", ["packages/daedalus/src/done/cli.ts", "--check"]],
  ["is it done, attacked: each of the eleven items is accepted finished and refused faked, and a wrong, silent or crashed run proves nothing", "node", ["packages/daedalus/src/done/done-test.ts"]],
  ["is it done, against the real design check: each row that reads it accepts what it prints for a finished design and nothing else, and a platform design that leaves out a layer or joins one to nothing is refused (EE-556)", "node", ["packages/daedalus/src/done/rows-test.ts"]],
  ["is it done, what the report says: a check of a change is not called failing where there is no change, and a failure is quoted by the line that failed (EE-409)", "node", ["packages/daedalus/src/done/report-test.ts"]],
  ["what nothing runs: a test or a check no step, workflow, import or corpus case starts is named, and one only spoken of is no exception", "node", ["packages/daedalus/src/done/unrun-test.ts"]],
  ["Daedalus consumer readiness: deterministic memberHash, rung ladder, counts four-fact proof, unused shrink-only list, check-view-interfaces uses inversion, and CLI pass (EE-437 to EE-444)", "node", ["packages/daedalus/src/consumer-readiness/consumer-readiness-test.ts"]],
  ["Daedalus Build #5 method program: 6-stage Effect workflow, inquiry router, stage budgets/retries/timeouts, EE-448 stale-base invalidation, and versioned prompt registry pass (D14, EE-369, EE-393, EE-413, EE-445, EE-447, EE-448)", "node", ["packages/daedalus/src/method/method-test.ts"]],
  ["Daedalus Build #3 driving and query ports: architecture graph queries, OpenAPI 3.1.0 contract, MCP stdio server, local read-only HTTP server, and CLI wiring pass (EE-392, EE-423, EE-425, EE-428)", "node", ["packages/daedalus/src/ports/driving-ports-test.ts"]],
  ["generated inventory blocks in Markdown match daedalus.manifest.json and the filesystem with zero drift (EE-472)", "node", ["packages/daedalus/src/checks/check-generated-blocks.ts"]],
  ["generated inventory block checker catches drift and structural marker errors and --fix rewrites only marker spans (EE-472)", "node", ["packages/daedalus/src/checks/check-generated-blocks-test.ts"]],
  ["record writer: a valid record is written and logged with its bytes, an invalid one is refused, a version reads back as of its time, and another process never reads one half written", "node", ["packages/naive/src/store/record-write-test.ts"]],
  ["Markdown renders reach a reader that waits, whole: check-nouns --md and check-data-model --md flush stdout before they exit", "node", ["packages/naive/src/checks/md-render-flush-test.ts"]],
  ["a copy of a business folder beside it: a write lands in the folder it ran in, and a name two folders answer to writes nothing", "node", ["packages/naive/src/interfaces/tests/venture-copy-test.ts"]],
  ["Records: the folder reader passes the suite every reader passes, reads every record type at each of its places and layouts, and a broken, doubled or unreachable record fails by its name", "node", ["packages/naive/src/store/records-folder-test.ts"]],
  ["importing a record that is there and cannot be read stops by its name and raises no request, and stops no program that reads another type", "node", ["packages/naive/src/engine/program/import-records-test.ts"]],
  ["knowledge connectors: contract evals", "node", ["packages/naive/src/store/connectors/eval.ts"]],
  ["knowledge connectors in Effect: the Effect versions on an in-memory VentureFs (EE-125)", "node", ["packages/naive/src/store/connectors/effects-test.ts"]],
  ["Connectors as a service: the registry with no layer, a source map, a host replacing it", "node", ["packages/naive/src/store/connectors/service-test.ts"]],
  ["the lock beside an item: a dead writer's is taken over at once, a living one's is not", "node", ["packages/naive/src/store/connectors/item-lock-test.ts"]],
  ["knowledge connectors through the router: router, catalog, matrix and attribute evals", "node", ["packages/naive/src/interfaces/tests/connectors-router-test.ts"]],
  ["writes that wait for a person do not land in another source: an agent's decided decision, approved requisition, settled goal and write under the business's own gate rule are refused there with nothing written, and a person's write lands (EE-300, EE-306)", "node", ["packages/naive/src/interfaces/tests/other-source-hold-test.ts"]],
  ["an agent's write refused in another source names its own reason: the open decision that holds the record, that only a person commits a version, the judge's low score, or a permission, which is checked only at home; and a person's answer is never written over there (EE-054, EE-264, EE-257)", "node", ["packages/naive/src/interfaces/tests/other-source-reasons-test.ts"]],
  ["validation lint: claims, shelf life, agent grades, Discovery-grade decisions", "node", ["packages/naive/src/interfaces/tests/lint-validation-test.ts"]],
  ["validation: examples", "node", ["packages/naive/src/checks/check-validation.ts", "packages/naive/src/records/examples/workspace"]],
  ["problem trees: examples (parent, cause_of, one target, each profile's core problem, and no solution or offer before them)", "node", ["packages/naive/src/checks/check-problems.ts", "packages/naive/src/records/examples/workspace"]],
  ["problem trees: the software example, whose primary profile names its core problem", "node", ["packages/naive/src/checks/check-problems.ts", "packages/naive/src/records/examples/software"]],
  ["the problem tree and its ranking: the accepted record (a core problem, one cause, one narrower case), the counts from the interviews and the labels primary, secondary and tertiary (EE-219)", "node", ["packages/naive/src/engine/problems-test.ts"]],
  ["the document catalog: formats, rules, one ladder, kinds whose sections read real record types or are holes, and style fields the brand schemas define (EE-218, EE-230)", "node", ["packages/naive/src/checks/check-documents.ts"]],
  ["the audience catalog: one id enum, every catalog id in it and every enum value in the catalog, a function that is a department or null, and a source that is a reference id (EE-303)", "node", ["packages/naive/src/checks/check-audience.ts"]],
  ["check-audience breaks on copies: a schema error, an id the enum file lacks, an enum value the catalog lacks, a function that is not a department, and a source that is not a reference (EE-303)", "node", ["packages/naive/src/checks/check-audience-test.ts"]],
  ["check-documents breaks on copies, a venture's documents climb the ladder in order, and naive render writes the reading copy, shows holes and tells the harness the brand fields (EE-218, EE-230)", "node", ["packages/naive/src/checks/check-documents-test.ts"]],
  ["the document render: sections bound as text, a list, a table or entries, written sections and holes from documents/<kind>.json, read-back markers and renderSections (EE-282), and a copy for one audience withholding each value above its clearance (EE-303)", "node", ["packages/naive/src/engine/documents-test.ts"]],
  ["naive render --audience: a partner field shown to an investor, an internal one and a confidential record withheld with their footnotes, an unknown audience or one the kind is not for refused (EE-303)", "node", ["packages/naive/src/engine/render-document-test.ts"]],
  ["every bound section of a document shows its record's fields or waits on the list, and a folder wildcard reads each folder's record (EE-218, EE-282)", "node", ["--test", "packages/naive/src/interfaces/render-sections-test.ts"]],
  ["the one document to record resolver: what a section reads, the records of a business a from reads, the record types of the data model it reads, and the one rule against both rules it replaced (EE-218, EE-282)", "node", ["packages/naive/src/engine/document-sources-test.ts"]],
  ["artifact lint: protocol rules always error, design rules off|warn|error, every finding logged with kind, role and harness, and naive lint report (EE-231)", "node", ["packages/naive/src/checks/artifact-lint-test.ts"]],
  ["artifact kinds: a role's artifact is a data-model record type or a documents.json kind, and the two never cross (EE-230)", "node", ["packages/naive/src/engine/artifact-kind-test.ts"]],
  ["feature reports: place, status history from provenance, goals, RICE only from a person's inputs, bugs and support cases, feedback, telemetry and proof, with a hole for each fact no record holds; the portfolio, the CLI, the route and check-ventures on a copy of the relay example (EE-228)", "node", ["packages/naive/src/engine/feature-report-test.ts"]],
  ["check-problems breaks on copies: ids, parent, cause_of, two targets, a core problem outside its profile, an interview coding an unknown problem, and the fail-closed rule", "node", ["packages/naive/src/checks/check-problems-test.ts"]],
  ["strategy brief: examples", "node", ["packages/naive/src/engine/strategy-brief.ts", "packages/naive/src/records/examples/workspace"]],
  ["decision affects grammar: malformed entries rejected, well-formed accepted", "node", ["packages/naive/src/engine/decision-affects-test.ts"]],
  ["record generators (EE-099): glossary, reference, bug, trace span, detector and detector trial describe and draft records that pass their schemas", "node", ["packages/naive/src/engine/generators/generators-test.ts"]],
  ["the rules across records: rudof finds what Apache Jena and the same rules in plain code find in 300 businesses drawn by chance, and a file of rules that could never find anything is refused (EE-550)", "node", ["packages/naive/src/engine/rules/rules-test.ts"]],
  ["the rules across records in interview.ttl are ones Naive runs, read by the command a rule writer uses", "node", ["packages/naive/src/engine/rules/check-rules.ts", "packages/naive/src/engine/rules/interview.ttl"]],
  ["the order of work: a BPMN chart runs in the order it draws, 60 charts drawn by chance do what they were put together from, bpmn-engine agrees, and a chart Naive cannot run is refused by the id of each part (EE-550)", "node", ["packages/naive/src/engine/order/order-test.ts"]],
  ["signal render: every worked case, the competitors package's included, renders to its expected records; receive, withdraw, the fold, the fixpoint, edge listeners and the diff", "node", ["packages/naive/src/engine/signals/render-test.ts"]],
  ["autoresearch record types: recipe, eval plan, experiment log, receptions and settles; the examples validate and agree, the schemas refuse each forbidden shape, and the generators draft records that pass", "node", ["packages/naive/src/engine/generators/recipes-test.ts"]],
  ["signal library record types: the examples validate, a signal's id is the address of its content, the schemas refuse each forbidden shape, and the generators draft records that pass", "node", ["packages/naive/src/engine/generators/signals-test.ts"]],
  ["decisions: examples", "node", ["packages/naive/src/engine/decisions.ts", "packages/naive/src/records/examples/workspace"]],
  ["decision harness demo (an agent over MCP, paused until the founder decides)", "node", ["packages/naive/src/interfaces/demo/decision-harness.ts", "--auto"]],
  ["site presence (weights, prominence, score)", "node", ["packages/naive/src/functions/marketing-and-sales/marketing/site/test.ts"]],
  ["venture packages (fit by phase, question matrix, completeness)", "node", ["packages/naive/src/engine/packages-test.ts"]],
  ["decision analytics (by function and type, wording, outcomes)", "node", ["packages/naive/src/engine/decision-analytics-test.ts"]],
  ["decision docket across functions (value, attention, dominance, replay)", "node", ["packages/naive/src/engine/docket-test.ts"]],
  ["decision docket against the scenario evidence set (reports agreement; does not gate on it)", "node", ["packages/naive/src/engine/docket-eval.ts"]],
  ["workspace: settings, cross-venture reads, naive capture and the inbox", "node", ["packages/naive/src/engine/workspace-test.ts"]],
  ["workspace decisions flow down (EE-264): written at the workspace scope, inherited, a loosening refused", "node", ["packages/naive/src/interfaces/tests/workspace-rules-test.ts"]],
  ["validation study: interviews, feedback, bugs, telemetry and feedback routing", "node", ["packages/naive/src/interfaces/tests/validation-study-test.ts"]],
  ["router, CLI, MCP server and API", "node", ["packages/naive/src/interfaces/test.ts"]],
  ["write scope: router, engine and interfaces tests write only inside the venture, the temp dir and named exceptions", "node", ["packages/naive/src/platform/check-write-scope.ts"]],
  ["write scope: a write outside the venture in a broken copy fails the check", "node", ["packages/naive/src/platform/check-write-scope-test.ts"]],
  ["shard balance: the long steps land on different shards, and the slowest shard's planned minutes are under round-robin", "node", ["packages/daedalus/scripts/shard-balance-test.ts"]],
  ["shard plan: a canary gets a machine to itself, the plan counts four workers a runner, and no step is lost or run twice (EE-371)", "node", ["packages/daedalus/scripts/shard-wide-test.ts"]],
  ["a step that dies or hangs says so: the signal or exit code first, stopped at its limit, and every job of the test workflow has one (EE-359, EE-515)", "node", ["packages/daedalus/scripts/step-ended-test.ts"]],
  ["speed tests: a step whose test holds real time to a limit runs alone", "node", ["packages/daedalus/scripts/speed-tests-alone-test.ts"]],
  ["step reads: a read file and a listed folder select a step, a new folder below a listed one selects it, and a traced run of the view sections test selects it for a new Daedalus view (EE-504)", "node", ["packages/daedalus/src/testing/step-reads-test.ts"]]
];

// The branch's own canary, beside the release's, when the change touches the kit, so a kit change is tested before it
// is released (EE-371). It is the branch judging itself, so it never replaces the release's run.
if (branchCanaryRuns(daedalus.canary, process.env["DAEDALUS_BRANCH_CANARY"] === "true")) {
  steps.push(["the branch's own canary: the kit under test runs its own corpus on this checkout, because this change touches packages/daedalus (EE-371)", "node", ["packages/daedalus/src/testing/cli.ts", "canary", "--root", root]]);
}

// Generated files: the committed copy must equal a fresh render.
const rendered = (path: string, marker: string) => (md: string) => {
  const doc = readFileSync(join(root, path), "utf8");
  return doc.slice(doc.indexOf(marker)).trim() === md.trim();
};

export const cheap: Step[] = [
  // ESLint is not skipped when missing: that hid real lint errors while the suite said "all passing" (02d5581).
  ["eslint (npm run lint)", "npm", ["run", "lint", "--silent"]],
  ["types (tsc checkJs, every file)", "node", ["packages/naive/src/checks/check-types.ts"]],
  // The packed install tests run npm pack, whose prepare builds dist/; building it here first lets them find it current.
  ["the compiled package: dist/ builds (npm run build, EE-159)", "node", ["packages/daedalus/scripts/build.ts"]],
  ["packages/naive/src/terms/ontology.md matches packages/naive/src/terms/ontology.json (regenerate with node packages/naive/src/checks/check-nouns.ts --md)", "node", ["packages/naive/src/checks/check-nouns.ts", "--md"], rendered("packages/naive/src/terms/ontology.md", "\n### System")],
  ["docs/reference/ROUTES.md renders from the kits and is not committed (print it with node packages/naive/src/router/router.ts --md)", "node", ["packages/naive/src/router/router.ts", "--md"]],
  ["decision id allocator: an id on main or in an earlier open pull request is refused, and the next free id is above both (gaps-first item 4)", "node", ["packages/daedalus/scripts/decisions-ids-test.ts"]],
  ["unsettled decisions: only standing decisions on main, the proposed and superseded ones a shrink-only list (EE-409)", "node", ["packages/daedalus/scripts/decisions-unsettled-test.ts"]],
  ["unsettled decisions: no decision on main is proposed or superseded unless listed in decisions-unsettled.json", "node", ["packages/daedalus/scripts/decisions-unsettled.ts"]],
  ["the decision files in docs/decisions/ compose the log, and docs/decisions/decisions.json is not committed (node packages/daedalus/scripts/decisions.ts --check)", "node", ["packages/daedalus/scripts/decisions.ts", "--check"]],
  ["packages/naive/lean/Naive/Generated/ElementCases.lean matches packages/naive/src/engine/element-state.ts (regenerate with node packages/naive/src/engine/element-cases.ts; lake build checks the Lean model against it, EE-190)", "node", ["packages/naive/src/engine/element-cases.ts", "--check"]],
  ["every record type names back each type it changes together with, and the types that state no storage need are the listed ones (EE-486)", "node", ["packages/naive/src/records/check-storage-needs.ts"]],
  ["packages/naive/src/records/types/<id>.record.ts match the data model, one module per record type (regenerate with node packages/naive/importers/record-type-modules.ts, EE-483)", "node", ["packages/naive/importers/record-type-modules.ts", "--check"]],
  ["packages/naive/src/engine/kinds/blocks.ts and packages/naive/src/checks/graph-coverage.json match the transitions blocks of the record schemas (regenerate with node packages/naive/importers/record-kinds.ts, EE-300, EE-305)", "node", ["packages/naive/importers/record-kinds.ts", "--check"]],
  ["packages/naive/lean/Naive/Generated/GraphTables.lean, GraphCases.lean and StatechartCases.lean match the node kinds in packages/naive/src/platform/graph/ and packages/naive/src/engine/kinds/ and the charts in statechart-cases.ts (regenerate with node packages/daedalus/scripts/graph-lean.ts; lake build checks the Lean models against them, EE-300, EE-499)", "node", ["packages/daedalus/scripts/graph-lean.ts", "--check"]],
  ["graph-lean: two runs write the same bytes, and a committed file that differs from a fresh run is told apart", "node", ["packages/daedalus/scripts/graph-lean-test.ts"]],
  ["docs/reference/RULE_MAP.md renders every rule Naive states, coloured by how it is checked, and is not committed (print it with naive authority --map --md)", "node", ["packages/naive/src/checks/rule-map.ts", "--check"]],
  ["docs/reference/AUTHORITY.md renders from the shipped kinds and is not committed (print it with node packages/naive/src/engine/authority.ts --md; naive authority prints the same rows, EE-300)", "node", ["packages/naive/src/engine/authority.ts", "--check"]],
  ["packages/naive/lean/Naive/Generated/SubphaseCases.lean matches packages/naive/src/engine/position.ts and the phase modules (regenerate with node packages/naive/src/engine/subphase-cases.ts; lake build checks the Lean model against it)", "node", ["packages/naive/src/engine/subphase-cases.ts", "--check"]],
  ["packages/naive/lean/Naive/Generated/Ontology.lean matches packages/naive/src/terms/ontology.json (regenerate with node packages/naive/src/terms/gen-concepts.ts)", "node", ["packages/naive/src/terms/gen-concepts.ts", "--check"]],
  ["AGENTS.md holds one sentence per line, so two changes to different sentences of one bullet do not conflict (reflow with node packages/daedalus/scripts/md-reflow.ts AGENTS.md)", "node", ["packages/daedalus/scripts/md-reflow.ts", "--check", "AGENTS.md"]],
  ["the importers and generators are in the product zone: none is left in scripts/, every one is in packages/naive/importers/, and the module names its views and its zone (EE-354, EE-361)", "node", ["packages/naive/importers/placed-test.ts"]],
  ["the build kit's command-line tools are in the build kit: none is left where it was, every one is in packages/daedalus/scripts/, the inventory page's generator is gone, none of them imports scripts/ or the root, and a sub-folder that is a module of its own carries its manifest (EE-359, EE-361)", "node", ["packages/daedalus/scripts/placed-test.ts"]],
  ["the repo-facing checks are in the build kit: every check that judges this repository is in packages/daedalus/src/checks/ with its baseline, none is left in packages/naive/src/checks/, and a check the product runs stays in the product (EE-353, EE-359, EE-361)", "node", ["packages/daedalus/src/checks/placed-test.ts"]],
  ["the CI path classifier and the ship tooling are in the build kit: the classifier and its two tests are in packages/daedalus/scripts/, the ship tooling is there as its own module with a manifest, and the dead docs/design check is gone (EE-359, EE-361)", "node", ["packages/daedalus/scripts/gates-placed-test.ts"]],
  ["the repository's rule checks are in the build kit: the layer, stack, dependency, registry and stack-register checks sit in packages/daedalus/scripts/ with the lists they read, none is left in scripts/, no file there names a moved file at its old path, and the registry manifest points at the moved layer check (EE-359, EE-361)", "node", ["packages/daedalus/scripts/rules-placed-test.ts"]],
  ["the kit's remaining tools are in the build kit: the quick check, the shard balance test, the ledger splitter, the Effect codemods and the Lean graph generator sit in packages/daedalus/scripts/, the root keeps only the quick check's one-line entry, the shard seconds have left that folder so nothing at the root imports it, and the codemods carry their manifest (EE-359, EE-361)", "node", ["packages/daedalus/scripts/tools-2-placed-test.ts"]],
  ["the build gates are in the build kit: the preflight, the claim command, the decision ledger generator and the roadmap's derived state sit in packages/daedalus/scripts/ with their tests, none is left in scripts/, none imports scripts/ or the root, and the product imports none of them (EE-353, EE-359, EE-361)", "node", ["packages/daedalus/scripts/build-gates-placed-test.ts"]],
  ["every model sits beside the view it checks: each model folder is in its view's folder or in docs/master/daedalus/models/, docs/master/models/ is gone, no reader holds that root path, the models a reader walking the tree finds are the ones this build places, and the kit's corpus runs each model where it now sits (EE-361)", "node", ["packages/daedalus/src/checks/models-placed-test.ts"]],
  ["the reference pages are generated on demand: none is committed, docs/reference/ is ignored, nothing but the plan's history names one, and each generator renders its page (EE-361)", "node", ["packages/daedalus/scripts/reference-placed-test.ts"]],
  ["the placement proof is in Naive's Lean library: T8's file is imported by the library's root, states every theorem the theorems view cites and admits none", "node", ["packages/daedalus/src/checks/placement-lean-test.ts"]],
  ["record placement: every record type's declared owner against the lowest common ancestor of its declared writers, raised to the process group; a contradicted owner fails, and the no-writer and unproved lists only shrink (check-record-placement.ts, T8)", "node", ["packages/naive/src/checks/check-record-placement.ts"]],
  ["check-record-placement: each rule fails on a broken copy (a contradicted owner, an unlisted type with no writer, an unlisted declaration above its writers, a stale list entry), owners only move up as writers are added, and the Lean cases hold the TypeScript's answers", "node", ["packages/naive/src/checks/check-record-placement-test.ts"]],
  ["record placement: a type's first writer moves its entry from no writer known to some writers known, a second function's proves it, and no type is ever added to the lists", "node", ["packages/naive/src/checks/record-placement-moves-test.ts"]],
  ["the record placement check passes over a type only the projector writes, and the same type with any other writer still needs one", "node", ["packages/naive/src/checks/record-placement-projection-test.ts"]],
  ["packages/naive/lean/Naive/Generated/RecordPlacementCases.lean matches packages/naive/src/records/record-placement.ts and the declared writers (regenerate with node packages/naive/src/checks/record-placement-cases.ts; lake build checks the proof's definitions against it)", "node", ["packages/naive/src/checks/record-placement-cases.ts", "--check"]],
];

// The first two write the same repo files (company/site/generated/venture-facts.json, company/site/artifact). The third touched .naive in the venture.
export const exclusive = new Set([
  "publishing gate: field visibility, leak canaries, internal terms",
  "leak canaries: every internal record seeded, facts and both artifacts built through the publish build, only known leaks",
  // It writes a probe schema into packages/naive/src/records for quick-check to find, which "data model and kits"
  // reads as a schema no record type names when the two run at once.
  "record schema catalog check (B1 R5): frozen acceptance tests of b1-wire-schema-check, checkSchemaCatalog over the real record schemas against main's copies in test.ts and quick-check with a shrink-only baseline",
  // Its harness gives a whole run 40 seconds. Beside another heavy step on a runner that is not enough, and alone it takes 11.
  "A question in a harness (EE-554): it opens as a link in the harness's own window, from a folder and from Postgres, and nothing the harness says counts as the person's answer",
  // These four hold real time to a limit, and a neighbour on the runner uses it up (speed-tests-alone-test.ts).
  "program sources: the reader takes public http(s) pages only, refuses every local, private, link-local and metadata address by name or literal, and refuses a local URL before any request",
  "the graph of an executable model: edges from each node's own state, harm to its roots in any graph, and ten thousand nodes read in time (EE-188, EE-501)",
  "the rules across records: rudof finds what Apache Jena and the same rules in plain code find in 300 businesses drawn by chance, and a file of rules that could never find anything is refused (EE-550)",
  "the sources check and a site that is asked too often: it waits as long as the site says, up to a limit, asks one site for one address at a time, asks a silent site again over several minutes, and fails a source it could not open"
]);

for (const name of exclusive) if (!steps.some(([n]) => n === name)) throw new Error(`no step named: ${name}`);

// Seconds each step took on a runner are in packages/daedalus/src/testing/shard-seconds.ts. The root does not import
// scripts, because scripts already import this file. A shard runs its steps four at a time, one on each core of a runner,
// so its time is the longest of its four workers, not the sum.
export const WORKERS_PER_SHARD = 4;

/** Steps that fill a whole runner: each starts four checks at once itself. Beside other steps it slows them and itself (EE-371). */
export const wide: ReadonlySet<string> = new Set([
  "the build kit's canary: every case of packages/daedalus/corpus reaches its verdict on this checkout, known-good past pull requests pass, known-bad ones and the models' bug configs fail with the finding they name (EE-359)",
  "the branch's own canary: the kit under test runs its own corpus on this checkout, because this change touches packages/daedalus (EE-371)"
]);

/** Seconds a step took on the measured runs. */
export const stepSeconds = (step: Step): number => SHARD_SECONDS.steps[step[0]] ?? SHARD_SECONDS.defaultSeconds;

/**
 * Shard index for each step, longest first onto the shard that would then finish soonest, and among equals the one with
 * the least work. A wide step takes every worker of its shard. `preload[s]` is seconds shard s has already spent.
 */
export function planShards(list: readonly Step[], shards: number, preload: readonly number[] = []): { assigned: number[]; makespan: number[] } {
  const loads = Array.from({ length: shards }, (_, s) => Array.from({ length: WORKERS_PER_SHARD }, () => preload[s] ?? 0));
  const assigned = new Array<number>(list.length);
  const sum = (load: readonly number[]) => load.reduce((a, b) => a + b, 0);
  const after = (load: readonly number[], step: Step): number[] => {
    const seconds = stepSeconds(step);
    if (wide.has(step[0])) return load.map(() => Math.max(...load) + seconds);
    const worker = load.indexOf(Math.min(...load));
    return load.map((l, w) => (w === worker ? l + seconds : l));
  };
  const weight = (step: Step) => stepSeconds(step) * (wide.has(step[0]) ? WORKERS_PER_SHARD : 1);
  const order = list.map((_, i) => i).sort((a, b) => weight(list[b]) - weight(list[a]) || a - b);
  for (const i of order) {
    let best = 0;
    let bestLoad = after(loads[0], list[i]);
    for (let s = 1; s < shards; s++) {
      const load = after(loads[s], list[i]);
      const sooner = Math.max(...load) - Math.max(...bestLoad);
      if (sooner < 0 || (sooner === 0 && sum(load) < sum(bestLoad))) { best = s; bestLoad = load; }
    }
    loads[best] = bestLoad;
    assigned[i] = best;
  }
  return { assigned, makespan: loads.map((load) => Math.max(...load)) };
}

/** What one shard runs, in turn: everything that shares the machine first, then each wide step with nothing beside it. */
export function rounds(list: readonly Step[], workers: number): { readonly steps: Step[]; readonly workers: number }[] {
  const alone = list.filter(([name]) => wide.has(name));
  return [{ steps: list.filter(([name]) => !wide.has(name)), workers }, { steps: alone, workers: 1 }].filter((round) => round.steps.length > 0);
}

/** How many shards these steps fill, one to eight, at about five minutes of steps a shard. */
export function shardsFor(list: readonly Step[]): number {
  const seconds = list.reduce((sum, step) => sum + stepSeconds(step) * (wide.has(step[0]) ? WORKERS_PER_SHARD : 1), 0);
  return Math.min(8, Math.max(1, Math.ceil(seconds / (WORKERS_PER_SHARD * 300))));
}

// packages/daedalus/scripts/quick-check.ts imports the lists above and runs only the steps a change touches; the whole suite runs when this file is run.
// `trace` names a read trace file: the step then runs with packages/daedalus/src/testing/read-trace.ts preloaded, which
// appends what each of its Node processes read, under the step's name (step reads, packages/daedalus/src/testing/step-reads.ts).
const readTrace = join(root, "packages/daedalus/src/testing/read-trace.ts");
const traced = (name: string, trace: string) => ({
  NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --import ${readTrace}`.trim(),
  DAEDALUS_TRACE_FILE: trace, DAEDALUS_TRACE_STEP: name, DAEDALUS_TRACE_ROOT: root,
});
// A step that runs longer than this has hung. It is stopped and fails, inside the shard's own limit (.github/workflows/test.yml),
// so the log names the step (EE-515).
export const STEP_LIMIT_MINUTES = 30;
export const run = ([name, cmd, args, matches]: Step, cwd = root, trace?: string, limitMs = STEP_LIMIT_MINUTES * 60_000) => new Promise<Result>((resolve) => {
  const started = Date.now();
  const child = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", ...(trace ? traced(name, trace) : {}) } });
  let stdout = "", stderr = "";
  child.stdout.setEncoding("utf8").on("data", (d) => { stdout += d; });
  child.stderr.setEncoding("utf8").on("data", (d) => { stderr += d; });
  const finish = (ok: boolean, output: string, ended: string) => {
    clearTimeout(limit);
    resolve({ ok, output, ms: Date.now() - started, ...(ok ? {} : { ended }) });
  };
  // It doesn't wait for the output to close: a program the step started may hold it open.
  const limit = setTimeout(() => {
    child.kill("SIGKILL");
    child.stdout.destroy();
    child.stderr.destroy();
    finish(false, stdout + stderr, `it was stopped at its limit of ${(limitMs / 60_000).toFixed(1)} minutes`);
  }, limitMs);
  child.on("error", (e) => finish(false, e.message, "it could not start"));
  child.on("close", (code, signal) => {
    const how = signal === null ? `it ended with exit code ${code}` : `${signal} ended it`;
    finish(matches ? matches(stdout) : code === 0, stdout + stderr, stdout + stderr === "" ? `${how} and printed nothing` : how);
  });
});

/** Why a step failed: how it ended (EE-359), then the lines that say what failed, because a passing line may hold the word "not" and fill the eight. */
export const whyLines = ({ output, ended }: Result): string[] => {
  const lines = output.trim().split("\n"), failed = lines.filter((l) => /^\s*(FAIL|✗|not ok)/.test(l));
  const said = [...failed, ...lines.filter((l) => !failed.includes(l) && !/^\s*(pass|ok) /.test(l) && /FAIL|✗|error|Error|not /.test(l))].slice(0, 8);
  return ended === undefined ? said : [ended, ...said];
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const workers = Math.max(1, Math.floor(Number(process.env.TEST_WORKERS) || availableParallelism()));
  let failed = 0;

  const report = ([name]: Step, result: Result) => {
    const { ok, ms } = result;
    if (!ok) failed++;
    console.log(`${ok ? "pass" : "FAIL"}  ${name}  ${(ms / 1000).toFixed(1)}s`);
    if (!ok) console.log(whyLines(result).map((l) => `      ${l}`).join("\n"));
  };

  const runAll = async (list: Step[], size: number) => {
    const results: Result[] = [];
    let next = 0, reported = 0;
    await Promise.all(Array.from({ length: size }, async () => {
      while (next < list.length) {
        const i = next++;
        results[i] = await run(list[i], root, trace);
        for (; results[reported]; reported++) report(list[reported], results[reported]);
      }
    }));
  };

  // --shard <i>/<n> runs one nth of the suite, so CI can run the shards side by side (.github/workflows/test.yml). Shard 1 runs
  // the cheap checks; every shard builds dist/ first, which the packed install tests need; the exclusive steps run in the last shard.
  // Steps are packed by the seconds they took on a runner (planShards), onto four workers a shard, and a canary runs with nothing beside it.
  // --trace-reads <file> runs every step with the read trace (packages/daedalus/src/testing/read-trace.ts), so CI on main
  // can publish what each step reads and the quick check can select by it (step reads, EE-504). --only <text> runs only the
  // steps whose names hold the text.
  const traceArg = process.argv.indexOf("--trace-reads");
  const trace = traceArg >= 0 ? resolve(process.argv[traceArg + 1] ?? "") : undefined;
  if (trace !== undefined) writeFileSync(trace, "");
  const onlyArg = process.argv.indexOf("--only");
  const only = onlyArg >= 0 ? process.argv[onlyArg + 1] ?? "" : undefined;
  if (only !== undefined) {
    const chosen = [...cheap, ...steps].filter(([name]) => name.includes(only));
    console.log(`${chosen.length} step${chosen.length === 1 ? "" : "s"} named with "${only}"`);
    await runAll(chosen, workers);
    console.log(failed ? `\n${failed} failing` : "\nall passing");
    process.exit(failed ? 1 : 0);
  }
  // --plan <file> keeps only the steps the plan names, which packages/daedalus/scripts/quick-check.ts --plan wrote for a pull request
  // (EE-515). dist/ is built when any step is left, because the packed install tests need it and none of them names it.
  const planArg = process.argv.indexOf("--plan");
  const planned: Set<string> | null = planArg >= 0 ? new Set((JSON.parse(readFileSync(process.argv[planArg + 1] ?? "", "utf8")) as { steps: string[] }).steps) : null;
  const inPlan = ([name]: Step) => planned === null || planned.has(name);
  const shardArg = process.argv.indexOf("--shard");
  const [shard, shards] = shardArg >= 0 ? (process.argv[shardArg + 1] ?? "").split("/").map(Number) : [1, 1];
  if (!(Number.isInteger(shard) && Number.isInteger(shards) && shard >= 1 && shard <= shards)) {
    console.error("--shard takes <i>/<n>, for example --shard 2/8");
    process.exit(2);
  }
  const build = cheap.filter(([name]) => name.startsWith("the compiled package"));
  const open = steps.filter((step) => !exclusive.has(step[0]) && inPlan(step));
  // Shard 1 also runs the cheap checks before these steps. The other shards only build.
  // The last shard also runs the steps that run alone.
  const lastSeconds = steps.filter((step) => exclusive.has(step[0]) && inPlan(step)).reduce((sum, step) => sum + stepSeconds(step), 0);
  const preload = Array.from({ length: shards }, (_, s) => (s === 0 ? SHARD_SECONDS.cheapSeconds : 0) + (s === shards - 1 ? lastSeconds : 0));
  const { assigned } = planShards(open, shards, preload);
  const mine = open.filter((_, i) => assigned[i] === shard - 1);
  console.log(`${workers} workers${shards > 1 ? `, shard ${shard} of ${shards}, ${mine.length} steps` : ""}`);
  for (const r of [daedalus.placement, daedalus.deletions, daedalus.canary]) {
    console.log(`daedalus ${r.check}: from the ${r.from}${r.why === "" ? ` kit at ${kit}` : ` (${r.why})`}`);
  }
  const first = shard === 1 ? cheap.filter((step) => inPlan(step) || build.includes(step)) : build;
  const last = shard === shards ? steps.filter((step) => exclusive.has(step[0]) && inPlan(step)) : [];
  if (process.argv.includes("--list")) {
    for (const [name] of [...first, ...mine, ...last]) console.log(`  ${name}`);
    process.exit(0);
  }
  await runAll(first, workers);
  if (failed && process.env.CI) {
    console.log(`\n${failed} failing (cheap checks; the remaining steps did not run)`);
    process.exit(1);
  }
  for (const round of rounds(mine, workers)) await runAll(round.steps, round.workers);
  await runAll(last, 1);
  console.log(failed ? `\n${failed} failing` : "\nall passing");
  process.exit(failed ? 1 : 0);
}
