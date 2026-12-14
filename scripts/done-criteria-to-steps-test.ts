// Tests scripts/done-criteria-to-steps.ts, the generator that turned every function workflow's done criteria into
// steps of its module: records-valid goes, a checker becomes a closing code step whose body runs the checker, and the
// review becomes the last step, a judge step on the step-criteria site or a code step when codeCheckIn flags its
// question. A rewritten module is loaded and its checker step run by rule, a second run changes nothing, and no
// shipped module holds done criteria.
//
//   node scripts/done-criteria-to-steps-test.ts
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { NodeFs } from "../packages/naive/src/core/effect/fs.ts";
import { ruledStep, type WorkflowModule } from "../packages/naive/src/engine/workflow-module.ts";
import type { FunctionWorkflow } from "../packages/naive/src/records/types/records.d.ts";
import { convert, plan, rewrite, withBuilders, type Criterion } from "./done-criteria-to-steps.ts";
import { FUNCTIONS } from "./workflow-json.ts";
import { literal, moduleText } from "./workflow-module.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${String(typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 900)}`}`); if (!ok) failed++; };
const run = <A>(e: Effect.Effect<A, unknown, "naive/VentureFs">): Promise<A> => Effect.runPromise(e.pipe(Effect.provide(NodeFs)));

const RECORDS_VALID: Criterion = { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" };
const BETS: Criterion = { id: "register-holds", kind: "conformance", check: "node packages/naive/src/checks/check-bets.ts \"$NAIVE_VENTURE\"" };
const REVIEW: Criterion = { id: "evidence-looked-for", kind: "review", check: "Does every bet name a rival?", reviewer: "strategy-lead" };
const DATED: Criterion = { id: "dated", kind: "review", check: "Does every asset on the register carry its next service date?", reviewer: "finance-lead" };
const STEPS = [{ id: "read", do: "Read the register.", engine: "generate" as const }];

// ---- What each criterion becomes.
const p = plan([RECORDS_VALID, REVIEW, BETS], STEPS, "w");
expect("records-valid is deleted, because the router checks every write against its schema", p.counts.deleted === 1 && !p.lines.some((l) => l.includes("records-valid")), p);
expect("a checker becomes a code step whose body runs that checker through passes",
  p.lines[0] === 'code("register-holds", { do: "Check the register of bets: each bet\'s form and links hold, and no field frozen when it was registered has moved." }, passes("check-bets", checkBets))', p.lines[0]);
expect("the review is the last step, after the checks, a judge step on step-criteria asking the criterion's question and writing only decisions",
  p.lines.length === 2 && p.lines[1].startsWith('judge("evidence-looked-for", { do: "Hold what this run wrote to strategy-lead\'s review: does every bet name a rival? Unless the answer is yes, file an open decision for the founder that carries strategy-lead\'s recommendation."')
  && p.lines[1].includes('judge: { questions: [{ id: "evidence-looked-for", type: "Noul", criteria: "Does every bet name a rival?" }], detector: "step-criteria" }, writes: ["decisions/*"]'), p.lines[1]);
const dated = plan([DATED], STEPS, "w");
expect("a review whose question asks for a date is a code step with no body, so its engine answers it until a rule is written",
  dated.counts.coded === 1 && dated.lines[0].startsWith('code("dated", ') && !dated.lines[0].includes("passes") && dated.lines[0].endsWith('writes: ["decisions/*"] })'), dated.lines);
expect("a criterion id a step already holds gets a suffix", plan([{ ...REVIEW, id: "read" }], STEPS, "w").lines[0].startsWith('judge("read-review", '));
expect("a conformance criterion no rule covers is refused by name, not dropped",
  /done criterion odd runs node odd\.ts, which no rule/.test(plan([{ id: "odd", kind: "conformance", check: "node odd.ts" }], STEPS, "w").refused.join(" ")));
expect("the builders' import gains the names it lacks, values sorted and types last",
  withBuilders('import { consider, generate, workflow, type StepContext } from "./workflow-module.ts";', ["passes", "code"])
  === 'import { code, consider, generate, passes, workflow, type StepContext } from "./workflow-module.ts";');

// ---- A module rewritten, loaded and run.
const dir = mkdtempSync(join(tmpdir(), "done-criteria-"));
try {
  symlinkSync(join(FUNCTIONS, "../engine"), join(dir, "engine"));
  const criteria = [RECORDS_VALID, BETS, REVIEW];
  const w = { id: "w", function: "strategy", title: "T", goal: "G", measures: ["learning"], trigger: { kind: "request" }, steps: STEPS } as unknown as FunctionWorkflow;
  const at = join(dir, "f", "strategy", "workflows", "w.ts");
  mkdirSync(join(dir, "f", "strategy", "workflows"), { recursive: true });
  // The module as scripts/workflow-module.ts wrote every shipped one: the done criteria one per line after the steps.
  const before = moduleText(w).replace("\n});\n", `\n  done_criteria: [\n${criteria.map((c) => `    ${literal(c)},`).join("\n")}\n  ],\n});\n`);
  const r = rewrite(before, { ...w, done_criteria: criteria } as never, at);
  expect("the rewrite removes the done criteria block and imports the checker by its path from the module", !r.text.includes("done_criteria") && /import \{ checkBets \} from "[./]+.*packages\/naive\/src\/checks\/check-bets\.ts";/.test(r.text), r.text);
  writeFileSync(at, r.text);
  const m = ((await import(at)) as { default: WorkflowModule }).default;
  expect("the rewritten module loads with no done criteria and its steps in order",
    !("done_criteria" in m.definition) && m.definition.steps.map((s) => `${s.id}:${s.engine}`).join(",") === "read:generate,register-holds:code,evidence-looked-for:judge", m.definition.steps.map((s) => s.id));
  const venture = join(dir, "venture");
  mkdirSync(venture);
  const settled = await run(ruledStep(m, { dir: venture, workflow: "strategy/w", run: "r1", step: "register-holds" }, "run:r1/register-holds"));
  expect("the checker step is settled by rule, nothing to record when the checker finds nothing", settled?.status === "nothing-to-record" && settled.engine?.by === "rule" && /check-bets found nothing wrong/.test(settled.why ?? ""), settled);
  expect("a second run changes nothing", rewrite(r.text, m.definition as never, at).plan === null);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// ---- The shipped modules.
const { changed } = await run(convert(FUNCTIONS, true));
expect("no shipped workflow module holds done criteria", changed.length === 0, changed.slice(0, 3));

if (failed) { console.error(`${failed} failed`); process.exit(1); }
