// The business process and the postmortem (APQC 13.1 and 13.3.3): every move each may make, written out here by hand,
// and every pair of states it may not. The router's side, two people at once and a process that dies halfway are in
// interfaces/tests/capabilities-door-test.ts.
//
//   node packages/naive/src/engine/kinds/capabilities-kinds-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { draft as draftPostmortem } from "../generators/postmortem.ts";
import { draft as draftProcess } from "../generators/process.ts";
import { ask, at, holds } from "./every-pair.ts";

test("a process is adopted and retired by a person, and Naive may drop a draft", () => holds("process", [
  "draft > active", "draft > retired!", "active > retired",
]));

test("a postmortem is reviewed, sent back and closed by a person, and closed is final", () => holds("postmortem", [
  "draft > reviewed", "reviewed > draft", "reviewed > closed",
]));

test("Naive's own code writes the first draft of each, and neither adopts nor reviews one", () => {
  for (const [kind, further] of [["process", "active"], ["postmortem", "reviewed"], ["postmortem", "closed"]] as const) {
    assert.equal(ask(kind, null, at(kind, "draft"), "code").then, "pass");
    assert.equal(ask(kind, null, at(kind, "draft"), "agent").then, "hold");
    assert.equal(ask(kind, null, at(kind, further), "code").then, "hold", `${kind} written ${further} at once`);
    assert.equal(ask(kind, null, at(kind, further), "person").then, "pass", `${kind} written ${further} by a person`);
  }
});

test("the steps of an adopted process do not change under an agent's hand, and those of a draft may", () => {
  const was = { id: "p", status: "active", steps: [{ id: "1", do: "Call" }] }, now = { ...was, steps: [{ id: "1", do: "Write" }] };
  const answer = ask("process", was, now, "agent");
  assert.equal(answer.then, "hold");
  assert.match("why" in answer ? answer.why : "", /change to steps waits for a person/);
  assert.equal(ask("process", { ...was, status: "draft" }, { ...now, status: "draft" }, "agent").then, "pass");
});

test("a status the kind does not know is refused, on the record that stands and on the one being written", () => {
  for (const kind of ["process", "postmortem"]) {
    assert.equal(ask(kind, { id: "r-1", status: "approved" }, at(kind, "draft"), "person").then, "refuse");
    assert.equal(ask(kind, at(kind, "draft"), { id: "r-1", status: "approved" }, "person").then, "refuse");
  }
});

test("what the generators draft starts at a state Naive's own code may write", () => {
  const p = draftProcess({ name: "Onboard a client", purpose: "A client starts well", owner: "founder", trigger: "a signed order" });
  const m = draftPostmortem({ title: "Lost mail", date: "2026-12-20", trigger: "customer-visible-failure", summary: "A mail was lost", contributing_causes: ["No retry"] });
  assert.deepEqual([p.ok, p.draft?.status, m.ok, m.draft?.status], [true, "draft", true, "draft"]);
  assert.equal(ask("process", null, p.draft, "code").then, "pass");
  assert.equal(ask("postmortem", null, m.draft, "code").then, "pass");
});
