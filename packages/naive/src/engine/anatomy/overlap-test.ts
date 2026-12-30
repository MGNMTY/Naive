// The overlap rule (EE-302). A record type written from more than one element keeps the element the data
// model's function or the source map names, and every other one is filed once as overlap-<record type>.
//   node packages/naive/src/engine/anatomy/overlap-test.ts
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolve, type SourceMap, type SourceRule } from "../../store/connectors/resolve.ts";
import { runPromise } from "../../core/effect/run.ts";
import { buildGraph, shippedInput } from "../element-graph.ts";
import { claimsOf, classify, decisionId, modelTypes, sourceOwner, type Claim, type ModelType } from "./overlap.ts";

const repo = new URL("../../../../..", import.meta.url).pathname;
const coaching = join(repo, "packages/naive/src/records/examples/coaching/ventures/steadfast");
let fails = 0;
const t = (name: string, ok: unknown) => { console.log(`${ok ? "pass" : "FAIL"}  ${name}`); if (!ok) fails++; };

const categoryOf = new Map([["strategy", "1.0"], ["service-delivery", "5.0"], ["products", "2.0"]]);
const types: ModelType[] = [
  { id: "goal", function: "strategy" },
  { id: "handoff", function: "service-delivery" },
  { id: "decision-record", function: null },
  { id: "mission", function: "strategy" },
];
const claim = (record: string, element: string, fn: string): Claim => ({ record, element, function: fn });

const goal = classify([
  claim("goal", "1.0", "strategy"),
  claim("goal", "1.2.1", "strategy"),
  claim("goal", "3.0", "marketing-and-sales"),
], types, categoryOf);
t("a named function among the writers is kept, and the category is the element", goal.kept.length === 1 && goal.kept[0].record === "goal" && goal.kept[0].element === "1.0" && goal.kept[0].function === "strategy" && goal.kept[0].by === "data-model" && goal.open.length === 0);

const chain = classify([
  claim("mission", "1.0", "strategy"),
  claim("mission", "1.1", "strategy"),
  claim("mission", "1.1.1", "strategy"),
], types, categoryOf);
t("one function's chain is kept on that function's category", chain.kept.length === 1 && chain.kept[0].element === "1.0" && chain.open.length === 0);

const shared = classify([
  claim("decision-record", "1.0", "strategy"),
  claim("decision-record", "5.0", "service-delivery"),
], types, categoryOf);
t("a record type with no function stays open", shared.open.length === 1 && shared.open[0].decision === "overlap-decision-record" && shared.open[0].functions.join() === "service-delivery,strategy" && shared.kept.length === 0);

const requested = classify([
  claim("request", "1.1.1.5", "strategy"),
  claim("request", "9.1", "finance"),
], [...types, { id: "request", function: null, route: "operations/requests" }], categoryOf);
t("a record type every function agent may write (a request, EE-345) is the venture's, element 0, and no overlap", requested.open.length === 0 && requested.kept[0]?.element === "0" && requested.kept[0]?.function === "venture");

// The shipped programs' tasks write no record type yet, so an activity of three functions is given a step that really
// writes each of three types the business owns. It is read through the real graph and the real data model.
const WRITTEN: Readonly<Record<string, string>> = {
  "decision-record": "decisions/[id]", "forecast": "finance/forecasts/[id]", "metric-reading": "capabilities/metric-readings/[id]",
};
const shipped = await runPromise(shippedInput());
const writingIn = (fn: string, activity: string) => ({
  ...shipped.workflows[0]!, id: `overlap-test-${fn}`, function: fn, steps: [{ ...shipped.workflows[0]!.steps[0]!, id: "write", activity, reads: [], writes: Object.values(WRITTEN) }],
});
const written = buildGraph({
  ...shipped,
  workflows: [...shipped.workflows, writingIn("strategy", "1.1.1.1"), writingIn("finance", "9.1.1.1"), writingIn("customer-service", "6.2.4.1")],
  records: { ...shipped.records, ...Object.fromEntries(Object.entries(WRITTEN).map(([type, route]) => [route, [type]])) },
});
const settledOn = classify(claimsOf(written), modelTypes(), new Map(shipped.functions.map((f) => [f.id, f.category])));
for (const type of Object.keys(WRITTEN)) {
  const kept = settledOn.kept.find((k) => k.record === type);
  t(`${type}: activities of three functions really write it, and it is the business's, element 0, with no open overlap`,
    kept?.element === "0" && kept.function === "venture" && kept.by === "data-model" && !settledOn.open.some((o) => o.record === type));
}

