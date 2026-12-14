// Turns the done criteria of every function workflow into steps of its module, or deletes them (the APQC scaffold
// design of 2026-12-13, section 5). A workflow module is packages/naive/src/functions/<function>/workflows/<id>.ts.
//
//   records-valid       deleted: the router checks every write against its schema before it lands, and naive watch
//                       catches a hand edit, so a run need not check the whole business again at its end.
//   a checker           a final code step whose body runs that checker's rules on the business (CHECKERS below), so
//                       ruledStep settles it by rule and a finding fails the run at a required step.
//   review              the last step, a judge step on the step-criteria site that asks the criterion's question of
//                       what the run wrote; anything but a yes runs the step's own agent, which files an open decision
//                       for the founder with the reviewer's recommendation. A question codeCheckIn flags (arithmetic,
//                       a date or word for word equality) is a code step instead, with no body yet, so its engine runs it.
//
// Then run node scripts/workflow-json.ts to write the JSON. A module with no done criteria is left as it is, so a
// second run changes nothing.
//
//   node scripts/done-criteria-to-steps.ts           rewrite every module that still holds done criteria
//   node scripts/done-criteria-to-steps.ts --check   name each one that does and write nothing
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../packages/naive/src/core/effect/errors.ts";
import { VentureFs } from "../packages/naive/src/core/effect/fs.ts";
import { runPromise } from "../packages/naive/src/core/effect/run.ts";
import { INLINE } from "../packages/naive/src/engine/judge-sites.ts";
import { codeCheckIn } from "../packages/naive/src/engine/step-engine.ts";
import type { WorkflowModule } from "../packages/naive/src/engine/workflow-module.ts";
import type { FunctionWorkflow } from "../packages/naive/src/records/types/records.d.ts";
import { modules, FUNCTIONS } from "./workflow-json.ts";
import { stepText } from "./workflow-module.ts";

type Step = FunctionWorkflow["steps"][number];
/** A done criterion as the modules held it before this ran. */
export type Criterion = { id: string; kind: "conformance" | "self-proof" | "review"; check: string; reviewer?: string };
/** One checker a conformance criterion ran: the function a code step calls instead, and the sentence the step says. */
type Checker = { script: RegExp; label: string; imports: string; from: string; call: string; do: string };

const ROOT = fileURLToPath(new URL("..", import.meta.url));
/** The criterion every workflow named and that this deletes. */
export const RECORDS_VALID = /packages\/naive\/src\/platform\/check-records\.ts/;

/** The checkers a conformance criterion ran, each with the Effect a code step's body runs on the business instead. */
export const CHECKERS: readonly Checker[] = [
  { script: /checks\/check-connections\.ts/, label: "check-connections", imports: "checkConnections", from: "packages/naive/src/checks/check-connections.ts", call: "checkConnections",
    do: "Check every connection of the business against the capability cluster catalog: each action that sends, pays or signs names its approval class, and no connection claims a field another source owns." },
  { script: /marketing\/copy\.ts\b.*\bcheck\b/, label: "the copy gate", imports: "gate", from: "packages/naive/src/functions/marketing-and-sales/marketing/copy.ts", call: "gate",
    do: "Hold the site's words to the copy gate: every element a page plans has a record a person stands behind, unless a person chose the one-shot path." },
  { script: /checks\/check-documents\.ts/, label: "check-documents", imports: "checkDocuments", from: "packages/naive/src/checks/check-documents.ts", call: "(dir) => checkDocuments([dir])",
    do: "Check that every rendered document of the business climbs the ladder in order, each rung built only on an approved rung below it." },
  { script: /checks\/check-bets\.ts/, label: "check-bets", imports: "checkBets", from: "packages/naive/src/checks/check-bets.ts", call: "checkBets",
    do: "Check the register of bets: each bet's form and links hold, and no field frozen when it was registered has moved." },
  { script: /checks\/check-target\.ts/, label: "check-target", imports: "targetErrors", from: "packages/naive/src/engine/target.ts", call: "targetErrors",
    do: "Check the target architecture: every part fills a slot that exists, links only what the business holds, adopts a block the library has, and is accepted only by a person." },
  { script: /checks\/check-pre-registration\.ts/, label: "check-pre-registration", imports: "checkPreRegistrations", from: "packages/naive/src/checks/check-pre-registration.ts", call: "checkPreRegistrations",
    do: "Check every pre-registration: each registered field is as it was registered, and each result's verdict is its measure read against the registered threshold." },
];

