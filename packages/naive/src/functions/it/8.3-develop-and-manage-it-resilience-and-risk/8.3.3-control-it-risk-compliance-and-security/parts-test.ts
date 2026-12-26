// Which records the work of 8.3.3's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SavedView } from "../../../../records/types/saved-view.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { readSchema } from "../../../../records/index.ts";
import { viewProblems } from "../../../../records/views.ts";
import type { Item, Read } from "../../as-specified.ts";
import { attacks, dangers, news, repairs, reports, training, verdicts } from "./parts.ts";

const factsOf = (today: string, ...records: readonly (readonly [string, readonly Rec[]])[]): Facts => ({ today, records: new Map(records), met: new Set(), verdicts: new Map() });
const none = factsOf("2026-03-02");
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const shown = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const open = (id: string): Rec => rec(id, { status: "open", category: "security", cause: "test value" });

test("a training plan covers a year from its first day, and the next one waits until it has ended", () => {
  const read = readOf({ [Risk.id]: [open("live"), rec("over", { status: "closed", cause: "test value" })], [Policy.id]: [rec("on-systems", { topic: "it", rules: [{ text: "test value" }] }), rec("on-money", { topic: "treasury", rules: [{ text: "test value" }] })] });
  const plan = (f: Facts): readonly unknown[] => training[1].parts[TrainingPlan.id]!.items(read, f).map((i) => [i.about, i.settled?.["ends"], shown(i, Risk.id), shown(i, Policy.id)]);
  assert.deepEqual(plan(none), [["safe-use-of-our-systems-2026", "2027-03-02", ["live"], ["on-systems"]]]);
  const kept = [placeOf(TrainingPlan), [rec("safe-use-of-our-systems-2026", { ends: "2027-03-02" })]] as const;
  assert.deepEqual(plan(factsOf("2027-01-05", kept)), [["safe-use-of-our-systems-2026", "2027-03-02", ["live"], ["on-systems"]]]);
  assert.deepEqual(plan(factsOf("2027-03-02", kept)), [["safe-use-of-our-systems-2027", "2028-03-02", ["live"], ["on-systems"]]]);
});

test("the standard on news rests on IT's own processes and on breakdowns that say whom they touched", () => {
  const [item] = news[1].parts[Policy.id]!.items(readOf({ [Process.id]: [rec("report", { functions: ["it"] }), rec("payroll", { functions: ["human-capital"] })], [Incident.id]: [rec("told", { impact: "test value" }), rec("silent")] }), none);
  assert.deepEqual([shown(item!, Process.id), shown(item!, Incident.id)], [["report"], ["told"]]);
});

test("a verdict is asked for each tool in use that nobody has cleared, beside its own connection and payments", () => {
  const read = readOf({
    [ConfigurationItem.id]: [
      rec("used", { kind: "application", connection: "a" }), rec("decided", { kind: "application" }), rec("paid-with-approval", { kind: "application", connection: "b" }),
      rec("library", { kind: "dependency" }), rec("gone", { kind: "application", status: "retired" }),
    ],
    [Connection.id]: [rec("a"), rec("b")], [SpendRegister.id]: [rec("for-a", { connection: "a" }), rec("for-b", { connection: "b", approval: "test-tool" })],
  });
  const decisions = [placeOf(DecisionRecord), [rec("earlier", { status: "decided", decides: { path: "it/configuration-items/decided.json" } }), rec("unanswered", { status: "open", decides: { path: "it/configuration-items/used.json" } })]] as const;
  const items = verdicts[1].parts[DecisionRecord.id]!.items(read, factsOf("2026-03-02", decisions));
  assert.deepEqual(items.map((i) => [i.about, shown(i, Connection.id), shown(i, SpendRegister.id)]), [["may-we-use-used", ["a"], ["for-a"]]]);
});

