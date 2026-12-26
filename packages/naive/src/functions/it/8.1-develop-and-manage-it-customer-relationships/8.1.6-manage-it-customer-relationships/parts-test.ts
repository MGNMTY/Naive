// Which records the work of 8.1.6's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { briefings, needsOfGroups, ranked, standingTalk } from "./parts.ts";

const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
/** What an activity reads and the business as code sees it, from the same test records. */
const business = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly [Read, Facts] => [
  (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [],
  { today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() },
];
const linksTo = (item: Item | undefined, type: RecordHandle): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));

test("one standing talk is asked for, and none while only the founder uses the services", () => {
  const items = (groups: readonly string[]) => standingTalk[1].parts[Process.id]!.items(...business([Service, [rec("mail", { user_groups: groups }), rec("notes", { user_groups: ["founder"] })]], [ServiceRequest, [rec("one", { requested_by: "test-group" }), rec("names-nobody")]]));
  assert.deepEqual(items(["founder", "test-group"]).map((i) => [i.about, linksTo(i, Service), linksTo(i, ServiceRequest)]), [["talks-between-it-and-the-groups-that-use-it", ["mail"], ["one"]]]);
  assert.deepEqual(items(["founder"]), []);
});

test("a need is due for each group's aim, with only the work for that aim, and none for an aim of IT itself", () => {
  const items = needsOfGroups[1].parts[Requirement.id]!.items(...business(
    [Goal, [rec("sell-more"), rec("answer-sooner"), rec("systems-aim-for-a"), rec("reached", { status: "met" })]],
    [StrategicInitiative, [rec("one", { serves: ["sell-more"] }), rec("stopped", { serves: ["sell-more"], status: "dropped" }), rec("names-none")]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, StrategicInitiative)]), [["systems-for-group-goal-sell-more", ["one"]], ["systems-for-group-goal-answer-sooner", []]]);
});

test("each requirement on the systems is weighed by its own goal, and what its writer said about testing it stays", () => {
  const items = ranked[1].parts[Requirement.id]!.items(...business(
    [Requirement, [rec("one", { derives_from: ["a"], verified_by: { kind: "person" } }), rec("two", { derives_from: ["b"] }), rec("dropped", { derives_from: ["a"], status: "deleted" }), rec("of-another-function", { derives_from: ["a"], constrains: ["finance"] })]],
    [Goal, [rec("a"), rec("b")]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Goal), i.settled]), [["one", ["a"], { verified_by: { kind: "person" } }], ["two", ["b"], undefined]]);
});

test("one briefing a month is due once somebody besides the founder is there to read it, and only for readers inside", () => {
  const part = briefings[1].parts[Artifact.id]!, items = (...groups: readonly string[]) => part.items(...business(
    [Service, [rec("mail", { user_groups: groups }), rec("shop", { kind: "customer-facing", user_groups: ["test-customers"] }), rec("planned", { status: "proposed" })]],
    [Goal, [rec("sell-more"), rec("systems-aim-for-a")]], [Project, [rec("new-list", { kind: "it" }), rec("fit-out", { kind: "fit-out" })]],
  ));
  const [item] = items("founder", "test-group");
  assert.deepEqual([item?.about, linksTo(item, Service), linksTo(item, Goal), linksTo(item, Project)], ["it-briefing-2026-03", ["mail", "shop"], ["systems-aim-for-a"], ["new-list"]]);
  assert.deepEqual((item?.settled?.["built_from"] as readonly { readonly record: string }[]).map((x) => x.record), ["mail", "shop", "systems-aim-for-a", "new-list"]);
  assert.deepEqual(items("founder"), []);
  assert.deepEqual([part.refuse!({ audience: ["team", "employee"] }, item!), part.refuse!({ audience: ["team", "customer"] }, item!)?.startsWith("audience names customer")], [null, true]);
});
