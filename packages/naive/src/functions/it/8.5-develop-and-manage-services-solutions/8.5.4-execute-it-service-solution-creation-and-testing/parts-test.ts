// Which pieces of work a version is cut into, and when the request to put it into use goes forward. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { makingAVersion } from "./parts.ts";

const factsWith = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

const work = makingAVersion[1].parts[Handoff.id]!, request = makingAVersion[1].parts[ChangeRequest.id]!;
const one = rec("one", { venture: "test-business", status: "committed", includes: [{ kind: "requirement", id: "pay" }, { kind: "capability", id: "search" }] });
const read = readOf({ [VersionScope.id]: [one], [Requirement.id]: [rec("pay"), rec("find"), rec("limit-money"), rec("old", { status: "retired" }), rec("office", { constrains: "people" })], [InstructionFile.id]: [rec("standards", { path: "docs/standards.md" })] });

test("each line of a version is a piece of work, with the need it names, or every need of the systems where it names something the product can do", () => {
  const items = work.items(read, factsWith([VersionScope, [one]]));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Requirement.id)]), [["build-one-pay", ["pay"]], ["build-one-search", ["pay", "find"]]]);
  assert.deepEqual(items[0]!.settled, { venture: "test-business", brief: "build-one-pay.md", attempts: 0, role: "builder", evidence: ["../../evidence/results/build-one-pay.json"], inputs: ["docs/standards.md", "product/versions/one.json", "strategy/requirements/pay.json"] });
});

test("work for a business no input names is not handed out", () => {
  const [item] = work.items(readOf({ [VersionScope.id]: [rec("one", { includes: [{ kind: "requirement", id: "pay" }] })] }), factsWith());
  assert.match(work.refuse!({}, item!) ?? "", /names the business/);
});

test("a piece the version no longer carries is stopped, unless it is done or the version went out, and tries already made are kept", () => {
  const handed = (id: string, status: string): Rec => rec(id, { status, attempts: 2, venture: "test-business" });
  const f = factsWith([VersionScope, [one, rec("two", { status: "superseded" }), rec("three", { status: "shipped" })]], [Handoff, [handed("build-one-gone", "draft"), handed("build-one-finished", "done"), handed("build-two-pay", "in-progress"), handed("build-three-pay", "ready"), handed("repair-x", "draft")]]);
  const stopped = work.items(read, f).slice(2);
  assert.deepEqual(stopped.map((i) => [i.about, i.settled!["attempts"], i.from[0]![1][0]!.value["includes"]]), [["build-one-gone", 2, []], ["build-two-pay", 2, []]]);
});

test("the page a holder reads is written once and points at the record", () => {
  const handoff = rec("build-one-pay"), said = work.yes!(handoff, factsWith(), "test-founder");
  assert.match(String(said["brief_text"]), /operations\/handoffs\/build-one-pay\.json/);
  assert.deepEqual(work.yes!(handoff, factsWith([Handoff, [handoff]]), "test-founder"), {});
});

test("the request goes forward once every piece is done, and is taken back when another version took its place", () => {
  const states = (...done: readonly string[]): readonly unknown[] => request.items(read, factsWith([VersionScope, [one]], [Handoff, done.map((id) => rec(id, { status: "done" }))])).map((i) => i.settled!["status"]);
  assert.deepEqual(states("build-one-pay"), [undefined]);
  assert.deepEqual(states("build-one-pay", "build-one-search"), ["submitted"]);
  const f = factsWith([VersionScope, [one, rec("two", { status: "superseded" }), rec("zero", { status: "superseded" })]], [ChangeRequest, [rec("put-version-two-into-use", { status: "draft" }), rec("put-version-zero-into-use", { status: "fulfilled" })]]);
  assert.deepEqual(request.items(read, f).map((i) => [i.about, i.settled!["status"]]), [["put-version-one-into-use", undefined], ["put-version-two-into-use", "cancelled"]]);
});
