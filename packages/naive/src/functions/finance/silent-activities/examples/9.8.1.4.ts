// 9.8.1.4: paying suppliers, where new bank details are taken from a letter and nothing checks them, so a risk and a measure are asked for.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const LOOSE = "Which dangers in the process have nothing in use to hold them down", COST = "What the listed risks of the process could cost in a year";
const guess = { basis: "Two test bills paid late last year", by: "test-founder" };
const risk = (id: string, title: string, low: number, high: number, from: number, to: number): Rec => rec(Risk, {
  id, title, cause: "A test bill waits in the wrong tray", consequence: "The test supplier charges more", category: "operational", owner: "test-founder", likelihood: { low, high },
  impact: { low: from, high: to, currency: "USD", estimate: guess }, treatment: "reduce", status: "open", review_date: "2026-06-30", related: ["capabilities/processes/test-paying-suppliers"],
});
const steps = (change: string) => [
  { id: "test-step-1", do: change, by: "bookkeeper", control_point: false },
  { id: "test-step-2", do: "The founder releases the test payment", by: "founder", control_point: true },
];
const business = [
  rec(Process, { id: "test-paying-suppliers", name: "Paying test suppliers", purpose: "Pay each test supplier the right amount on the day it is due", owner: "test-founder", trigger: "A bill falls due", status: "active",
    steps: steps("The bookkeeper changes the bank details when a test supplier writes"), measures: { cycle_time_days: 6, rework_rate: 0.04 } }),
  risk("test-late-payment", "A test bill is paid late", 0.1, 0.3, 1000, 5000), risk("test-double-payment", "A test bill is paid twice", 0.05, 0.1, 2000, 4000),
  rec(Control, { id: "test-bill-check", status: "active", name: "Test bill check", objective: "Stop a bill from being paid twice", kind: "preventive", owner: "test-founder", risks: ["test-double-payment"] }),
  rec(Metric, { id: "test-orders-on-time", status: "active", name: "Test orders on time", information_need: "Do orders leave on time", kind: "derived", entity: "test-packing-orders", attribute: "share on time", unit: "percent", target: { value: 95, direction: "up" }, bands: { breach: 90 } }),
];
const request = (wanted: typeof Risk | typeof Metric, about: string): Rec => rec(Request, { id: requestIdFor(wanted, { type: Process, id: "test-paying-suppliers" }), wants: wanted.id, about, from: "9.8.1.4", basis: ["process/test-paying-suppliers"], raised: "2026-03-02", status: "requested" });
const danger = "Paying test suppliers: somebody could write in a supplier's name and have the payment sent to their own account, because no step checks new bank details.";
const fraud = request(Risk, danger);
const measure = request(Metric, "Paying test suppliers: the share of bills paid in full on the day they are due. Bills take 6 days today and 4 in 100 are done again.");
const figures = (loose: readonly string[] | null, low: number, high: number) => ({ [LOOSE]: loose, [COST]: { USD: { low, high } } });
const both = ["test-double-payment", "test-late-payment"], first = figures(["test-late-payment"], 200, 1900);
const byPhone = { steps: steps("The bookkeeper changes the bank details when a test supplier writes or calls") };

export const example: Example = {
  business,
  then: { leaves: [fraud, measure], says: first },
  missing: [
    { input: Process, set: null },
    { input: Risk, set: null, then: { leaves: [request(Risk, `${danger} Nobody checked whether this risk is listed already.`), measure], says: { [LOOSE]: null, [COST]: null } } },
    { input: Control, set: null, then: { leaves: [request(Risk, `${danger} No control was found for this process at all.`), measure], says: figures(both, 200, 1900) } },
    { input: Metric, set: null },
  ],
  notGoodEnough: [
    { input: Process, set: { steps: undefined }, when: "the process does not say what steps it takes" },
    { input: Risk, set: { related: undefined }, when: "the listed risks do not say which process they are about", then: { leaves: [request(Risk, `${danger} The two risks already listed, a bill paid late and a bill paid twice, do not say which process they are about.`), measure], says: { [LOOSE]: null, [COST]: null } } },
    { input: Control, set: { risks: undefined }, when: "the control does not say which risk it is for", then: { leaves: [fraud, measure], says: figures(both, 200, 1900) } },
    { input: Metric, set: { entity: "test-paying-suppliers", target: undefined, bands: undefined }, when: "the process has a measure and no figure to meet", then: { leaves: [fraud, request(Metric, "Paying test suppliers has a measure already. It needs the figure to meet and how far it may slip.")], says: first } },
  ],
  changed: [
    { input: Process, set: byPhone, then: { leaves: [request(Risk, `${danger} A call is enough now, which makes it easier.`)], says: first } },
    { input: Risk, set: { impact: { low: 2000, high: 10000, currency: "USD", estimate: guess } }, then: { leaves: [], says: figures(["test-late-payment"], 300, 4000) } },
    { input: Control, set: { risks: ["test-late-payment"] }, then: { leaves: [], says: figures(["test-double-payment"], 200, 1900) } },
    { input: Metric, set: { entity: "test-paying-suppliers" }, then: { leaves: [], says: first } },
  ],
  takenBack: [
    { input: Process, set: { status: "retired" } },
    { input: Risk, set: { status: "closed" }, then: { leaves: [fraud, measure], says: { [LOOSE]: [], [COST]: {} } } },
    { input: Control, set: { status: "retired" }, then: { leaves: [request(Risk, `${danger} Nothing holds down a bill paid twice any more either.`), measure], says: figures(both, 200, 1900) } },
    { input: Metric, set: { status: "retired" }, then: { leaves: [fraud, measure], says: first } },
  ],
  // The risk was agreed. The call is another way to the same danger, so nothing more is asked.
  answered: [{ record: Request, set: { status: "approved" }, input: Process, change: byPhone, leaves: [] }],
};
