// Which records the work of 8.3.6's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { breachesPassedUp, controlRounds, repairProjects } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("a project gathers the repairs of one control that outgrow their plans, and leaves the others", () => {
  const plan = (id: string, value: Rec["value"]): Rec => ({ id, value: { steps: [{ id: "one", step: "test value" }], target_date: "2026-04-01", ...value } }), late = { steps: [{ id: "one", step: "test value", due: "2026-06-01" }] };
  const read = readOf({
    [CorrectiveAction.id]: [
      plan("late", { ...late, finding: "breach-a" }), plan("overdue", { target_date: "2026-02-01", finding: "breach-b" }), plan("alone", { ...late, finding: "breach-c" }),
      plan("fits", {}), plan("closed", { ...late, status: "completed" }), plan("outage", { ...late, trigger: "incident" }), plan("finished", { target_date: "2026-02-01", steps: [{ id: "one", step: "test value", done: "2026-01-20" }] }), plan("covered", { ...late, decision: "chosen" }),
    ],
    [AuditFinding.id]: [{ id: "breach-a", value: { control: "leavers", obligation: "duty-a" } }, { id: "breach-b", value: { control: "leavers" } }, { id: "breach-c", value: {} }],
    [Obligation.id]: [{ id: "duty-a", value: {} }, { id: "duty-b", value: {} }],
  });
  const items = repairProjects[1].parts[Project.id]!.items(read, { ...none, records: new Map([[placeOf(Project), [{ id: "started", value: { decision: "chosen" } }]]]) });
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, CorrectiveAction.id), linksTo(i, AuditFinding.id), linksTo(i, Obligation.id)]), [
    ["repairs-of-control-leavers", ["late", "overdue"], ["breach-a", "breach-b"], ["duty-a"]],
    ["repairs-of-alone", ["alone"], ["breach-c"], ["duty-a", "duty-b"]],
  ]);
});

test("a round covers the controls that run and the services that are bought, once each half year", () => {
  const read = readOf({
    [Control.id]: [{ id: "backups", value: {} }, { id: "given-up", value: { status: "retired" } }],
    [Supplier.id]: [{ id: "host", value: { kind: "service", status: "approved" } }, { id: "maker", value: { kind: "manufacturer", status: "approved" } }, { id: "maybe", value: { status: "candidate" } }],
  });
  const [round] = controlRounds[1].parts[Audit.id]!.items(read, none), at = (today: string): readonly string[] => controlRounds[1].parts[ControlTest.id]!.items(read, { ...none, today }).map((i) => i.about);
  assert.deepEqual([round!.about, linksTo(round!, Control.id), linksTo(round!, Supplier.id)], ["controls-over-systems-2026-h1", ["backups"], ["host"]]);
  assert.deepEqual([at("2026-06-30"), at("2026-07-01")], [["backups-2026-h1"], ["backups-2026-h2"]]);
});

test("a breach is passed up for each rule a failed control leaves unmet, and for no other", () => {
  const trial = (id: string, control: string, tested_on: string, result: string): Rec => ({ id, value: { control, tested_on, result } });
  const trials = [
    trial("t1", "leavers", "2026-01-10", "ineffective"), trial("t2", "leavers", "2026-02-10", "ineffective"),
    trial("t3", "mended", "2026-01-10", "ineffective"), trial("t4", "mended", "2026-02-10", "effective"),
    trial("t5", "own-rule", "2026-01-10", "ineffective"), trial("t6", "own-rule", "2026-02-10", "not-tested"), trial("t7", "risk-only", "2026-01-10", "ineffective"),
  ];
  const read = readOf({
    [ControlTest.id]: trials.filter((t) => t.value["result"] === "ineffective"),
    [Control.id]: [{ id: "leavers", value: { obligations: ["law", "contract", "elsewhere"] } }, { id: "mended", value: {} }, { id: "own-rule", value: {} }, { id: "risk-only", value: { risks: ["test-risk"] } }],
    [Obligation.id]: [{ id: "law", value: {} }, { id: "contract", value: {} }, { id: "elsewhere", value: { status: "not-applicable" } }],
  });
  const f = { ...none, records: new Map([[placeOf(ControlTest), trials]]) }, items = breachesPassedUp[1].parts[AuditFinding.id]!.items(read, f);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ControlTest.id), linksTo(i, Obligation.id)]), [["failed-t1-law", ["t2"], ["law"]], ["failed-t1-contract", ["t2"], ["contract"]], ["failed-t5", ["t5"], ["law", "contract"]]]);
  assert.deepEqual(breachesPassedUp[1].parts[CorrectiveAction.id]!.items(read, f).map((i) => i.about), items.map((i) => i.about));
});
