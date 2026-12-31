// Refuses a design that leaves a question blank (EE-394, EE-556). A design is a module named `*.design.ts` that exports
// `design` (packages/daedalus/src/standard/shape.ts). Every place it touches, times the eight aspects, times the five
// questions, is one cell, and each cell holds a requirement or a reason it does not apply.
//
//   node packages/daedalus/src/checks/check-design-grid.ts [<file> ...] [--root <dir>] [--json] [--landing]
//
// With no file it reads every design under packages/. What it finds, each by name:
//   blank          a cell with no requirement and no reason
//   twice          a cell with a requirement and a reason, or two reasons; two requirements with one id
//   filler         one sentence that stands for two requirements or two reasons, or a place where nothing applies
//   untouched      a requirement, a reason, a connection's end or a piece of plumbing on a place `touches` leaves out
//   plumbing       a part a requirement names and the design does not declare, one nobody uses, one that is not in the
//                  code, one whose name fits two places, or a requirement with no part in its own place
//   proof          a command that is not there: its program, its file, its npm script or the test it names. A file with
//                  several tests proves no one requirement, so the command names the test. On a place somebody else
//                  runs, the proof says what it ran against, and `reaches` holds only with the service's own receipt and
//                  no stand-in in any file the command loads or starts
//
// A design is done when nothing is found and every requirement is proven where it really runs. It prints first what is not
// proven for real, what each service needs and who gives it. Anything open exits 1, as a finding does. `--landing` is for a
// design that lands before its real runs: open requirements are still printed, and only findings exit 1. A file that does
// not hold the shape of a design is refused, and one that cannot be read exits 2.
//
// What it does not prove: that a requirement is right, that a reason is a good one, that `touches` names every place
// the change reaches, or that a proof passes. The first three need a reader, and the last is worked out from real runs. It
// reads a receipt and does not ask the service whether the receipt is true.

import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { definitionsOf, testsIn, type Tests } from "../standard/plumbing.ts";
import { importsOf, standInsReached } from "../standard/stand-ins.ts";
import { cellName, cellsOwed, isOutside, layersOf, readDesign, readReceipt, type Design, type Layer, type Need, type Place, type Proof, type Receipt, type Requirement } from "../standard/shape.ts";
import { FINDINGS_FLAG } from "../../../effect-base/src/findings.ts";
import { startedAs } from "../../../effect-base/src/started.ts";

export const RULES = ["blank", "twice", "filler", "untouched", "plumbing", "proof"] as const;
export type Rule = (typeof RULES)[number];
export interface GridFinding { readonly rule: Rule; readonly message: string }

const NPM = "package.json";
const isPath = (word: string): boolean => !word.startsWith("-") && /\.\w+$/.test(word) && !/\s/.test(word);
/** The words of a command that say which test to run, and the words left. Pure. */
function patternOf(words: readonly string[]): { readonly pattern: string | null; readonly rest: readonly string[] } {
  const flag = "--test-name-pattern";
  const at = words.findIndex((w) => w === flag || w.startsWith(`${flag}=`));
  if (at < 0) return { pattern: null, rest: words };
  const joined = words[at] !== flag;
  return { pattern: joined ? words[at]!.slice(flag.length + 1) : words[at + 1] ?? "", rest: words.filter((_, i) => i !== at && (joined || i !== at + 1)) };
}
const filesOf = (command: readonly string[]): readonly string[] => patternOf(command).rest.filter(isPath);
const proofsOf = (design: Design): readonly Proof[] => [...design.requirements.map((r) => r.proof), ...Object.values(design.aspectTests)];

/** The repository files a design's plumbing and proofs name. Pure. */
export function filesAsked(design: Design): readonly string[] {
  const proofs = proofsOf(design).flatMap((p) => ("run" in p ? filesOf(p.run) : []));
  return [...new Set([NPM, ...Object.values(design.plumbing).map((p) => p.file), ...proofs])];
}