/** A step id the workflow does not use yet: the criterion's own, else with a suffix. Pure. */
const freeId = (id: string, suffix: string, taken: ReadonlySet<string>): string => (taken.has(id) ? `${id}-${suffix}` : id);

/** A sentence's first word in lower case, so a question reads on after a colon, unless the word is an initialism. Pure. */
const lowerFirst = (s: string): string => (/^[A-Z][a-z]/.test(s) ? `${s[0].toLowerCase()}${s.slice(1)}` : s);

/** The sentence of the step a review criterion becomes: the reviewer's question, and what anything but a yes does. Pure. */
export const reviewSentence = (c: Criterion): string =>
  `Hold what this run wrote to ${c.reviewer ?? "the reviewer"}'s review: ${lowerFirst(c.check.trim())} Unless the answer is yes, file an open decision for the founder that carries ${c.reviewer ?? "the reviewer"}'s recommendation.`;

/** What one workflow's done criteria become: the steps' source lines, the names to import and from where, and counts. */
export type Plan = {
  lines: string[];
  builders: string[];
  imports: { name: string; from: string }[];
  counts: { deleted: number; checks: number; judged: number; coded: number };
  /** What no rule here covers, so the module is left as it is. */
  refused: string[];
};

/** The steps one workflow's done criteria become, after its own steps, and each criterion no rule here covers. Pure. */
export function plan(criteria: readonly Criterion[], steps: readonly Step[], where: string): Plan {
  const taken = new Set(steps.map((s) => s.id));
  const out: Plan = { lines: [], builders: [], imports: [], counts: { deleted: 0, checks: 0, judged: 0, coded: 0 }, refused: [] };
  const review: string[] = [];
  for (const c of criteria) {
    if (c.kind === "conformance" && RECORDS_VALID.test(c.check)) { out.counts.deleted++; continue; }
    if (c.kind === "conformance") {
      const k = CHECKERS.find((x) => x.script.test(c.check));
      if (!k) { out.refused.push(`${where}: done criterion ${c.id} runs ${c.check}, which no rule in scripts/done-criteria-to-steps.ts turns into a step`); continue; }
      const id = freeId(c.id, "check", taken);
      taken.add(id);
      const call = stepText({ id, do: k.do, engine: "code" });
      out.lines.push(`${call.slice(0, -1)}, passes(${JSON.stringify(k.label)}, ${k.call}))`);
      out.builders.push("code", "passes");
      out.imports.push({ name: k.imports, from: k.from });
      out.counts.checks++;
      continue;
    }
    if (c.kind !== "review") { out.refused.push(`${where}: done criterion ${c.id} is ${c.kind}, which no rule in scripts/done-criteria-to-steps.ts turns into a step`); continue; }
    const id = freeId(c.id, "review", taken);
    taken.add(id);
    const sentence = reviewSentence(c);
    if (codeCheckIn(c.check)) {
      review.push(stepText({ id, do: sentence, engine: "code", writes: ["decisions/*"] }));
      out.builders.push("code");
      out.counts.coded++;
    } else {
      review.push(stepText({ id, do: sentence, engine: "judge", judge: { questions: [{ id, type: "Noul", criteria: c.check.trim() }], detector: INLINE }, writes: ["decisions/*"] } as Step));
      out.builders.push("judge");
      out.counts.judged++;
    }
  }
  out.lines.push(...review);
  return out;
}

/** The builders' import line with the names it lacks added, values sorted and types after them. Pure. */
export function withBuilders(line: string, names: readonly string[]): string {
  const m = /^import \{ (.*) \} from (".*");$/.exec(line);
  if (!m) return line;
  const items = m[1].split(",").map((s) => s.trim()).filter(Boolean);
  const values = new Set(items.filter((s) => !s.startsWith("type ")));
  for (const n of names) values.add(n);
  return `import { ${[...[...values].toSorted(), ...items.filter((s) => s.startsWith("type "))].join(", ")} } from ${m[2]};`;
}

const BUILDERS_IMPORT = /^import \{[^}]*\} from "[./]*engine\/workflow-module\.ts";$/m;
const DONE_BLOCK = /\n {2}done_criteria: \[\n(?: {4}.*\n)* {2}\],\n/;

