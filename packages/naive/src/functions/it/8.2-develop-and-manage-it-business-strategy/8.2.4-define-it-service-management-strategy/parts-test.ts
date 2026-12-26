// Which records the work of 8.2.4's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { helpWithServices, serviceCatalog, serviceFramework, serviceGoals, serviceRequirements, serviceRollout } from "./parts.ts";

type Placed = readonly (readonly [RecordHandle, readonly Rec[]])[];
const facts = (all: Placed): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Placed): Read => (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [];
const linksTo = (item: Item, type: RecordHandle): readonly string[] => item.from.filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));
const ids = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

test("each kind of service in use gets one goal, with the incidents that hit it", () => {
  const all: Placed = [[Service, [rec("shop", { kind: "customer-facing" }), rec("mail", { kind: "internal" }), rec("files", { kind: "internal" }), rec("old", { kind: "supporting", status: "retired" })]], [Incident, [rec("mail-down", { services: ["mail"] }), rec("any")]]];
  const items = serviceGoals[1].parts[Goal.id]!.items(readOf(all), facts(all));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Service), linksTo(i, Incident)]), [["run-customer-facing-services", ["shop"], ["any"]], ["run-internal-services", ["mail", "files"], ["mail-down", "any"]]]);
});

test("a requirement is due for each loss, and shows that loss alone", () => {
  const all: Placed = [[Service, [rec("mail", { outage_impact: [{ loss: "first" }, { loss: "second" }] }), rec("planned", { status: "proposed" })]]];
  const items = serviceRequirements[1].parts[Requirement.id]!.items(readOf(all), facts(all));
  assert.deepEqual(ids(items), ["keeps-running-mail", "keeps-running-mail-2"]);
  assert.deepEqual(items[1]!.from[0]![1][0]!.value["outage_impact"], [{ loss: "second" }]);
});

test("the catalog gains what no entry names, and one entry for a system and its charge", () => {
  const all: Placed = [
    [Connection, [rec("chat", { title: "Test chat" }), rec("store", { title: "Test store" }), rec("cut", { status: "revoked" })]],
    [SpendRegister, [rec("chat-bill", { vendor: "test chat", purpose: "test" }), rec("tool-bill", { vendor: "Test tool", purpose: "test" }), rec("ended", { purpose: "test", status: "cancelled" }), rec("unsaid")]],
    [Service, [rec("shop", { connections: ["store"] }), rec("service-on-chat")]],
  ];
  const items = serviceCatalog[1].parts[Service.id]!.items(readOf(all), facts(all));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, SpendRegister)]), [["service-on-chat", ["chat-bill"]], ["service-on-tool-bill", ["tool-bill"]]]);
});

test("a way of ending a service is asked for from the second service on", () => {
  const ways = (n: number): readonly string[] => { const all: Placed = [[Service, ["one", "two"].slice(0, n).map((id) => rec(id))]]; return ids(serviceFramework[1].parts[Process.id]!.items(readOf(all), facts(all))); };
  assert.deepEqual([ways(1), ways(2)], [["bringing-in-a-service"], ["bringing-in-a-service", "ending-a-service"]]);
});

test("the rollout takes in IT's ways of working and no other part's", () => {
  const all: Placed = [[Process, [rec("fix", { functions: ["it"] }), rec("hire", { functions: ["human-capital"] }), rec("unsaid")]], [Goal, [rec("whole", { kind: "venture" }), rec("quick", { kind: "function" })]]];
  const [item] = serviceRollout[1].parts[Project.id]!.items(readOf(all), facts(all));
  assert.deepEqual([linksTo(item!, Process), linksTo(item!, Goal)], [["fix", "unsaid"], ["quick"]]);
});

test("people are brought over only where somebody besides the founder uses a service", () => {
  const change = (services: readonly Rec[]): readonly Item[] => { const all: Placed = [[Service, services]]; return helpWithServices[1].parts[ChangeRequest.id]!.items(readOf(all), facts(all)); };
  assert.deepEqual(change([rec("notes", { users: "The founder alone" })]), []);
  assert.deepEqual(linksTo(change([rec("notes", { users: "The founder" }), rec("mail", { users: "Everybody in the test team" })])[0]!, Service), ["mail"]);
});
