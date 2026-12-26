// Which records the work of 8.7.5's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { answers, learning, measures, passingUp, rosterAndDoor, supportRoles } from "./parts.ts";

const f: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const about = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const linksTo = (item: Item | undefined, type: string): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("a skill is asked for once for each kind of help people asked for, and not for a draft", () => {
  const read = readOf({ [Service.id]: [rec("a"), rec("b")], [ServiceRequest.id]: [rec("one", { kind: "access", service: "a" }), rec("two", { kind: "access", service: "a" }), rec("three", { kind: "equipment", status: "draft" })] });
  const items = supportRoles[1].parts[Skill.id]!.items(read, f);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ServiceRequest.id), linksTo(i, Service.id)]), [["to-settle-access-requests", ["one", "two"], ["a"]]]);
  assert.deepEqual(about(supportRoles[1].parts[TeamPlan.id]!.items(read, f)), ["it-support-roles"]);
});

test("a failure and the requests it caused get one answer, and nothing unsettled gets one", () => {
  const down = { services: ["a"], reported_at: "2026-02-01T09:00:00Z", resolved_at: "2026-02-01T12:00:00Z", resolution: "test value" }, done = { fulfilment: "test value" };
  const read = readOf({
    [Incident.id]: [rec("outage", down), rec("open", { services: ["a"] }), rec("no-failure", { ...down, status: "withdrawn" })],
    [ServiceRequest.id]: [rec("during", { ...done, service: "a", requested_at: "2026-02-01T10:00:00Z" }), rec("later", { ...done, service: "a", requested_at: "2026-02-20T10:00:00Z" }), rec("elsewhere", { ...done, service: "b", requested_at: "2026-02-01T10:00:00Z" }), rec("untold", { service: "a" })],
  });
  const items = answers[1].parts[KnowledgeArticle.id]!.items(read, f);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ServiceRequest.id)]), [["answer-to-outage", ["during"]], ["answer-to-later", ["later"]], ["answer-to-elsewhere", ["elsewhere"]]]);
});

test("the learning plan of a quarter covers the skills nobody has well enough, and what is still to change", () => {
  const read = readOf({
    [Skill.id]: [rec("missing", { needed_by: [{ role: "helper", level: 2 }] }), rec("thin", { needed_by: [{ role: "helper", level: 2 }], held_by: [{ person: "test-person", level: 1 }] }), rec("held", { needed_by: [{ role: "helper", level: 2 }], held_by: [{ person: "test-person", level: 2 }] }), rec("no-role")],
    [ChangeRequest.id]: [rec("coming", { status: "approved" }), rec("made", { status: "fulfilled" }), rec("refused", { status: "rejected" })],
    [Postmortem.id]: [rec("told", { lessons: ["test value"] }), rec("untold", { lessons: [] })],
  });
  const [item] = learning[1].parts[TrainingPlan.id]!.items(read, f);
  assert.deepEqual([item?.about, item?.settled?.["ends"]], ["it-support-learning-2026-q1", "2026-03-31"]);
  assert.deepEqual([linksTo(item, Skill.id), linksTo(item, ChangeRequest.id), linksTo(item, Postmortem.id)], [["missing", "thin"], ["coming"], ["told"]]);
});

test("a look back that names no cause sets no waiting time", () => {
  const [item] = passingUp[1].parts[Process.id]!.items(readOf({ [Service.id]: [rec("a")], [Postmortem.id]: [rec("told", { contributing_causes: ["test value"] }), rec("untold", { contributing_causes: [] })] }), f);
  assert.deepEqual([item?.about, linksTo(item, Postmortem.id)], ["passing-an-it-problem-up", ["told"]]);
});

test("a roster is due only where several help, and names nobody whose hours are not known", () => {
  const roster = (over: Readonly<Record<string, readonly Rec[]>>): readonly Item[] => rosterAndDoor[1].parts[ShiftSchedule.id]!.items(readOf({
    [Service.id]: [rec("a")], [People.id]: [rec("people", { people: [{ id: "one", hours_per_week: 20 }, { id: "two" }] })],
    [TeamPlan.id]: [rec("team-plan", { roles: [{ id: "helper", occupant: "agent", status: "filled" }, { id: "later", occupant: "agent", status: "planned" }] })], ...over,
  }), f);
  const [item] = roster({}), shown = (field: string, type: string): unknown => item?.from.find(([r]) => r.id === type)?.[1][0]?.value[field];
  assert.deepEqual([item?.about, item?.settled?.["ends"]], ["it-support-2026-03", "2026-03-31"]);
  assert.deepEqual([shown("people", People.id), shown("roles", TeamPlan.id)], [[{ id: "one", hours_per_week: 20 }], [{ id: "helper", occupant: "agent", status: "filled" }]]);
  assert.deepEqual(roster({ [TeamPlan.id]: [] }), []);
  assert.deepEqual(roster({ [ServiceRequest.id]: [rec("r", { assigned_to: "one" }), rec("s", { assigned_to: "one" })] }), []);
});

test("every service is judged by its requests, and by its failures once one names it", () => {
  const items = measures[1].parts[Metric.id]!.items(readOf({ [Service.id]: [rec("a"), rec("b")], [ServiceRequest.id]: [rec("on-a", { service: "a" })], [Incident.id]: [rec("outage", { services: ["a"] }), rec("unsaid")] }), f);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ServiceRequest.id), linksTo(i, Incident.id)]), [["hours-to-settle-requests-a", ["on-a"], []], ["hours-to-end-failures-a", [], ["outage"]], ["hours-to-settle-requests-b", [], []]]);
});

test("a roster that stands for this month is looked at again when nobody is left to share the work", () => {
  const drawn = (id: string): Facts => ({ ...f, records: new Map([[placeOf(ShiftSchedule), [rec(id)]]]) }), items = (on: Facts): readonly Item[] => rosterAndDoor[1].parts[ShiftSchedule.id]!.items(readOf({}), on);
  assert.deepEqual([about(items(drawn("it-support-2026-03"))), about(items(drawn("it-support-2026-02"))), about(items(f))], [["it-support-2026-03"], [], []]);
});
