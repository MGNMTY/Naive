// Proves the acceptance tests can pass, and that they fail for the right reasons. Today every one of them is red, and a
// test nothing can pass says nothing. So 3.2.6.1 is written here as it might be built, in a stand-in program that no
// business ever runs: with it every check holds, and each fault put into it is found.
//   node packages/naive/src/functions/marketing-and-sales/run-one-activity-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { modify, placeOf } from "../../engine/program/acts.ts";
import { activity, both, every, has, process as programOf, task, type Facts, type Guard, type Program, type Rec } from "../../engine/program/program.ts";
import { Campaign } from "../../records/types/campaign.record.ts";
import { MarketingPlan } from "../../records/types/marketing-plan.record.ts";
import { e3_2_6 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/element.ts";
import { e3_2_6_1 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/element.ts";
import { specification } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/what-it-writes.ts";
import { problemsOf } from "./run-one-activity-for-tests.ts";

const CAMPAIGNS = placeOf(Campaign);
const open = (f: Facts): readonly Rec[] => (f.records.get(CAMPAIGNS) ?? []).filter((r) => r.value["status"] !== "cancelled");
const dated = (r: { readonly value: Readonly<Record<string, unknown>> }): boolean => typeof r.value["starts"] === "string" && Array.isArray(r.value["channels"]) && r.value["channels"].length > 0;
const ready: Guard = { says: "every campaign has a first day and a channel", reads: [CAMPAIGNS], holds: (f) => open(f).every(dated) };
/** Lines that start before the campaign does were drawn up for days it no longer has. */
const early = (v: Readonly<Record<string, unknown>>): boolean => Array.isArray(v["schedule"]) && v["schedule"].some((l: { readonly on?: string }) => String(l.on) < String(v["starts"]));
const built = (entry: Guard, picks: (f: Facts) => readonly Rec[]): Program => programOf(e3_2_6, { title: "A stand-in", maxTries: 1, activities: { "3.2.6.1": activity({
  title: "Draw up the calendar", entry, exit: every(CAMPAIGNS, "has its lines", (r) => r.value["status"] === "cancelled" || (Array.isArray(r.value["schedule"]) && !early(r.value)) ? null : "has no lines for its days"),
  tasks: { "3.2.6.1.N1": task.worker.generate({ title: "Write the lines", act: modify(Campaign, ["schedule"]), reads: [Campaign], mayRead: [MarketingPlan], fills: ["id", "schedule"], prompt: { id: "lines", text: "LINES" }, each: (f) => picks(f).map((r) => ({ about: r.id, inputs: r.value })), check: every(CAMPAIGNS, "has lines", () => null) }) },
}) } });
const element = { ...e3_2_6_1, outputs: [{ record: Campaign, type: "stored", place: "inside" }] } as unknown as typeof e3_2_6_1;
const whole = built(both(has(CAMPAIGNS), ready), open);

test("an activity built to its specification passes every check", async () => {
  assert.deepEqual(await problemsOf(specification, element, whole), []);
});
test("a run that ignores the campaign's days is found", async () => {
  assert.match((await problemsOf(specification, element, built(has(CAMPAIGNS), open))).join("\n"), /with campaign not good enough: schedule of campaign open-day was changed/);
});
test("a run that dates a cancelled campaign is found", async () => {
  assert.match((await problemsOf(specification, element, built(both(has(CAMPAIGNS), ready), (f) => f.records.get(CAMPAIGNS) ?? []))).join("\n"), /with campaign taken back: schedule of campaign open-day was changed/);
});
test("a run that never looks at a changed campaign again is found", async () => {
  const deaf = built(both(has(CAMPAIGNS), ready), (f) => open(f).filter((r) => r.value["schedule"] === undefined));
  assert.match((await problemsOf(specification, element, deaf)).join("\n"), /after campaign changed: campaign open-day: schedule is/);
});
test("the activity as it is today is found, and so is an element that does not name the record", async () => {
  const today = (await problemsOf(specification, e3_2_6_1, built({ says: "the activity is written", reads: [], holds: () => false }, open))).join("\n");
  assert.match(today, /the element does not name campaign among its outputs/);
  assert.match(today, /with every input in order: campaign open-day: schedule is undefined/);
  assert.match(today, /with campaign missing: the run does not say it waits for campaign/);
});
