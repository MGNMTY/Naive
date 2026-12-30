// 9.8.3.3: an outside examiner has reported on the controls over a test service, and the customers who rely on it are due the report.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Disclosure } from "../../../../records/types/disclosure.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const AGE = "How many days ago the period the report covers ended";
const good = "The test controls worked through 2025", bad = "The test controls failed for part of 2025";
const business = [
  rec(Audit, { id: "test-service-audit", status: "completed", title: "Test audit of the booking service", kind: "external", objective: "Say whether the controls worked", scope: "The test booking service", criteria: ["Test trust standard 2"], party: "test-audit-firm", period_start: "2025-01-01", period_end: "2025-12-31", reported_on: "2026-02-10", conclusion: good, report: "test-service-report" }),
  rec(Control, { id: "test-daily-copy", status: "active", name: "Test daily copy", objective: "Get every booking back after a failure", kind: "corrective", owner: "test-founder", component: "control-activity" }),
  rec(Service, { id: "test-booking", status: "active", name: "Test booking", description: "Lets customers book a test bench", kind: "customer-facing", users: "the customers who book test benches", supplier: "test-hosting-firm", connections: ["test-hosting"] }),
];
const request = (o: { readonly name?: string; readonly conclusion?: string; readonly end?: string; readonly covers?: string; readonly beside?: string; readonly raised?: string }): Rec => rec(Request, {
  id: requestIdFor(Disclosure, { type: Service, id: `test-booking-test-service-audit${o.beside ?? ""}` }), wants: "disclosure", from: "9.8.3.3", basis: ["audit/test-service-audit", "service/test-booking"], raised: o.raised ?? (o.beside ? "2026-03-09" : "2026-03-02"), status: "requested",
  about: `Send the report on the controls over ${o.name ?? "Test booking"} for the period to ${o.end ?? "2025-12-31"} to the customers who book test benches. It gives this conclusion: ${o.conclusion ?? good}. ${o.covers ?? "It describes these controls: Test daily copy."}`,
});
const days = (n: number) => ({ [AGE]: { "test-service-audit": n } });
const noControl = { leaves: [request({ covers: "It describes no control, because none is in use." })], says: days(61) };

export const example: Example = {
  business,
  then: { leaves: [request({})], says: days(61) },
  anotherDay: { now: "2026-03-09T09:00:00Z", then: { leaves: [request({ raised: "2026-03-09" })], says: days(68) } },
  missing: [{ input: Audit, set: null }, { input: Control, set: null }, { input: Service, set: null }],
  notGoodEnough: [
    { input: Audit, set: { conclusion: undefined }, when: "the report gives no conclusion" },
    { input: Control, set: { status: "proposed" }, when: "the control is only proposed and nobody uses it yet", then: noControl },
    { input: Service, set: { supplier: undefined, connections: undefined }, when: "the service does not say which outside suppliers it relies on" },
  ],
  changed: [
    { input: Audit, set: { conclusion: bad }, then: { leaves: [request({ conclusion: bad })], says: days(61) } },
    { input: Audit, set: { period_end: "2026-01-31", reported_on: "2026-02-25" }, then: { leaves: [request({ end: "2026-01-31" })], says: days(30) } },
    { input: Control, set: { name: "Test hourly copy" }, then: { leaves: [request({ covers: "It describes these controls: Test hourly copy." })], says: days(61) } },
    { input: Service, set: { name: "Test bench booking" }, then: { leaves: [request({ name: "Test bench booking" })], says: days(61) } },
  ],
  takenBack: [
    { input: Audit, set: { status: "cancelled" } },
    { input: Control, set: { status: "retired" }, then: noControl },
    { input: Service, set: { status: "retired" } },
  ],
  answered: [
    // Customers would go on relying on a conclusion that is no longer true, so the new report is asked for as well.
    { record: Request, set: { status: "approved" }, input: Audit, change: { conclusion: bad }, now: "2026-03-09T09:00:00Z", leaves: [request({ conclusion: bad, beside: "-new-conclusion" })] },
    // A new name harms nobody, so the report that was sent stands.
    { record: Request, set: { status: "approved" }, input: Service, change: { name: "Test bench booking" }, now: "2026-03-09T09:00:00Z", leaves: [] },
  ],
};
