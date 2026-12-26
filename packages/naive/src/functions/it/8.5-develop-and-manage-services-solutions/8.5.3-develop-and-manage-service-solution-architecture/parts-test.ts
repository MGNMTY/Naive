// Which records the work of 8.5.3's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { limitsOfSystems, limitsOfTheBusiness, partsToUseAgain, peopleWhoBuild } from "./parts.ts";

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

const asked = (id: string, value: Rec["value"] = {}): Rec => rec(id, { status: "open", ...value });
const way = (id: string, label: string, evidence: readonly string[] = []): Rec["value"] => ({ id, label, evidence });

test("a part to use again is offered to each open question about getting software, and to no other", () => {
  const read = readOf({
    [DecisionRecord.id]: [
      asked("build-or-buy-a", { candidates: [way("build", "Build it"), way("buy", "Buy it")] }), asked("asked-by-a-person"),
      rec("build-or-buy-b", { status: "decided", candidates: [way("build", "Build it"), way("buy", "Buy it")] }),
      asked("future-of-system-mail", { candidates: [way("keep", "Keep it"), way("move", "Move to something we buy")] }), asked("devices", { candidates: [way("buy", "Buy laptops"), way("rent", "Rent them")] }),
      asked("which-first", { candidates: [way("one", "Mail", ["mail"]), way("two", "Shop")] }), asked("what-gives-way", { options: ["Put it off"] }), asked("approach-to-x", { decides: { record: "project" } }),
    ],
    [ConfigurationItem.id]: [rec("mail"), rec("leaving", { planned_retirement: { on: "2026-11-01" } })], [Requirement.id]: [rec("a"), rec("b")],
  });
  const items = partsToUseAgain[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, Requirement.id)]), [["build-or-buy-a", ["mail"], ["a"]], ["asked-by-a-person", ["mail"], ["a", "b"]]]);
});

test("the work is done only when a way rests on a part that can be used again, whatever other ways are there", () => {
  const { items, refuse, written } = partsToUseAgain[1].parts[DecisionRecord.id]!, others = [way("build", "Build it", ["a"]), way("buy", "Buy it", ["a"])];
  const [item] = items(readOf({ [DecisionRecord.id]: [asked("build-or-buy-a")], [ConfigurationItem.id]: [rec("mail"), rec("gone", { status: "retired" })] }), none);
  assert.equal(written!(rec("build-or-buy-a", { candidates: others }), item!), false);
  assert.equal(written!(rec("build-or-buy-a", { candidates: [...others, way("again", "Use it again", ["gone"])] }), item!), false);
  assert.equal(written!(rec("build-or-buy-a", { candidates: [...others, way("again", "Use it again", ["mail", "a"])] }), item!), true);
  assert.equal(refuse!({ candidates: [way("again", "Use it again", ["mail", "a"])] }, item!), null);
  assert.match(refuse!({ candidates: others }, item!) ?? "", /names the part/);
});

test("with no part to use again, no question gets an idea", () => {
  const gone = rec("mail", { status: "retired" }), read = readOf({ [DecisionRecord.id]: [asked("build-or-buy-a"), asked("build-or-buy-b", { candidates: [way("again", "Use it again", ["mail"])] })], [ConfigurationItem.id]: [gone] });
  assert.deepEqual(partsToUseAgain[1].parts[DecisionRecord.id]!.items(read, none).map((i) => [i.about, linksTo(i, ConfigurationItem.id)]), [["build-or-buy-b", ["mail"]]]);
  assert.deepEqual(partsToUseAgain[1].parts[DecisionRecord.id]!.items(readOf({ [DecisionRecord.id]: [asked("build-or-buy-a")] }), none), []);
});

test("each thing the business will not do is a limit of its own, shown alone, and money is one more", () => {
  const read = readOf({
    [Goal.id]: [rec("goal"), rec("reached", { status: "met" })], [Constraints.id]: [rec("constraints", { must_not: [{ id: "x", statement: "first test value" }, { id: "y", statement: "second test value" }] })],
    [Budget.id]: [rec("plan", { scenario: "base", start: "2026-01", end: "2026-12" }), rec("next", { scenario: "base", start: "2027-01", end: "2027-12" })],
  });
  const items = limitsOfTheBusiness[1].parts[Requirement.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Goal.id), linksTo(i, Budget.id)]), [["limit-x", ["goal"], []], ["limit-y", ["goal"], []], ["limit-on-money", ["goal"], ["plan"]]]);
  assert.doesNotMatch(JSON.stringify(items[0]!.from), /second test value/);
});

test("each person beside the founder who holds a role gets an entry, with only their own role and leaves", () => {
  const role = (id: string, occupant: string, status = "filled"): Rec["value"] => ({ id, occupant, status, needed_by: "scale" });
  const read = readOf({
    [TeamPlan.id]: [rec("team-plan", { roles: [role("founder", "person"), role("builder", "agent"), role("designer", "person"), role("tester", "person", "open")] })],
    [ArchitecturePrinciple.id]: [rec("rule")], [PolicyException.id]: [rec("theirs", { requested_by: "designer" }), rec("another", { requested_by: "builder" }), rec("nobody-named")],
  });
  const items = peopleWhoBuild[1].parts[ProjectStakeholderRegister.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, PolicyException.id)]), [["builds-on-our-systems-designer", ["theirs"]]]);
  assert.doesNotMatch(JSON.stringify(items[0]!.from), /founder|builder|tester/);
});

test("a limit nothing sets any more and somebody the team plan no longer has are worked on once more, and a dropped one is not", () => {
  const f = (type: string, ...rs: readonly Rec[]): Facts => ({ ...none, records: new Map([[type, rs]]) });
  const limits = limitsOfTheBusiness[1].parts[Requirement.id]!.items(readOf({ [Goal.id]: [rec("goal")] }), f(placeOf(Requirement), rec("limit-x"), rec("limit-y", { status: "deleted" }), rec("a-need")));
  assert.deepEqual(limits.map((i) => [i.about, linksTo(i, Goal.id), linksTo(i, Constraints.id)]), [["limit-x", ["goal"], []]]);
  const people = peopleWhoBuild[1].parts[ProjectStakeholderRegister.id]!.items(readOf({ [ArchitecturePrinciple.id]: [rec("rule")] }), f(placeOf(ProjectStakeholderRegister), rec("builds-on-our-systems-designer"), rec("another-list")));
  assert.deepEqual(people.map((i) => [i.about, linksTo(i, TeamPlan.id)]), [["builds-on-our-systems-designer", []]]);
});
