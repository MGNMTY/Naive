// Which records the work of 8.5.3's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { limitsOfSystems, partsToUseAgain } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

test("a limit is looked up for each system that carries work and stays, from its own charge and from promises made", () => {
  const read = readOf({
    [ConfigurationItem.id]: [rec("mail", { kind: "application", connection: "post" }), rec("library", { kind: "dependency" }), rec("leaving", { kind: "application", planned_retirement: { on: "2026-11-01" } }), rec("gone", { kind: "application", status: "retired" })],
    [SpendRegister.id]: [rec("post-plan", { connection: "post" }), rec("bank-plan", { connection: "bank" }), rec("unlinked")],
    [ServiceLevel.id]: [rec("promised", { status: "approved" }), rec("being-written", { status: "draft" })],
  });
  const items = limitsOfSystems[1].parts[ConfigurationItem.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, SpendRegister.id), linksTo(i, ServiceLevel.id)]), [["mail", ["post-plan", "unlinked"], ["promised"]]]);
});

test("a part to use again is offered to each open question about getting software, and to no other", () => {
  const read = readOf({
    [DecisionRecord.id]: [
      rec("build-or-buy-a", { candidates: [{ id: "build", label: "Build it" }, { id: "buy", label: "Buy it" }] }), rec("asked-by-a-person"),
      rec("future-of-mail", { candidates: [{ id: "keep", label: "Keep it" }, { id: "move", label: "Move to something we buy" }] }), rec("approach-to-x", { decides: { record: "project" } }),
    ],
    [ConfigurationItem.id]: [rec("mail"), rec("leaving", { planned_retirement: { on: "2026-11-01" } })], [Requirement.id]: [rec("a"), rec("b")],
  });
  const items = partsToUseAgain[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, Requirement.id)]), [["build-or-buy-a", ["mail"], ["a"]], ["asked-by-a-person", ["mail"], ["a", "b"]]]);
  const refuse = partsToUseAgain[1].parts[DecisionRecord.id]!.refuse!;
  assert.equal(refuse({ candidates: [{ evidence: ["mail", "a"] }] }, items[0]!), null);
  assert.match(refuse({ candidates: [{ evidence: ["a"] }] }, items[0]!) ?? "", /names the part/);
});

test("with no part to use again, no question gets an idea", () => {
  assert.deepEqual(partsToUseAgain[1].parts[DecisionRecord.id]!.items(readOf({ [DecisionRecord.id]: [rec("build-or-buy-a")] }), none), []);
});
