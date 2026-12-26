// Which records the work of 8.3.4's activity calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { losses } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const shown = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("each service in use is judged beside the systems that stop with it and the outages it had", () => {
  const items = losses[1].parts[Service.id]!.items(readOf({
    [Service.id]: [rec("shop", { status: "active" }), rec("mail"), rec("planned", { status: "proposed" }), rec("old", { status: "retired" })],
    [ConfigurationItem.id]: [rec("server", { services: ["shop"] }), rec("site", { depends_on: ["server"] }), rec("page", { depends_on: ["site", "page"] }), rec("inbox", { services: ["mail"] }), rec("tied-to-nothing")],
    [Incident.id]: [rec("felt", { services: ["shop"], impact: "test value" }), rec("unsaid", { services: ["shop"] }), rec("no-service", { impact: "test value" })],
  }), none);
  assert.deepEqual(items.map((i) => [i.about, shown(i, ConfigurationItem.id), shown(i, Incident.id)]), [["shop", ["server", "site", "page"], ["felt"]], ["mail", ["inbox"], []]]);
});