/** Why a command proves nothing, or null when all it names is there. Pure. */
function missingFrom(command: readonly string[], files: ReadonlyMap<string, string>, read: Map<string, Tests>): string | null {
  const [program, ...words] = command;
  if (program === "npm") {
    const name = words[0] === "run" ? words[1] : words[0];
    return name !== undefined && definitionsOf({ kind: "type", file: NPM, name: `scripts.${name}` }, files.get(NPM) ?? "").length > 0 ? null : `${NPM} has no script ${name ?? "(none named)"}`;
  }
  if (program !== "node" && program !== "bash" && program !== "sh") return `${program} is not a program a proof runs: node, npm, bash or sh`;
  const { pattern, rest } = patternOf(words);
  const paths = rest.filter(isPath);
  if (paths.length === 0) return "it names no file to run";
  const gone = paths.find((p) => !files.has(p));
  if (gone !== undefined) return `there is no file ${gone}`;
  const tests = paths.filter((p) => /\.[mc]?[jt]s$/.test(p)).flatMap((p) => testsIn(p, files.get(p)!, files, read));
  // A test file that runs cases of its own takes the words of one of them as its argument.
  const picked = tests.length > 0 ? undefined : rest.find((w) => /\s/.test(w));
  if (picked !== undefined && !paths.some((p) => files.get(p)!.includes(picked))) return `no case in ${paths[0]} is called ${JSON.stringify(picked)}`;
  if (pattern === null) return tests.length > 1 ? `${paths[0]} holds ${tests.length} tests; name the one that proves this with --test-name-pattern` : null;
  try {
    const re = new RegExp(pattern);
    return pattern !== "" && tests.some((t) => re.test(t)) ? null : `no test in ${paths[0]} is named ${JSON.stringify(pattern)}`;
  } catch {
    return `${JSON.stringify(pattern)} is not a pattern`;
  }
}

/** What is wrong with one proof. `outside` is whether it is about something somebody else runs. Pure. */
function proofFindings(proof: Proof, outside: boolean, design: Design, files: ReadonlyMap<string, string>, receipts: ReadonlyMap<string, Receipt | string>, standIns: (command: readonly string[]) => readonly string[], read: Map<string, Tests>): readonly string[] {
  if (!("run" in proof)) return [];
  const out: string[] = [], gone = missingFrom(proof.run, files, read);
  if (gone !== null) out.push(gone);
  const service = "standsInFor" in proof ? proof.standsInFor : "reaches" in proof ? proof.reaches : "waitsFor" in proof ? proof.waitsFor : null;
  if (service !== null && !design.outside.some((n) => n.service === service)) out.push(`nothing in outside says what ${service} needs and who gives it`);
  if (service === null && !outside) return out;
  const found = standIns(proof.run);
  if (service === null) out.push(`it is about something somebody else runs, and does not say what it ran against${found.length > 0 ? `. The code says a stand-in, ${found.join(" and ")}` : ""}`);
  if (!("reaches" in proof)) return out;
  if (found.length > 0) out.push(`it says it reaches the real ${proof.reaches}, and the code loads a stand-in, ${found.join(" and ")}`);
  const receipt = receipts.get(proof.receipt);
  if (receipt === undefined) out.push(`there is no receipt ${proof.receipt}`);
  else if (typeof receipt === "string") out.push(`${proof.receipt} is not a receipt: ${receipt}`);
  else if (receipt.service !== proof.reaches || receipt.run.join("\0") !== proof.run.join("\0")) out.push(`${proof.receipt} is the receipt of another run: ${receipt.service}, ${receipt.run.join(" ")}`);
  return out;
}

/** A sentence as it is compared: its case, its spaces and its last full stop do not make it another one. Pure. */
const plain = (sentence: string): string => sentence.trim().replace(/\s+/g, " ").replace(/\.$/, "").toLowerCase();

/** The groups of two or more that share a key. Pure. */
function shared<A>(all: readonly A[], key: (a: A) => string): readonly (readonly A[])[] {
  const by = new Map<string, A[]>();
  for (const a of all) by.set(key(a), [...(by.get(key(a)) ?? []), a]);
  return [...by.values()].filter((g) => g.length > 1);
}