test("a repair is asked for each risk whose safeguard failed when last tried, unless a rule was broken with it", () => {
  const bad = (id: string, control: string, on: string): Rec => rec(id, { control, tested_on: on, result: "ineffective" });
  const failed = [bad("t1", "weak", "2026-01-05"), bad("t2", "weak", "2026-02-05"), bad("t3", "mended", "2026-01-05"), bad("t4", "for-a-rule", "2026-01-05"), bad("t5", "breaks-a-rule", "2026-01-05")];
  const read = readOf({
    [Risk.id]: ["r1", "r2", "r3", "r4", "r5"].map(open),
    [Control.id]: [rec("weak", { risks: ["r1"] }), rec("mended", { risks: ["r2"] }), rec("for-a-rule", { risks: ["r3"], obligations: ["test-duty"] }), rec("untried", { risks: ["r4"] }), rec("breaks-a-rule", { risks: ["r5"] })],
    [ControlTest.id]: failed,
    [AuditFinding.id]: [rec("on-weak", { control: "weak", status: "open" }), rec("on-another", { control: "untried", status: "open" }), rec("settled", { control: "weak", status: "closed" }), rec("breach", { control: "breaks-a-rule", obligation: "test-duty", status: "open" })],
  });
  const items = repairs[1].parts[CorrectiveAction.id]!.items(read, factsOf("2026-03-02", [placeOf(ControlTest), [...failed, rec("t6", { control: "mended", tested_on: "2026-02-01", result: "effective" })]]));
  assert.deepEqual(items.map((i) => [i.about, shown(i, ControlTest.id), shown(i, AuditFinding.id)]), [["mending-r1", ["t2"], ["on-weak"]]]);
});

test("a weak point is a link that does not say what may pass, or a system that is not as agreed", () => {
  const read = readOf({
    [Connection.id]: [rec("says", { access: { reads: [{ what: "test value" }], writes: [] } }), rec("silent", { access: { reads: [], writes: [] } }), rec("cut-off", { status: "revoked" })],
    [ConfigurationItem.id]: [rec("behind", { version: "1.0.0", connection: "silent", baseline: { version: "1.1.0" } }), rec("as-agreed", { version: "1.1.0", baseline: { version: "1.1.0" } }), rec("no-baseline", { version: "1.0.0" })],
  });
  const items = dangers[1].parts[AuditFinding.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, shown(i, Connection.id), shown(i, ConfigurationItem.id)]), [["what-may-pass-silent", ["silent"], ["behind"]], ["not-as-agreed-behind", [], ["behind"]]]);
});

test("the harm of an attack is priced for an important system, with every system that needs it, and for no other", () => {
  const read = readOf({
    [Risk.id]: [
      rec("on-the-store", { status: "open", category: "security", related: ["it/configuration-items/store"] }), rec("by-its-service", { status: "open", category: "security", related: ["it/services/orders"] }),
      rec("on-the-small-one", { status: "open", category: "security", related: ["it/configuration-items/small"] }), rec("names-none", { status: "open", category: "security" }),
      rec("no-attack", { status: "open", category: "operational" }), rec("over", { status: "closed", category: "security" }),
    ],
    [ConfigurationItem.id]: [
      rec("store", { criticality: "high", services: ["orders"] }), rec("shop", { criticality: "medium", depends_on: ["store"] }), rec("till", { criticality: "low", depends_on: ["shop"] }),
      rec("small", { criticality: "low" }), rec("unsaid"), rec("gone", { status: "retired", criticality: "high", depends_on: ["store"] }),
    ],
    [Process.id]: [rec("selling"), rec("dropped", { status: "retired" })],
  });
  const items = attacks[1].parts[Risk.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, shown(i, ConfigurationItem.id), shown(i, Process.id)]), [
    ["cost-of-on-the-store", ["store", "shop", "till"], ["selling"]], ["cost-of-by-its-service", ["store", "shop", "till"], ["selling"]], ["cost-of-names-none", ["store", "unsaid", "shop", "till"], ["selling"]],
  ]);
});

test("a regular report and an urgent warning are asked for, and one view shows the open IT risks", () => {
  const read = readOf({ [Risk.id]: [open("live"), rec("over", { status: "closed", category: "security" })], [Policy.id]: [rec("how-much", { topic: "risk", rules: [{ text: "test value" }], limits: [{ text: "test value" }] }), rec("no-figure", { topic: "it", rules: [{ text: "test value" }] })] });
  const asks = reports[1].parts[Process.id]!.items(read, none), views = reports[1].parts[SavedView.id]!.items(read, none);
  assert.deepEqual(asks.map((i) => [i.about, shown(i, Risk.id), shown(i, Policy.id)]), [["regular-report-on-it-risk", ["live"], ["how-much"]], ["urgent-warning-on-it-risk", ["live"], ["how-much"]]]);
  assert.deepEqual(views.map((i) => i.about), ["open-it-risks"]);
  // The view that code settles is one the list of risks can show.
  const view = { id: "open-it-risks", title: "test value", owner: "test-founder", layout: "table", fields: ["title", "owner", "impact", "treatment", "review_date"], ...views[0]!.settled } as unknown as Parameters<typeof viewProblems>[0];
  assert.deepEqual(viewProblems(view, readSchema("risk") as Parameters<typeof viewProblems>[1]), []);
});