const decided = classify([
  claim("decision-record", "5.1.1.1", "service-delivery"),
  claim("decision-record", "5.2.1.4", "service-delivery"),
], modelTypes(), categoryOf);
t("a decision states no route, has the folder of its one path, and is the venture's, element 0, and no overlap", decided.open.length === 0 && decided.kept[0]?.element === "0" && decided.kept[0]?.function === "venture");

const alone = classify([claim("goal", "1.0", "strategy")], types, categoryOf);
t("one element is not an overlap", alone.kept.length === 0 && alone.open.length === 0);

const absent = classify([
  claim("goal", "2.0", "products"),
  claim("goal", "5.0", "service-delivery"),
], types, categoryOf);
t("a function that is not among the writers does not settle the overlap", absent.open.length === 1 && absent.open[0].record === "goal" && absent.kept.length === 0);

const rule = (owner: string, phase = "*"): SourceRule => ({
  record: "decision-record", attribute: "*", phase: phase as SourceRule["phase"], product: "*", account: "*", actor: "*", system_of_record: "venture", owner,
});
const mapOf = (rules: SourceRule[]): SourceMap => ({ rules });
const writing = new Set(["strategy", "service-delivery"]);
const roles = new Map([["finance-lead", ["strategy"]]]);

t("a source map owner that is one writing function settles it", sourceOwner(mapOf([rule("strategy-agent")]), "beachhead", roles, "decision-record", writing) === "strategy");
t("a role whose one accountable function writes it settles it", sourceOwner(mapOf([rule("finance-lead")]), undefined, roles, "decision-record", writing) === "strategy");
t("two rules that tie settle nothing", sourceOwner(mapOf([rule("strategy"), rule("service-delivery")]), "beachhead", new Map(), "decision-record", writing) === null);
t("a shorthand with no owner settles nothing", sourceOwner({ records: { "decision-record": "venture" } }, "beachhead", new Map(), "decision-record", writing) === null);

const fromMap = classify([
  claim("decision-record", "1.0", "strategy"),
  claim("decision-record", "5.0", "service-delivery"),
], types, categoryOf, mapOf([rule("service-delivery")]), "beachhead");
t("the source map keeps the element when the data model does not", fromMap.kept.length === 1 && fromMap.kept[0].by === "source-map" && fromMap.kept[0].element === "5.0" && fromMap.open.length === 0);

const tied = classify([
  claim("decision-record", "1.0", "strategy"),
  claim("decision-record", "5.0", "service-delivery"),
], types, categoryOf, mapOf([rule("strategy"), rule("service-delivery")]), "beachhead");
t("a tie leaves the decision id overlap-<record type>", tied.open.length === 1 && tied.open[0].decision === decisionId("decision-record"));

// The two rules above really tie, so the helper and resolve agree.
const tiedResolve = resolve(mapOf([rule("strategy"), rule("service-delivery")]), { record: "decision-record", attribute: "*" });
t("resolve reports the tie the helper refuses", tiedResolve !== null && tiedResolve.ties.length === 2);

const run = (dir: string, ...args: string[]) => spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/anatomy/overlap.ts"), dir, ...args], { cwd: repo, encoding: "utf8" });
const copy = mkdtempSync(join(tmpdir(), "overlap-"));
const dir = join(copy, "steadfast");
cpSync(coaching, dir, { recursive: true });
try {
  // Human Capital's programs write two record types that no function owns, a talk and a summary for the team, so each is
  // an open decision for a person. A decision record is every function's to write, so it is none. This part checks the
  // command end to end; the tie and the filing are tested above on the pure helpers.
  const OPEN = ["overlap-artifact", "overlap-meeting"];
  type Body = { open: { decision: string }[]; filed: string[] };
  const bodyOf = (r: ReturnType<typeof run>): Body | null => (r.status === 0 ? JSON.parse(r.stdout) as Body : null);
  const dry = run(dir, "--json"), dryBody = bodyOf(dry);
  t("the coaching example has one open overlap for each record type its programs write and no function owns, and files nothing without --propose",
    dryBody?.open.map((o) => o.decision).join() === OPEN.join() && dryBody.filed.length === 0);
  if (dry.status !== 0) console.log(dry.stderr || dry.stdout);

  const first = run(dir, "--propose", "--json");
  t("proposing files one decision for each open overlap", bodyOf(first)?.filed.join() === OPEN.join());
  if (first.status !== 0) console.log(first.stderr || first.stdout);
  t("proposing again files nothing", bodyOf(run(dir, "--propose", "--json"))?.filed.length === 0);
} finally {
  rmSync(copy, { recursive: true, force: true });
}

console.log(fails ? `${fails} failed` : "overlap: all pass");
process.exitCode = fails ? 1 : 0;
