// Which records the work of 8.5.2's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { approaches, goes, howLongSystemsStay, whatServicesAreMadeOf } from "./parts.ts";

const factsWith = (decisions: readonly Rec[] = []): Facts => ({ today: "2026-03-02", records: new Map([[placeOf(DecisionRecord), decisions]]), met: new Set(), verdicts: new Map() });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

test("each service in the catalog is held against its own parts and the outside systems that are connected", () => {
  const read = readOf({
    [Service.id]: [rec("mail", { connections: ["post"] }), rec("shop"), rec("old", { status: "retired" })],
    [ConfigurationItem.id]: [rec("mail-part", { services: ["mail"] }), rec("unknown-part"), rec("gone", { status: "retired", services: ["mail"] })],
    [Connection.id]: [rec("post", { status: "connected" }), rec("bank", { status: "connected" }), rec("cut-off", { status: "revoked" })],
  });
  const items = whatServicesAreMadeOf[1].parts[Service.id]!.items(read, factsWith());
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, Connection.id)]), [["mail", ["mail-part", "unknown-part"], ["post"]], ["shop", ["unknown-part"], ["post", "bank"]]]);
});

test("an approach is asked for each project that may bring a solution, against the plan of money in force", () => {
  const read = readOf({
    [Project.id]: [rec("a", { kind: "it" }), rec("b"), rec("office", { kind: "fit-out" }), rec("ended", { status: "completed" })],
    [Budget.id]: [rec("last-year", { scenario: "base", start: "2025-01", end: "2025-12" }), rec("this-year", { scenario: "base", start: "2026-01", end: "2026-12" }), rec("if-it-goes-badly", { scenario: "downside", start: "2026-01", end: "2026-12" })],
  });
  const items = approaches[1].parts[DecisionRecord.id]!.items(read, factsWith());
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Project.id), linksTo(i, Budget.id)]), [["approach-to-a", ["a"], ["this-year"]], ["approach-to-b", ["b"], ["this-year"]]]);
});

test("a project gets its days only once somebody has said which way it is done", () => {
  const read = readOf({ [Project.id]: [rec("a"), rec("b"), rec("c")] });
  const items = approaches[1].parts[Project.id]!.items(read, factsWith([rec("approach-to-a", { answer: "all-at-once" }), rec("approach-to-b", { answer: null })]));
  assert.deepEqual(items.map((i) => i.about), ["a"]);
});

test("the question of how long a system stays is put only where something forces it", () => {
  const known = { version: "1.0.0", services: ["mail"] };
  const read = readOf({
    [ConfigurationItem.id]: [
      rec("maker-stops", { ...known, support_ends: "2026-12-31", connection: "x" }), rec("maker-goes-on", { ...known, support_ends: "2029-12-31", connection: "x" }), rec("renews", { ...known, connection: "bank" }), rec("nobody-knows", { connection: "x" }),
      rec("settled", { ...known, support_ends: "2026-12-31", planned_retirement: { on: "2026-11-01" }, connection: "x" }), rec("gone", { support_ends: "2026-01-01", status: "retired" }),
    ],
    [SpendRegister.id]: [rec("bank-plan", { connection: "bank", cadence: "annual", renewal_date: "2026-03-20" }), rec("each-month", { connection: "x", cadence: "monthly", renewal_date: "2026-03-20" })],
  });
  const items = howLongSystemsStay[1].parts[DecisionRecord.id]!.items(read, factsWith());
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, SpendRegister.id)]), [["future-of-system-maker-stops", ["each-month"]], ["future-of-system-renews", ["bank-plan"]], ["future-of-system-nobody-knows", ["each-month"]]]);
});

test("only a system whose answer is that it goes gets a last day", () => {
  const candidates = [{ id: "way-one", label: "Keep it to a named day" }, { id: "way-two", label: "Move to something else" }];
  assert.deepEqual(["way-one", "way-two", "Keep it for now", "Stop using it", null].map((answer) => goes(rec("d", { candidates, answer }))), [false, true, false, true, false]);
  const read = readOf({ [ConfigurationItem.id]: [rec("a"), rec("b"), rec("c")] });
  const items = howLongSystemsStay[1].parts[ConfigurationItem.id]!.items(read, factsWith([rec("future-of-system-a", { candidates, answer: "way-two" }), rec("future-of-system-b", { candidates, answer: "way-one" })]));
  assert.deepEqual(items.map((i) => i.about), ["a"]);
});
