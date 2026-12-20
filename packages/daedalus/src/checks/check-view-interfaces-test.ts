// Breaks each built rule of check-view-interfaces.ts on in-memory views, and runs it on the repository (EE-379, EE-407).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkViewInterfaces, compareLinks, edgesOf, linksOf, lowerList, ruleFindings, targetOf, unlinkedOf, type Face, type ViewInterface } from "./check-view-interfaces.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";

const face = (id: string, text = "", iface: ViewInterface | null = null, kinds: readonly string[] = []): Face => ({
  view: { id, folder: `${id.replace(".", "-")}-x`, file: `docs/master/${id.replace(".", "-")}-x/README.md`, text },
  kinds: new Set(kinds),
  iface,
});
const link = (id: string): string => `[it](../${id.replace(".", "-")}-x/README.md)`;
const uses = (view: string, ...members: string[]): ViewInterface => ({ view, uses: members.map((member) => ({ member, why: "needed" })) });

test("a member names its view: <view>:<kind>[.<part>] or <view>#<request id>", () => {
  assert.equal(targetOf("B8:request.kind"), "B8");
  assert.equal(targetOf("C2.1:goal.event.decide"), "C2.1");
  assert.equal(targetOf("B9#R1"), "B9");
  assert.equal(targetOf("B8"), null);
  assert.equal(targetOf("request.kind"), null);
});
test("rule 1: a use of a published kind passes; an unknown view, an unpublished kind, a self use or a malformed member fails", () => {
  const b8 = face("B8", "", null, ["request"]);
  assert.deepEqual(ruleFindings([face("B6", "", uses("B6", "B8:request.kind")), b8]), []);
  for (const bad of ["Z9:request", "B8:nope", "B6:decision", "request"]) {
    const out = ruleFindings([face("B6", "", uses("B6", bad), ["decision"]), b8]);
    assert.equal(out.length, 1, bad);
    assert.match(out[0]!, /rule 1/);
  }
});
test("rule 1 and rule 4: a use of a request needs it filed in the target and still requested or approved", () => {
  const target = (status: "requested" | "approved" | "rejected" | "withdrawn"): Face =>
    face("B9", "", { view: "B9", requests: [{ id: "R1", raised_by: "B6", asks: "a kind", status, answered_by: "cmsg_01abc" }] });
  for (const ok of ["requested", "approved"] as const) assert.deepEqual(ruleFindings([face("B6", "", uses("B6", "B9#R1")), target(ok)]), []);
  for (const gone of ["rejected", "withdrawn"] as const) {
    const out = ruleFindings([face("B6", "", uses("B6", "B9#R1")), target(gone)]);
    assert.equal(out.length, 1);
    assert.match(out[0]!, /rule 4/);
  }
  assert.match(ruleFindings([face("B6", "", uses("B6", "B9#R2")), target("approved")])[0]!, /rule 1/);
});
test("rule 3: a request that left requested names answered_by, a person's message id", () => {
  const filed = (answered_by?: string): Face[] => [face("B6"), face("B9", "", { view: "B9", requests: [{ id: "R1", raised_by: "B6", asks: "a kind", status: "approved", ...(answered_by ? { answered_by } : {}) }] })];
  assert.deepEqual(ruleFindings(filed("cmsg_01abc")), []);
  assert.match(ruleFindings(filed())[0]!, /rule 3/);
  assert.match(ruleFindings(filed("Torian said so"))[0]!, /rule 3/);
});
test("a file in the wrong folder, a bad pin, or a request raised by no view fails", () => {
  assert.equal(ruleFindings([face("B6", "", uses("B7"))]).length, 1);
  const pinned: ViewInterface = { view: "B6", uses: [{ member: "B8:request", pin: "nothex", why: "x" }] };
  assert.equal(ruleFindings([face("B6", "", pinned), face("B8", "", null, ["request"])]).length, 1);
  assert.equal(ruleFindings([face("B9", "", { view: "B9", requests: [{ id: "R1", raised_by: "Z1", asks: "x", status: "requested" }] })]).length, 1);
});
test("edges: each use, and each request raised in another view, is an edge from the user to the target", () => {
  const faces = [face("B6", "", uses("B6", "B8:request.kind")), face("B8", "", null, ["request"]), face("B9", "", { view: "B9", requests: [{ id: "R1", raised_by: "B6", asks: "x", status: "requested" }] })];
  assert.deepEqual(edgesOf(faces), [{ from: "B6", to: "B8", member: "B8:request.kind" }, { from: "B6", to: "B9", member: "B9#R1" }]);
});
test("rule 5: a README link to another view needs an edge; links into the D group and to itself are exempt", () => {
  const text = `${link("B8")} ${link("B9")} ${link("D13")} ${link("B6")} ${link("C2.1")}`;
  assert.deepEqual([...linksOf([face("B6", text)]).get("B6")!].sort(), ["B8", "B9", "C2.1"]);
  const faces = [face("B6", text, uses("B6", "B8:request")), face("B8", "", null, ["request"]), face("B9"), face("C2.1"), face("D13")];
  assert.deepEqual(unlinkedOf(faces), { B6: ["B9", "C2.1"] });
});
test("rule 5's list only shrinks: an unlisted link fails, a listed link now declared fails until --fix, --fix never adds", () => {
  assert.equal(compareLinks({ B6: ["B9"] }, { unlinked: {} }).length, 1);
  assert.deepEqual(compareLinks({ B6: ["B9"] }, { unlinked: { B6: ["B9"] } }), []);
  const stale = compareLinks({}, { unlinked: { B6: ["B9"] } });
  assert.equal(stale.length, 1);
  assert.match(stale[0]!, /lower/);
  assert.deepEqual(lowerList({ B6: ["B9"], C1: ["B1"] }, { says: "x", unlinked: { B6: ["B9", "B8"] } }), { says: "x", unlinked: { B6: ["B9"] } });
});
test("daedalus views: members, rules 1/3/4, and rule 5 for views with interface.json are enforced", () => {
  assert.equal(targetOf("daedalus/driving-ports:port.kind"), "daedalus/driving-ports");
  assert.equal(targetOf("daedalus/rule-registry#R1"), "daedalus/rule-registry");
  const daedFace = (name: string, text = "", iface: ViewInterface | null = null, kinds: readonly string[] = []): Face => ({
    view: { id: `daedalus/${name}`, folder: `daedalus/${name}`, file: `docs/master/daedalus/${name}/README.md`, text },
    kinds: new Set(kinds),
    iface,
  });
  const target = daedFace("driving-ports", "", null, ["port"]);
  const ok = daedFace("consumer-readiness", "[p](../driving-ports/README.md)", uses("daedalus/consumer-readiness", "daedalus/driving-ports:port"));
  const bad = daedFace("consumer-readiness", "", uses("daedalus/consumer-readiness", "daedalus/driving-ports:missing"));
  assert.deepEqual(ruleFindings([ok, target]), []);
  assert.equal(ruleFindings([bad, target]).length, 1);
  assert.match(ruleFindings([bad, target])[0]!, /rule 1/);
  // Rule 5 checks intra-Daedalus links once a Daedalus view declares interface.json, and skips views without one.
  const declared = daedFace("consumer-readiness", "[p](../driving-ports/README.md)", { view: "daedalus/consumer-readiness" });
  const undeclared = daedFace("rule-registry", "[p](../driving-ports/README.md)", null);
  assert.deepEqual(unlinkedOf([declared, undeclared, target]), { "daedalus/consumer-readiness": ["daedalus/driving-ports"] });
});
test("the repository: every A-D and daedalus view is read, every edge resolves, and the list holds", async () => {
  const r = await runMain(checkViewInterfaces());
  assert.ok(r);
  assert.ok(r.views >= 68);
  assert.deepEqual(r.errors, []);
});
