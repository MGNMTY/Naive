// Which records the work of 8.7.6's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { weakSpots, whatGivesWay } from "./parts.ts";

const f: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const about = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const linksTo = (item: Item | undefined, type: string): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("what gives way is asked for the month ahead, while there is still time to act on it", () => {
  const items = (today: string): readonly Item[] => whatGivesWay[1].parts[DecisionRecord.id]!.items(readOf({ [Service.id]: [rec("a"), rec("gone", { status: "retired" })] }), { ...f, today });
  assert.deepEqual(items("2026-12-15").map((i) => [i.about, i.settled?.["due"], linksTo(i, Service.id)]), [["what-gives-way-2027-01", "2026-12-31T17:00:00.000Z", ["a"]]]);
  assert.deepEqual(about(items("2026-01-31")), ["what-gives-way-2026-02"]);
});

test("a finding is asked for a system that is not what was agreed and a tool whose reach nobody wrote down, and for no other", () => {
  const agreed = { baseline: { version: "2", agreed_on: "2026-01-01" } }, reach = { access: { reads: [{ scope: "test value" }], writes: [] } };
  const read = readOf({
    [ConfigurationItem.id]: [rec("behind", { ...agreed, version: "1", connection: "known" }), rec("right", { ...agreed, version: "2" }), rec("unagreed", { version: "1" }), rec("library", { kind: "dependency" }), rec("off", { status: "retired" })],
    [Connection.id]: [rec("known", reach), rec("unknown", { access: { reads: [], writes: [] } })],
    [Policy.id]: [rec("rules", { status: "approved" }), rec("not-yet", { status: "draft" })],
  });
  const items = weakSpots[1].parts[AuditFinding.id]!.items(read, f);
  assert.deepEqual(about(items), ["behind", "unagreed", "reach-of-unknown"]);
  assert.deepEqual(items.map((i) => [linksTo(i, ConfigurationItem.id), linksTo(i, Connection.id), linksTo(i, Policy.id)]), [[["behind"], ["known"], ["rules"]], [["unagreed"], ["known", "unknown"], ["rules"]], [["right", "unagreed"], ["unknown"], ["rules"]]]);
});