/** Everything a design leaves blank or gets wrong. `files` holds the text of each file it names that exists. Pure. */
export function gridFindings(design: Design, files: ReadonlyMap<string, string>, receipts: ReadonlyMap<string, Receipt | string> = new Map()): readonly GridFinding[] {
  const out: GridFinding[] = [];
  const say = (rule: Rule, message: string) => { out.push({ rule, message }); };
  const { requirements, notApplicable, plumbing } = design;
  const asked = new Map<string, readonly string[]>(), read = new Map<string, Tests>();
  /** The stand-ins a command reaches, looked for once for the files it names. */
  const standIns = (command: readonly string[]): readonly string[] => {
    const from = filesOf(command), key = from.join("\n"), found = asked.get(key) ?? standInsReached(from, files);
    asked.set(key, found);
    return found;
  };
  const reasons = notApplicable.flatMap((n) => n.questions.map((question) => ({ ...n, question })));
  const required = new Set(requirements.map(cellName));
  const excused = reasons.map(cellName);
  const answered = new Set([...required, ...excused]);

  for (const cell of cellsOwed(design)) if (!answered.has(cellName(cell))) say("blank", cellName(cell));

  for (const [name] of shared(excused, (n) => n)) say("twice", `${name} has two reasons it does not apply`);
  for (const name of new Set(excused)) if (required.has(name)) say("twice", `${name} has a requirement and a reason it does not apply`);
  for (const [r, ...more] of shared(requirements, (x) => x.id)) say("twice", `${r!.id} is the id of ${more.length + 1} requirements`);

  for (const [n, ...more] of shared(notApplicable, (x) => plain(x.because))) say("filler", `one reason stands for ${more.length + 1} answers, in ${[n!, ...more].map((x) => `${x.place} / ${x.aspect}`).join(" and ")}: "${n!.because}"`);
  for (const [r, ...more] of shared(requirements, (x) => plain(x.says))) say("filler", `one sentence stands for ${more.length + 1} requirements, ${[r!, ...more].map((x) => x.id).join(" and ")}: "${r!.says}"`);

  const touched = new Set<Place>(design.groundwork.touches.map((t) => t.place));
  const layers = new Set<Layer>([...touched].flatMap((p) => (layersOf(p).length === 1 ? layersOf(p) : [])));
  for (const place of touched) {
    if (excused.some((n) => n.startsWith(`${place} / `)) && !requirements.some((r) => r.place === place)) say("filler", `nothing applies to ${place}, so the design does not touch it: say what must hold there, or take it out of touches`);
    if (layersOf(place).length === 1) continue;
    const [from, to] = layersOf(place);
    if (from === to) say("untouched", `${place} joins a layer to itself`);
    for (const end of new Set([from!, to!])) if (!layers.has(end)) say("untouched", `${place} joins ${end}, which touches leaves out`);
  }
  for (const r of requirements) if (!touched.has(r.place)) say("untouched", `requirement ${r.id} is about ${r.place}, which touches leaves out`);
  for (const place of new Set(notApplicable.map((n) => n.place))) if (!touched.has(place)) say("untouched", `a reason is given for ${place}, which touches leaves out`);

  const used = new Set(requirements.flatMap((r) => r.plumbing));
  for (const [name, part] of Object.entries(plumbing)) {
    if (!layers.has(part.layer)) say("untouched", `plumbing ${name} is in ${part.layer}, which touches leaves out`);
    if (!used.has(name)) say("plumbing", `${name} is declared and no requirement lives in it`);
    const text = files.get(part.file);
    const at = text === undefined ? [] : definitionsOf(part, text);
    if (text === undefined) say("plumbing", `${name}: there is no file ${part.file}`);
    else if (at.length === 0) say("plumbing", `${name}: ${part.file} defines no ${part.kind} ${part.name}`);
    else if (at.length > 1) say("plumbing", `${name}: ${part.file} defines ${at.length} ${part.kind}s called ${part.name}; say which: ${at.join(", ")}`);
  }
  for (const r of requirements) {
    const parts = r.plumbing.flatMap((name) => {
      if (Object.hasOwn(plumbing, name)) return [plumbing[name]!];
      say("plumbing", `requirement ${r.id} lives in ${name}, which the design does not declare`);
      return [];
    });
    if (parts.length > 0 && !parts.some((p) => layersOf(r.place).includes(p.layer))) say("plumbing", `requirement ${r.id} is about ${r.place}, and none of its plumbing is there`);
    for (const why of proofFindings(r.proof, isOutside(r.place), design, files, receipts, standIns, read)) say("proof", `requirement ${r.id}: ${why}`);
  }
  for (const [aspect, proof] of Object.entries(design.aspectTests)) {
    const outside = aspect === "effects" && [...layers].some(isOutside);
    for (const why of proofFindings(proof, outside, design, files, receipts, standIns, read)) say("proof", `the test of ${aspect}: ${why}`);
  }
  return out;
}

/** What each rule's findings are, in the words the report uses. */
const SAYS: Record<Rule, string> = {
  blank: "no requirement, and no reason it does not apply",
  twice: "answered twice",
  filler: "filled, not answered",
  untouched: "a place the design uses and does not name",
  plumbing: "plumbing that is not there",
  proof: "a proof that is not there",
};

