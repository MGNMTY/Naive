// The live state of every requirement: not built, built, waiting, stale, failing, passing against a stand-in only, or
// passing. It is worked out on every read from the code, the requirement's own proof and the recorded runs of that proof
// (packages/daedalus/scripts/runs.ts), and it is never stored. A state somebody writes into a contract or a design is refused, because neither has a place
// for one. The rule is the `requirement` kind's (packages/daedalus/src/kinds.ts).
//
//   node packages/daedalus/scripts/roadmap-state.ts --requirements [--run] [--only <text>] [--all-passing] [--json]
//
// `--run` runs each proof that has no recorded run on today's code, records it, then reads the states. `--only` keeps the
// requirements whose id holds the text. The command exits 1 when a requirement is failing, and with `--all-passing` when any
// is not passing, naming each. The two together run nothing while some requirement cannot pass whatever a run says, and
// say so: the answer is no either way.
//
// Where requirements come from today: the rules of every kind contract, `docs/master/<view>/kinds/<kind>.json`
// (`invariants`). A rule's proof is each test file its contract lists (`fixtures`) that names the rule by its model name.
// The code a rule names is its kind's own file, and the files and functions its text names. And the requirements of every
// design written as code, `packages/**/*.design.ts` (packages/daedalus/scripts/design-requirements.ts).
//
// What it does not prove: that a test really tests the rule it names, or that a rule is the right one. A test file is run
// whole, so one broken test in it shows every rule the file names as failing.

