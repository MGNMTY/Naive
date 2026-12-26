// Which faults and which software call for work, and what becomes of work nothing calls for any more. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { keepingInRepair } from "./parts.ts";

const factsWith = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

const work = keepingInRepair[1].parts[Handoff.id]!, request = keepingInRepair[1].parts[ChangeRequest.id]!;
const shop = rec("shop", { venture: "test-business", kind: "application", owner: "keeper" }), bug = (id: string, severity: string, status = "open"): Rec => rec(id, { severity, status });

test("each open fault is a repair, the most harmful first, with the customers it troubles, and one being mended still is", () => {
  const bugs = [bug("small", "P3"), bug("bad", "P0")], begun = bug("begun", "P1", "in-progress"), cases = [rec("told", { bug: "bad" }), rec("asked")];
  const items = work.items(readOf({ [Bug.id]: bugs, [ConfigurationItem.id]: [shop, rec("laptop", { kind: "device", owner: "office" })], [SupportCase.id]: cases }), factsWith([Bug, [...bugs, begun, bug("closed", "P0", "wont-fix")]]));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, SupportCase.id), i.settled!["role"]]), [["repair-bad", ["shop"], ["told"], "keeper"], ["repair-begun", ["shop"], [], "keeper"], ["repair-small", ["shop"], [], "keeper"]]);
});

test("software whose maker stops mending it within ninety days is brought up to date, unless it is to be switched off", () => {
  const ending = (id: string, day: string, more: Rec["value"] = {}): Rec => rec(id, { kind: "application", owner: "keeper", support_ends: day, ...more });
  const items = work.items(readOf({ [ConfigurationItem.id]: [ending("soon", "2026-05-31"), ending("later", "2026-06-01"), ending("leaving", "2026-04-01", { planned_retirement: { on: "2026-04-01" } }), ending("gone", "2026-04-01", { status: "retired" })] }), factsWith());
  assert.deepEqual(items.map((i) => i.about), ["update-soon-2026-05-31"]);
});

test("where more than one role looks after the software, the work goes to one of them", () => {
  const [item] = work.items(readOf({ [Bug.id]: [bug("bad", "P0")], [ConfigurationItem.id]: [shop, rec("till", { kind: "application", owner: "cashier" })] }), factsWith());
  assert.equal(item!.settled!["role"], undefined);
  assert.equal(work.refuse!({ role: "cashier" }, item!), null);
  assert.match(work.refuse!({ role: "somebody" }, item!) ?? "", /keeper, cashier/);
});

test("with no software in use no repair is handed out, and one that was handed out is stopped by whoever held it", () => {
  const open = [bug("bad", "P0")], all = readOf({ [Bug.id]: open });
  assert.deepEqual(work.items(all, factsWith([Bug, open])), []);
  const held = rec("repair-bad", { status: "draft", role: "keeper", venture: "test-business", attempts: 1 });
  assert.deepEqual(work.items(all, factsWith([Bug, open], [Handoff, [held]])).map((i) => i.settled), [{ venture: "test-business", brief: "repair-bad.md", attempts: 1, role: "keeper" }]);
});

test("a request is urgent when people can't work, goes forward when the work is done, and is taken back when the fault was none", () => {
  const read = readOf({ [Bug.id]: [bug("bad", "P0"), bug("small", "P3")], [ConfigurationItem.id]: [shop] }), draft = (id: string): Rec => rec(id, { status: "draft", type: "normal", configuration_items: ["shop"] });
  const f = factsWith([Bug, [bug("none", "P1", "wont-fix"), bug("mended", "P1", "fixed")]], [Handoff, [rec("repair-small", { status: "done" }), rec("repair-mended", { status: "done" }), rec("repair-none", { status: "draft" })]], [ChangeRequest, [draft("put-repair-none-into-use"), draft("put-repair-mended-into-use")]]);
  assert.deepEqual(request.items(read, f).map((i) => [i.about, i.settled!["type"], i.settled!["status"]]), [["put-repair-bad-into-use", "emergency", undefined], ["put-repair-small-into-use", "normal", "submitted"], ["put-repair-none-into-use", "normal", "cancelled"], ["put-repair-mended-into-use", "normal", "submitted"]]);
});