/** The requirements by what their proof runs against. */
export interface Proofs {
  /** Our own code, on a place that is ours. */
  readonly here: readonly string[];
  /** The real service, with its receipt. */
  readonly real: readonly string[];
  /** For each service, what it needs, from whom, and the requirements it keeps open. */
  readonly notReal: readonly (Need & { readonly standIn: readonly string[]; readonly waiting: readonly string[] })[];
  readonly missing: readonly { readonly id: string; readonly why: string }[];
}

/** Sorts the requirements by what their proof runs against. Pure. */
export function provedBy(requirements: readonly Requirement[], outside: readonly Need[]): Proofs {
  const ids = (keep: (proof: Proof) => boolean) => requirements.filter((r) => keep(r.proof)).map((r) => r.id);
  return {
    here: ids((p) => "run" in p && !("standsInFor" in p || "reaches" in p || "waitsFor" in p)),
    real: ids((p) => "reaches" in p),
    notReal: outside
      .map((need) => ({ ...need, standIn: ids((p) => "standsInFor" in p && p.standsInFor === need.service), waiting: ids((p) => "waitsFor" in p && p.waitsFor === need.service) }))
      .filter((n) => n.standIn.length + n.waiting.length > 0),
    missing: requirements.flatMap((r) => ("missing" in r.proof ? [{ id: r.id, why: r.proof.missing }] : [])),
  };
}

/** Whether nothing is left: no finding, and every requirement proven where it really runs. Pure. */
export const isDone = (r: GridReport): boolean => r.refused === null && r.findings.length === 0 && r.proofs.notReal.length === 0 && r.proofs.missing.length === 0;

export interface GridReport {
  readonly file: string;
  /** Why the file does not hold a design, or null when it does. */
  readonly refused: string | null;
  readonly cells: number;
  readonly requirements: number;
  readonly proofs: Proofs;
  readonly findings: readonly GridFinding[];
}

/** The report as a person reads it. Pure. */
export function printed(r: GridReport): readonly string[] {
  if (r.refused !== null) return [`REFUSED ${r.file}: it does not hold the shape of a design`, ...r.refused.split("\n").map((l) => `  ${l}`)];
  const { here, real, notReal, missing } = r.proofs;
  const open = notReal.reduce((n, s) => n + s.standIn.length + s.waiting.length, 0);
  const out = [`${isDone(r) ? "done" : r.findings.length > 0 ? "REFUSED" : "NOT DONE"} ${r.file}`];
  if (open > 0) out.push(`  not proven for real: ${open} of ${r.requirements} requirements`);
  for (const s of notReal) {
    out.push(`    ${s.service} needs ${s.needs}, from ${s.from}`);
    if (s.standIn.length > 0) out.push(`      only ran against a stand-in: ${s.standIn.length}`, ...s.standIn.map((id) => `        ${id}`));
    if (s.waiting.length > 0) out.push(`      never ran: ${s.waiting.length}`, ...s.waiting.map((id) => `        ${id}`));
  }
  if (missing.length > 0) out.push(`  no proof at all: ${missing.length}`, ...missing.map((m) => `    ${m.id}: ${m.why}`));
  out.push(`  names a test of our own code: ${here.length}`, `  proven on the real service, with its receipt: ${real.length}`);
  out.push(`  questions: ${r.cells}, findings: ${r.findings.length}`);
  for (const rule of RULES) {
    const of = r.findings.filter((f) => f.rule === rule);
    if (of.length > 0) out.push(`  ${rule} (${SAYS[rule]}): ${of.length}`, ...of.map((f) => `    ${f.message}`));
  }
  return out;
}

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