import { basename, join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import type { Effective, Instant, NodeId } from "../../statechart/src/machine.ts";
import { KindContract } from "../src/checks/kind-contract.ts";
import { REQUIREMENT_STATES, requirement, type RequirementFacts, type RequirementState } from "../src/kinds.ts";
import { standInsReached } from "../src/standard/stand-ins.ts";
import { readDesigned } from "./design-requirements.ts";
import { changedBetween, git, isCurrent, readRuns, recordRuns, treeNow, type Run } from "./runs.ts";

/**
 * What proves a requirement: commands that run here, a service nobody runs yet, or nothing and why. `standsInFor` names
 * the outside service the commands met only a stand-in of. Such a run never says passing. `reaches` names the real
 * service they call: a run says passing only when that service gave something back and no file it loaded plays a service.
 */
export type Proof =
  | { readonly run: readonly (readonly string[])[]; readonly standsInFor?: string }
  | { readonly run: readonly (readonly string[])[]; readonly reaches: string; readonly receipt: string }
  | { readonly waitsFor: string }
  | { readonly missing: string };

/** One requirement, as its owner states it and before anything is worked out. */
export interface Claimed {
  /** `<view>/<kind>/<rule>`: one name for one requirement. */
  readonly id: string;
  /** The view that owns it, by id. */
  readonly view: string;
  /** The file that states it. */
  readonly from: string;
  readonly says: string;
  /** The files the requirement lives in. A change to one makes an older run stale. */
  readonly files: readonly string[];
  /** Code it names that the tree does not hold, in words. Empty when all of it is there. */
  readonly absent: readonly string[];
  readonly proof: Proof;
}

/** One requirement with its state, and the run that decided it. */
export interface Requirement extends Claimed {
  readonly state: RequirementState;
  readonly why: string;
  readonly run: Pick<Run, "command" | "commit" | "tree" | "at" | "ms" | "ended" | "gave"> | null;
}

/** The repository as the rules read it. */
export interface Tree {
  readonly files: ReadonlySet<string>;
  /** Every word the code under packages/ holds, tests left out, among the ones asked for. */
  readonly words: ReadonlySet<string>;
}

const PATH = /[\w./-]+\.(?:ts|py|json|sql)\b/g;
const NAME = /\b[a-z][a-z0-9]*[A-Z]\w*\b/g;

/** The function names a rule's text holds: camel case words that are not part of a path. Pure. */
export const namesIn = (says: string): string[] => [...new Set(says.replace(PATH, " ").match(NAME) ?? [])];

/** The paths a rule's text names from the repository's root. Pure. */
const pathsIn = (says: string): string[] => [...new Set(says.match(PATH) ?? [])].filter((p) => p.startsWith("packages/"));

/** The files a kind lives in: its record's schema, or its own module in a `kinds/` folder. Pure. */
const homesOf = (contract: KindContract, tree: Tree): string[] => {
  const schema = "from_schema" in contract.machine ? `${contract.machine.from_schema}.schema.json` : undefined;
  return [...tree.files].filter((f) => f.startsWith("packages/") && (basename(f) === schema || f.endsWith(`/kinds/${contract.kind}.ts`)));
};

const isTest = (path: string): boolean => path.endsWith("-test.ts");

/** The rules of one kind contract, as requirements. `tests` holds the text of each test file the contract lists. Pure. */
export function rulesOf(file: string, contract: KindContract, tests: ReadonlyMap<string, string>, tree: Tree): Claimed[] {
  const view = viewOf(file);
  const homes = homesOf(contract, tree);
  return contract.invariants.map((rule): Claimed => {
    const naming = [...new Set(contract.fixtures.map((f) => f.path))].filter((p) => new RegExp(`\\b${rule.tla}\\b`).test(tests.get(p) ?? ""));
    const paths = pathsIn(rule.predicate);
    const absent = [
      ...(homes.length === 0 ? [`the kind ${contract.kind}`] : []),
      ...paths.filter((p) => !tree.files.has(p)),
      ...namesIn(rule.predicate).filter((n) => !tree.words.has(n)),
      // The contract's own words. A test that names the rule and runs says more than they do.
      ...(rule.predicate.startsWith("not built") && naming.length === 0 ? ["any code for it, as its own text says"] : []),
    ];
    return {
      id: `${view}/${contract.kind}/${rule.tla}`, view, from: file, says: rule.name, absent,
      files: [...new Set([...homes, ...paths])].sort(),
      proof: naming.length > 0 ? { run: naming.map((p) => ["node", p]), ...(rule.stands_in_for === undefined ? {} : { standsInFor: rule.stands_in_for }) } : { missing: `no test its contract lists names ${rule.tla}` },
    };
  });
}

/** The id of the view a file under docs/master belongs to: `D11` of `D11-build-readiness`, or the partition's path. Pure. */
export function viewOf(file: string): string {
  const folder = file.slice("docs/master/".length).split("/kinds/")[0]!;
  return folder.match(/^[A-D]\d+(?:-\d+)?(?=-)/)?.[0].replace("-", ".") ?? folder;
}

/** The time the rule is given. It reads none, because a run is judged by the code it ran on and never by its age. */
const NO_TIME = "1970-01-01T00:00:00.000Z" as Instant;

const named = (command: readonly string[]): string => command.join(" ");

/** One requirement's state from the runs of its proof, newest last. `current` says whether a run speaks for today's code, and `plays` holds the files that play a service. Pure. */
export function stateOf(c: Claimed, runs: readonly Run[], current: (run: Run, files: readonly string[]) => boolean, plays: ReadonlySet<string> = new Set()): Requirement {
  const proofs = "run" in c.proof ? c.proof.run.map((command) => {
    const own = runs.filter((r) => named(r.command) === named(command));
    return { command, last: own.at(-1), now: own.findLast((r) => current(r, c.files)) };
  }) : [];
  const failing = proofs.find((p) => p.now?.ended === "failed");
  const service = "reaches" in c.proof ? c.proof.reaches : undefined;
  const played = service === undefined ? [] : [...new Set(proofs.flatMap((p) => p.now?.files.filter((f) => plays.has(f)) ?? []))];
  const silent = (run: Run | undefined) => service !== undefined && run?.ended === "passed" && !run.gave?.some((g) => g.service === service);
  const empty = proofs.find((p) => p.now?.ended === "empty" || (played.length === 0 && silent(p.now)));
  const older = proofs.find((p) => p.now === undefined && p.last !== undefined);
  const never = proofs.find((p) => p.last === undefined);
  const facts: RequirementFacts = {
    coded: c.absent.length === 0,
    proof: "run" in c.proof ? (played.length > 0 || "standsInFor" in c.proof ? "stands-in" : "runs") : "waitsFor" in c.proof ? "waits" : "none",
    current: failing ? "failed" : older || never ? null : empty ? "empty" : "passed",
    ranBefore: older !== undefined,
  };
  const cited: Effective = {
    id: `record/${c.id}` as NodeId, own: { s: "read", data: facts, causes: [] }, stage: "open", causes: [], standing: "sound", level: null, capped_by: [],
  };
  const state = requirement.derive((edge) => edge === "naive:cites" ? [cited] : [], NO_TIME).s;
  const decided = state === "failing" ? failing!.now : state === "stale" ? older!.last : state === "passing" || state === "stand-in" ? proofs.at(-1)!.now : empty?.now;
  return { ...c, state, why: whyOf(c, state, decided, never?.command, played), run: decided === undefined || state === "not-built" ? null : { command: decided.command, commit: decided.commit, tree: decided.tree, at: decided.at, ms: decided.ms, ended: decided.ended, ...(decided.gave === undefined ? {} : { gave: decided.gave }) } };
}

/** One sentence on why a requirement is in its state. Pure. */
function whyOf(c: Claimed, state: RequirementState, run: Run | undefined, never: readonly string[] | undefined, played: readonly string[]): string {
  switch (state) {
    case "not-built": return `the code does not hold ${c.absent.join(", ")}`;
    case "built": return "missing" in c.proof ? c.proof.missing : run ? `${named(run.command)} proves nothing: ${run.said.join("; ") || `the real ${"reaches" in c.proof ? c.proof.reaches : "service"} gave nothing back to it`}` : `${named(never ?? [])} has never been recorded`;
    case "waiting": return `waits for ${"waitsFor" in c.proof ? c.proof.waitsFor : ""}`;
    case "stale": return `it ${run!.ended} before, and the code has changed since`;
    case "failing": return run!.said.join("; ");
    case "stand-in": return played.length > 0 ? `it says it reaches the real service, and it loaded a stand-in, ${played.join(" and ")}` : `it passes against a stand-in for ${"standsInFor" in c.proof ? c.proof.standsInFor : ""}, and is not proven for real`;
    case "passing": return named(run!.command);
  }
}

// The program: the working folder, git and the recorded runs, at the edge of this module.

const failed = (what: string) => (e: { readonly message: string }) => new CannotRun({ message: `${what}: ${e.message}`, cause: e });
const lines = (text: string): string[] => text.split("\n").filter(Boolean);
const decodeContract = Schema.decodeUnknownEffect(Schema.fromJsonString(KindContract), { onExcessProperty: "error" });

/** Every requirement the repository states, read from the working folder. A field no contract has is refused. */
export const readClaimed = Effect.fn("requirement-state.readClaimed")(function* (root: string) {
  const fs = yield* Files;
  const files = new Set(lines(yield* git(root, ["ls-files", "--cached", "--others", "--exclude-standard"])));
  const read = (path: string) => fs.readText(join(root, path)).pipe(Effect.mapError(failed(path)));
  const paths = [...files].filter((f) => /^docs\/master\/.+\/kinds\/[^/]+\.json$/.test(f)).sort();
  const contracts = yield* Effect.forEach(paths, (file) => read(file).pipe(
    Effect.flatMap((text) => decodeContract(text).pipe(Effect.mapError((e) => new Refused({ rule: "requirement-state", message: `${file}: ${e.message}`, hint: "A state is worked out from recorded runs and is never written." })))),
    Effect.map((contract) => ({ file, contract }))), { concurrency: 16 });
  const listed = [...new Set(contracts.flatMap((c) => c.contract.fixtures.map((f) => f.path)))].filter((p) => isTest(p) && files.has(p));
  const tests = new Map(yield* Effect.forEach(listed, (p) => read(p).pipe(Effect.map((text) => [p, text] as const)), { concurrency: 16 }));
  const asked = [...new Set(contracts.flatMap((c) => c.contract.invariants.flatMap((i) => namesIn(i.predicate))))];
  const words = asked.length === 0 ? "" : yield* git(root, ["grep", "--untracked", "-howF", ...asked.flatMap((n) => ["-e", n]), "--", "packages/*.ts", "packages/*.json", ":(exclude)*-test.ts"])
    // git grep exits 1 when nothing matches, which here means every name is absent.
    .pipe(Effect.orElseSucceed(() => ""));
  const tree: Tree = { files, words: new Set(lines(words)) };
  return [...contracts.flatMap(({ file, contract }) => rulesOf(file, contract, tests, tree)), ...yield* readDesigned(root, files)];
});

export interface Asked {
  /** Run each proof whose last run is not about today's code, and record it, before reading the states. */
  readonly run: boolean;
  /** Only the requirements whose id holds this text. */
  readonly only?: string;
  /** Asked only whether every requirement passes: nothing is run when one of them cannot. */
  readonly allPassing?: boolean;
}

/** Whether no run could make this requirement pass: its code is not there, nothing here proves it, or its proof stands in for a service. Pure. */
export const cannotPass = (c: Claimed): boolean => c.absent.length > 0 || !("run" in c.proof) || "standsInFor" in c.proof;

/** Every requirement with its state on the working folder as it is now. */
export const readRequirements = Effect.fn("requirement-state.readRequirements")(function* (root: string, asked: Asked) {
  const fs = yield* Files;
  const claimed = (yield* readClaimed(root)).filter((c) => asked.only === undefined || c.id.includes(asked.only));
  const read = Effect.gen(function* () {
    const { runs, unreadable } = yield* readRuns(root);
    const tree = yield* treeNow(root);
    const proofs = new Set(claimed.flatMap((c) => "run" in c.proof ? c.proof.run.map(named) : []));
    const own = runs.filter((r) => proofs.has(named(r.command)));
    const trees = [...new Set(own.map((r) => r.tree))];
    const changed = new Map(yield* Effect.forEach(trees, (t) => changedBetween(root, t, tree).pipe(Effect.map((c) => [t, c] as const)), { concurrency: 8 }));
    const dirs = new Set(lines(yield* git(root, ["ls-tree", "-r", "-d", "--name-only", tree])));
    const current = (r: Run, files: readonly string[]): boolean => {
      const since = changed.get(r.tree);
      return since !== undefined && !since.some((p) => files.includes(p)) && isCurrent(r, since, (d) => d === "" || dirs.has(d));
    };
    const loaded = new Map<string, string>();
    const reaching = new Set(claimed.flatMap((c) => "reaches" in c.proof ? c.proof.run.map(named) : []));
    for (const f of new Set(own.flatMap((r) => reaching.has(named(r.command)) ? r.files : []))) {
      const text = yield* fs.readText(join(root, f)).pipe(Effect.option);
      if (text._tag === "Some") loaded.set(f, text.value);
    }
    const plays = new Set(standInsReached([...loaded.keys()], loaded));
    return { requirements: claimed.map((c) => stateOf(c, own, current, plays)), own, current, unreadable };
  });
  const before = yield* read;
  const cannot = asked.allPassing === true ? claimed.filter(cannotPass).length : 0;
  const owed = !asked.run || cannot > 0 ? [] : [...new Map(before.requirements.flatMap((r) => r.state === "not-built" || !("run" in r.proof) ? [] :
    r.proof.run.filter((command) => !before.own.some((run) => named(run.command) === named(command) && before.current(run, r.files))).map((command) => [named(command), command] as const))).values()];
  const { recorded, moved } = owed.length === 0 ? { recorded: [], moved: [] } : yield* recordRuns(root, owed);
  const after = owed.length === 0 ? before : yield* read;
  // The receipt of a real run is written from the run itself, so nobody types one.
  for (const r of asked.run ? after.requirements : []) {
    if (r.state !== "passing" || r.run === null || !("reaches" in r.proof)) continue;
    const { reaches, receipt } = r.proof;
    const ids = [...new Set((r.run.gave ?? []).filter((g) => g.service === reaches).map((g) => g.id))];
    yield* fs.writeText(join(root, receipt), `${JSON.stringify({ service: reaches, run: r.run.command, at: r.run.at, ids }, null, 2)}\n`).pipe(Effect.mapError(failed(receipt)));
  }
  return {
    requirements: after.requirements, unreadable: after.unreadable, ran: recorded.length, moved, cannot: asked.run ? cannot : 0,
    commit: (yield* git(root, ["rev-parse", "--short", "HEAD"])).trim(),
    uncommitted: lines(yield* git(root, ["status", "--porcelain"])).length,
  };
});
export type Reading = Effect.Success<ReturnType<typeof readRequirements>>;

const LABELS: Record<RequirementState, string> = {
  "not-built": "not built", built: "built", waiting: "waiting", stale: "stale", failing: "FAILING", "stand-in": "stand-in only", passing: "passing",
};

/** How many requirements are in each state, in the order a requirement moves through them. Pure. */
export const tally = (requirements: readonly Requirement[]): string =>
  REQUIREMENT_STATES.map((s) => `${requirements.filter((r) => r.state === s).length} ${LABELS[s].toLowerCase()}`).join(", ");

/** The printed report: the counts, then every requirement under its view, with the run that decided its state. Pure. */
export function report(r: Reading, items: ReadonlyMap<string, string> = new Map()): string[] {
  const code = `commit ${r.commit}${r.uncommitted > 0 ? ` and ${r.uncommitted} uncommitted ${r.uncommitted === 1 ? "file" : "files"}` : ""}`;
  const out = [`${r.requirements.length} requirements on ${code}: ${tally(r.requirements)}`];
  if (r.ran > 0) out.push(`${r.ran} ${r.ran === 1 ? "proof was" : "proofs were"} run and recorded just now`);
  for (const command of r.moved) out.push(`not recorded, because its files changed while it ran: ${named(command)}`);
  if (r.unreadable > 0) out.push(`${r.unreadable} recorded ${r.unreadable === 1 ? "line" : "lines"} could not be read and counted for nothing`);
  for (const view of [...new Set(r.requirements.map((q) => q.view))]) {
    const own = r.requirements.filter((q) => q.view === view);
    out.push("", `${view}${items.has(view) ? ` (${items.get(view)})` : ""}: ${tally(own)}`);
    for (const q of own) {
      out.push(`  ${LABELS[q.state].padEnd(13)}  ${q.id}: ${q.says}`);
      out.push(`                 ${q.why}`);
      if (q.run) out.push(`             ran ${q.run.at} on commit ${q.run.commit.slice(0, 9)}, code ${q.run.tree.slice(0, 9)}, ${(q.run.ms / 1000).toFixed(1)}s`);
    }
  }
  return out;
}

/** The requirements that make the command exit 1: the failing ones, or every one that is not passing. Pure. */
export const unmet = (requirements: readonly Requirement[], allPassing: boolean): Requirement[] =>
  requirements.filter((r) => allPassing ? r.state !== "passing" : r.state === "failing");