/**
 * One module's text with its done criteria turned into steps: the block removed, the new steps appended to `steps`,
 * the builders and checkers imported. `at` is the module's path, so a checker is imported by its path from there.
 * The text unchanged when the module holds no done criteria. Pure.
 */
export function rewrite(text: string, w: { steps: readonly Step[]; done_criteria?: readonly Criterion[] }, at: string): { text: string; plan: Plan | null } {
  if (!w.done_criteria?.length && !DONE_BLOCK.test(text)) return { text, plan: null };
  const p = plan(w.done_criteria ?? [], w.steps, at);
  const refuse = (why: string) => ({ text, plan: { ...p, refused: [...p.refused, `${at}: ${why}`] } });
  if (p.refused.length) return { text, plan: p };
  if (!DONE_BLOCK.test(text)) return refuse("its done criteria are not one block of the form scripts/workflow-module.ts wrote");
  let next = text.replace(DONE_BLOCK, "\n");
  const close = next.lastIndexOf("\n  ],\n});");
  if (close < 0) return refuse("its steps do not close the module");
  next = `${next.slice(0, close)}${p.lines.map((l) => `\n    ${l},`).join("")}${next.slice(close)}`;
  const builders = BUILDERS_IMPORT.exec(next);
  if (!builders) return refuse("it imports no builders from engine/workflow-module.ts on one line");
  next = next.replace(BUILDERS_IMPORT, withBuilders(builders[0], [...new Set(p.builders)]));
  const byFrom = new Map<string, Set<string>>();
  for (const i of p.imports) byFrom.set(i.from, (byFrom.get(i.from) ?? new Set()).add(i.name));
  const added = [...byFrom].map(([from, names]) => {
    let path = relative(dirname(at), join(ROOT, from));
    if (!path.startsWith(".")) path = `./${path}`;
    return `import { ${[...names].toSorted().join(", ")} } from ${JSON.stringify(path)};`;
  }).filter((l) => !next.includes(l));
  if (added.length) {
    const end = next.indexOf("\n", next.search(BUILDERS_IMPORT));
    next = `${next.slice(0, end + 1)}${added.join("\n")}\n${next.slice(end + 1)}`;
  }
  return { text: next, plan: p };
}

/** Rewrites every module that still holds done criteria, or with check names them and writes nothing. */
export const convert = Effect.fn("convert")(function* (root: string, check: boolean) {
  const fs = yield* VentureFs;
  const changed: string[] = [];
  const counts = { deleted: 0, checks: 0, judged: 0, coded: 0 };
  for (const m of yield* modules(root)) {
    const mod = yield* Effect.tryPromise({ try: () => import(m.module) as Promise<{ default?: WorkflowModule }>, catch: (cause) => new CannotRun({ message: `cannot load ${m.module}`, cause }) });
    if (!mod.default?.definition) return yield* new CannotRun({ message: `${m.module} has no default workflow module` });
    const text = yield* fs.readText(m.module);
    const r = rewrite(text, mod.default.definition as unknown as { steps: Step[]; done_criteria?: Criterion[] }, m.module);
    if (!r.plan) continue;
    if (r.plan.refused.length) return yield* new CannotRun({ message: r.plan.refused.join("\n") });
    changed.push(m.module);
    for (const k of Object.keys(counts) as (keyof typeof counts)[]) counts[k] += r.plan.counts[k];
    if (!check) yield* fs.writeText(m.module, r.text);
  }
  return { changed, counts };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes("--check");
  const { changed, counts } = await runPromise(convert(FUNCTIONS, check));
  if (check && changed.length) {
    for (const c of changed) console.error(`FAIL  ${relative(ROOT, c)} still holds done criteria; run node scripts/done-criteria-to-steps.ts`);
    process.exit(1);
  }
  console.log(`${check ? "pass" : "rewrote"}  ${changed.length} workflow module${changed.length === 1 ? "" : "s"}: ${counts.deleted} records-valid criteria deleted, ${counts.checks} checker criteria made code steps, ${counts.judged} reviews made judge steps and ${counts.coded} made code steps${changed.length && !check ? "; now run node scripts/workflow-json.ts" : ""}`);
}