/** Every design in the repository, by path from its root. */
export const designsIn = Effect.fn("designGrid.designsIn")(function* (root: string) {
  const fs = yield* Files;
  const all = yield* fs.listTree(join(root, "packages")).pipe(Effect.mapError(cannot("packages")));
  return all.filter((p) => p.endsWith(".design.ts") && !/(^|\/)(node_modules|dist)\//.test(p)).map((p) => `packages/${p}`).sort();
});

/** Reads one design and the files it names, and reports what it leaves blank. */
export const checkDesign = Effect.fn("designGrid.checkDesign")(function* (root: string, file: string) {
  const fs = yield* Files;
  const path = resolve(root, file);
  const shown = relative(root, path);
  if (!(yield* fs.exists(path))) return yield* new CannotRun({ message: `there is no file ${shown}` });
  const module = yield* Effect.tryPromise({
    try: (): Promise<Record<string, unknown>> => import(pathToFileURL(path).href),
    catch: (e) => new CannotRun({ message: `${shown}: ${String(e)}`, cause: e }),
  });
  const read = yield* readDesign(module["design"]).pipe(
    Effect.map((design) => ({ design, refused: null })),
    Effect.catch((e) => Effect.succeed({ design: null, refused: module["design"] === undefined ? "it exports nothing called design" : String(e.message) })),
  );
  if (read.design === null) return { file: shown, refused: read.refused, cells: 0, requirements: 0, proofs: provedBy([], []), findings: [] } satisfies GridReport;
  const { design } = read;
  const files = new Map<string, string>(), receipts = new Map<string, Receipt | string>();
  const load = Effect.fnUntraced(function* (f: string) {
    const at = join(root, f);
    if (!files.has(f) && (yield* fs.exists(at)) && !(yield* fs.isDirectory(at))) files.set(f, yield* fs.readText(at).pipe(Effect.mapError(cannot(f))));
  });
  yield* Effect.forEach(filesAsked(design), load, { discard: true });
  // Everything the proofs load or start, however many files away, so that a stand-in is found wherever it is.
  const queue = proofsOf(design).flatMap((p) => ("run" in p ? filesOf(p.run) : [])), followed = new Set<string>();
  for (let f = queue.pop(); f !== undefined; f = queue.pop()) {
    if (followed.has(f)) continue;
    followed.add(f);
    yield* load(f);
    queue.push(...importsOf(f, files.get(f) ?? ""));
  }
  for (const p of proofsOf(design)) {
    if (!("reaches" in p) || !(yield* fs.exists(join(root, p.receipt)))) continue;
    receipts.set(p.receipt, yield* fs.readText(join(root, p.receipt)).pipe(
      Effect.flatMap((text) => Effect.try({ try: (): unknown => JSON.parse(text), catch: (e) => new CannotRun({ message: String(e), cause: e }) })),
      Effect.flatMap(readReceipt),
      Effect.catch((e) => Effect.succeed(e.message)),
    ));
  }
  return {
    file: shown,
    refused: null,
    cells: cellsOwed(design).length,
    requirements: design.requirements.length,
    proofs: provedBy(design.requirements, design.outside),
    findings: gridFindings(design, files, receipts),
  } satisfies GridReport;
});

const USAGE = "usage: node packages/daedalus/src/checks/check-design-grid.ts [<file> ...] [--root <dir>] [--json] [--landing]";

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const args = process.argv.slice(2);
    const json = args.includes("--json"), landing = args.includes("--landing");
    const at = args.indexOf("--root");
    const root = resolve(at < 0 ? process.cwd() : args[at + 1] ?? "");
    const named = args.filter((a, i) => a !== "--json" && a !== "--landing" && a !== FINDINGS_FLAG && (at < 0 || (i !== at && i !== at + 1)));
    if (named.some((a) => a.startsWith("--")) || (at >= 0 && args[at + 1] === undefined)) return yield* new CannotRun({ message: USAGE });
    const files = named.length > 0 ? named : yield* designsIn(root);
    const reports = yield* Effect.forEach(files, (file) => checkDesign(root, file), { concurrency: 4 });
    const bad = reports.filter((r) => r.refused !== null || r.findings.length > 0).length, open = reports.filter((r) => !isDone(r)).length - bad;
    if (args.includes(FINDINGS_FLAG)) {
      handOver(reports.flatMap((r) => [
        ...(r.refused === null ? [] : [{ message: r.refused, file: r.file }]),
        ...r.findings.map((f) => ({ message: `${f.rule}: ${f.message}`, file: r.file })),
        ...(landing || r.refused !== null || r.findings.length > 0 || isDone(r) ? [] : [{ message: "a requirement of it is not proved yet", file: r.file }]),
      ]), `${reports.length} designs`);
      return;
    }
    if (json) console.log(JSON.stringify(reports, null, 2));
    else {
      for (const r of reports) for (const line of printed(r)) console.log(line);
      console.log(`design grid: ${reports.length} design${reports.length === 1 ? "" : "s"} read, ${bad} refused, ${open} not done. Not proved here: that an answer is right, or that a test passes`);
    }
    process.exitCode = bad > 0 || (open > 0 && !landing) ? 1 : 0;
  }));
}
