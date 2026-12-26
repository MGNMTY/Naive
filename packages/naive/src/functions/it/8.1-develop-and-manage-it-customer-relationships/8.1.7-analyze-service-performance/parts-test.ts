// Which records the work of 8.1.7's activity calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { hurt, late, misses, promised, reports } from "./parts.ts";

const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
/** What an activity reads and the business as code sees it, from the same test records. */
const business = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly [Read, Facts] => [
  (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [],
  { today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() },
];
const linksTo = (item: Item | undefined, type: RecordHandle): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));

const parts = misses[1].parts, MAIL = rec("mail", { name: "test mail", request_time: "within one working day", operating_schedule: { days: ["monday"], from: "09:00", to: "17:00" } });

test("a miss is a failure in the hours a service is kept up or an answer that came too late, for that service only", () => {
  const items = parts[DecisionRecord.id]!.items(...business(
    [Service, [MAIL, rec("shop", { request_time: "two hours" }), rec("says-nothing"), rec("fine", { request_time: "two hours" })]],
    [Incident, [rec("no-harm-said", { services: ["mail"], reported_at: "2026-02-16T10:00:00Z" }), rec("at-night", { services: ["mail"], reported_at: "2026-02-16T22:00:00Z" }), rec("in-hours", { services: ["mail"], reported_at: "2026-02-16T10:00:00Z", impact: "test value" }), rec("nothing-promised", { services: ["says-nothing"], reported_at: "2026-02-16T10:00:00Z" })]],
    [ServiceRequest, [rec("slow", { service: "shop", requested_at: "2026-02-16T10:00:00Z", fulfilled_at: "2026-02-16T15:00:00Z" }), rec("quick", { service: "fine", requested_at: "2026-02-16T10:00:00Z", fulfilled_at: "2026-02-16T11:00:00Z" })]],
    [ServiceLevel, [rec("promise-about-mail", { kind: "internal" })]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Incident), linksTo(i, ServiceRequest), linksTo(i, ServiceLevel)]), [["miss-of-mail", ["in-hours", "no-harm-said"], [], ["promise-about-mail"]], ["miss-of-shop", [], ["slow"], []]]);
});

test("a plan is asked for only where the founder chose to fix the cause", () => {
  const items = (answer: string, status = "decided") => parts[CorrectiveAction.id]!.items(...business([Service, [MAIL]], [Incident, [rec("one", { services: ["mail"], reported_at: "2026-02-16T10:00:00Z" })]], [DecisionRecord, [rec("miss-of-mail", { status, answer })]])).map((i) => i.about);
  assert.deepEqual([items("Fix the cause"), items("Live with it"), items("Fix the cause", "open")], [["miss-of-mail"], [], []]);
});

test("a promised time is read from its words, and a weekend does not count against working days", () => {
  assert.deepEqual([promised("within one working day"), promised("4 hours"), promised("2 weeks"), promised("as soon as we can")], [{ hours: 48, weekdays: true }, { hours: 4, weekdays: false }, { hours: 360, weekdays: false }, null]);
  const asked = "2026-02-13T10:00:00Z", request = (fulfilled_at?: string) => rec("one", { requested_at: asked, ...(fulfilled_at ? { fulfilled_at } : {}) });
  assert.equal(late(request("2026-02-16T16:00:00Z"), MAIL, "2026-03-02"), false);
  assert.equal(late(request("2026-02-18T16:00:00Z"), MAIL, "2026-03-02"), true);
  assert.deepEqual([late(request(), MAIL, "2026-02-14"), late(request(), MAIL, "2026-03-02")], [false, true]);
});

test("a failure that lasts into the hours of a service hurts it, in the service's own time zone", () => {
  const service = rec("mail", { operating_schedule: { days: ["monday"], from: "09:00", to: "17:00", timezone: "America/Chicago" } });
  assert.equal(hurt(rec("early", { reported_at: "2026-02-16T10:00:00Z", resolved_at: "2026-02-16T11:00:00Z" }), service, "2026-03-02"), false);
  assert.equal(hurt(rec("lasts", { reported_at: "2026-02-16T10:00:00Z", resolved_at: "2026-02-16T16:00:00Z" }), service, "2026-03-02"), true);
});

test("a report is for the last month that is over in which anything was recorded, and shows nothing of another month", () => {
  const items = (...readings: readonly Rec[]) => reports[1].parts[Artifact.id]!.items(...business(
    [Service, [MAIL, rec("ended", { status: "retired" }), rec("planned", { status: "proposed" })]], [MetricReading, readings],
    [Incident, [rec("in-january", { reported_at: "2026-01-16T10:00:00Z" }), rec("this-month", { reported_at: "2026-03-01T10:00:00Z" }), rec("never-was", { reported_at: "2026-02-01T10:00:00Z", status: "withdrawn" })]],
  )).map((i) => [i.about, linksTo(i, Service), linksTo(i, MetricReading), linksTo(i, Incident)]);
  const february = rec("february", { as_of: "2026-02-28" }), planned = rec("planned-figure", { as_of: "2026-02-28", scenario: "budget" });
  assert.deepEqual(items(february, planned), [["it-report-2026-02", ["mail", "ended"], ["february"], []]]);
  assert.deepEqual(items(planned), [["it-report-2026-01", ["mail", "ended"], [], ["in-january"]]]);
});

test("where nothing was ever recorded, the report is for the month that has just ended", () => {
  const [item] = reports[1].parts[Artifact.id]!.items(...business([Service, [MAIL]]));
  assert.deepEqual([item?.about, (item?.settled?.["built_from"] as readonly { readonly record: string }[]).map((x) => x.record)], ["it-report-2026-02", ["mail"]]);
});
