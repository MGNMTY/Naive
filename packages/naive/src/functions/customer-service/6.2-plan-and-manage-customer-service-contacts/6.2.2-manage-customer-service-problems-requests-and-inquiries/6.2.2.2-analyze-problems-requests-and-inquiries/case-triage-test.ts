// Tests for case triage, activity 6.2.2.2 (EE-258): the request asks severity, reason, what the case concerns, each
// candidate case, each escalation rule and the route; decideCase sets a field only from a sure label, leaves the rest for
// a person, and sends an escalation rule that is not a clear no to a person. Then the real program of 6.2.2 runs on an
// temporary business with a stand-in judge: a sure case is written through the door (a stand-in here), an escalation waits on a person, and
// with no judge nothing is written and the case waits on a person.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/6.2.2.2-analyze-problems-requests-and-inquiries/case-triage-test.ts

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { JudgeFake } from "../../../../../core/effect/host.ts";
import { useRouter, type RouterArgs } from "../../../../../core/effect/router-port.ts";
import { requestErrors, type JudgeAnswer, type JudgeRequest } from "../../../../../core/judge-protocol.ts";
import { programLayer, runProgram, type WaitAnswer } from "../../../../../engine/program/run.ts";
import type { SupportCase } from "../../../../../records/types/records.d.ts";
import { program } from "../program.ts";
import { caseRequest, contextOf, decideCase, DEFAULT_REASONS, type CaseContext } from "./case-triage.ts";

let fails = 0;
const ok = (name: string, cond: boolean, detail?: unknown) => { console.log(`${cond ? "pass" : "FAIL"}  ${name}`); if (!cond) { fails++; if (detail !== undefined) console.log(JSON.stringify(detail, null, 2)); } };

const c: SupportCase = { id: "c3", opened: "2026-11-27T10:00:00Z", channel: "email", kind: "problem", customer: "ana-cafe", summary: "The weekend reorder draft is empty again", status: "new" };
const ctx: CaseContext = {
  reasons: { "reorder-drafts": "reorder drafts", billing: "billing" }, reasons_from: "policy",
  capabilities: [{ id: "reorder-draft", name: "Reorder draft", summary: "Drafts the weekly reorder" }],
  bugs: [{ id: "empty-draft", title: "The weekend reorder draft comes back empty", capability: "reorder-draft" }],
  cases: [
    { id: "c1", summary: "The weekend reorder draft is empty", customer: "ana-cafe", status: "resolved" },
    { id: "c2", summary: "Invoice shows the wrong plan", customer: "bo-bakery", status: "open" },
    { id: "c0", summary: "Unrelated thanks", customer: "cy", status: "closed" },
  ],
  escalate_when: ["complaint", "legal-threat"],
};

// --- request ---
const req = caseRequest(c, ctx);
const q = req.questions;
ok("the request is one the judge protocol carries", requestErrors(req).length === 0, requestErrors(req));
ok("severity is a Score of four levels on the bug scale", q.severity?.type === "score" && (q.severity as { criteria: unknown[] }).criteria.length === 4);
ok("the reason is a Choice over the policy's reasons", q.reason?.type === "choice" && Object.keys((q.reason as { criteria: object }).criteria).join() === "reorder-drafts,billing");
ok("what it concerns is a Choice over capabilities, open bugs and none", Object.keys((q.concerns as { criteria: object }).criteria).join() === "capability:reorder-draft,bug:empty-draft,none");
ok("a same, related or different Choice for the same customer's case and an open case that shares terms, none for an unrelated closed one",
  "earlier-case:c1" in q && !("earlier-case:c0" in q) && Object.keys((q["earlier-case:c1"] as { criteria: object }).criteria).join() === "same issue,related,different", Object.keys(q));
ok("one escalation Noul per policy rule, and the route Choice", q["escalate:complaint"]?.type === "noul" && q["escalate:legal-threat"]?.type === "noul" && q.route?.type === "choice");
ok("the customer's id is never sent", !JSON.stringify(req.state).includes("ana-cafe") && !JSON.stringify(req.state).includes("bo-bakery"));

// --- decide ---
const choice = (choice: string, confidence = 0.9): JudgeAnswer => ({ type: "choice", choice, confidence });
const sure: Record<string, JudgeAnswer> = {
  severity: { type: "score", score: 2, confidence: 0.85 }, reason: choice("reorder-drafts"), concerns: choice("bug:empty-draft"), route: choice("defect"),
  "earlier-case:c1": choice("same issue", 0.92), "escalate:complaint": { type: "noul", noul: 0.05 }, "escalate:legal-threat": { type: "noul", noul: 0.02 },
};
const d = decideCase(c, sure, ctx);
ok("sure labels set the reason, severity, bug and repeat_of on the proposed record", d.proposed.reason === "reorder-drafts" && d.proposed.severity === "P1" && d.proposed.bug === "empty-draft" && d.proposed.repeat_of === "c1", d.proposed);
ok("it lists what changed and leaves the input case untouched", d.changed.sort().join() === "bug,reason,repeat_of,severity" && c.reason === undefined);
ok("the route is read, and clear no escalation answers send nothing to a person", d.route === "defect" && d.escalate.length === 0 && !d.toPerson && d.left.length === 0);
const cap = decideCase(c, { ...sure, concerns: choice("capability:reorder-draft") }, ctx);
ok("a capability answer sets capability and no bug", cap.proposed.capability === "reorder-draft" && cap.proposed.bug === undefined);
const low = decideCase(c, { ...sure, reason: choice("billing", 0.5), route: choice("buying interest", 0.6) }, ctx);
ok("a Choice below the yes line sets nothing and is left for a person", low.proposed.reason === undefined && low.route === null && low.left.join() === "reason,route", low.left);
const esc = decideCase(c, { ...sure, "escalate:complaint": { type: "noul", noul: 0.35 } }, ctx);
ok("an escalation rule at or above the no line goes to a person, who decides it", esc.escalate.join() === "complaint" && esc.toPerson);
const missing = { ...sure }; delete missing["escalate:legal-threat"];
ok("an escalation rule the judge did not answer goes to a person", decideCase(c, missing, ctx).escalate.join() === "legal-threat");
ok("a related answer is no repeat", decideCase(c, { ...sure, "earlier-case:c1": choice("related", 0.95) }, ctx).proposed.repeat_of === undefined);

// --- the program ---
const facts = (over: Record<string, unknown[]> = {}) => ({ today: "2026-12-23", met: new Set<string>(), verdicts: new Map(), records: new Map(Object.entries(over).map(([k, vs]) => [k, vs.map((v) => ({ id: (v as { id?: string }).id ?? "policy", value: v as Record<string, unknown> }))])) });
ok("with no policy the default reasons are asked, and a fixed bug and the case itself are left out",
  (() => { const x = contextOf(facts({ "support/cases": [c], "product/bugs": [{ id: "old", title: "Fixed", status: "fixed" }] }), "c3"); return x.reasons === DEFAULT_REASONS && !x.bugs.length && !x.cases.length; })());

const records: Record<string, unknown> = {
  "venture.json": { id: "acme", name: "Acme" },
  "support/policy.json": { channels: [{ channel: "email" }], targets: [{ first_response_hours: 24 }], refunds: { rule: "none" }, escalate_when: ["complaint"], reasons: ["reorder-drafts", "billing"] },
  "support/cases/c1.json": { id: "c1", opened: "2026-11-20T10:00:00Z", channel: "email", kind: "problem", customer: "ana-cafe", summary: "The weekend reorder draft is empty", status: "resolved" },
  "support/cases/c3.json": c,
  "product/bugs/empty-draft.json": { id: "empty-draft", title: "The weekend reorder draft comes back empty", severity: "P1", status: "open" },
};
const consent = { "naive.config.json": { judge: { send: true, set_by: { person: "Ana", at: "2026-12-23T00:00:00Z" } } } };

/** Runs 6.2.2 on a new temporary business and answers what a test asks of it. `answers` null is a business with no consent. */
const business = (answers: Record<string, JudgeAnswer> | null) => {
  const dir = mkdtempSync(join(tmpdir(), "case-triage-"));
  const put = (rel: string, body: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(body)); };
  for (const [rel, body] of Object.entries({ ...records, ...(answers ? consent : {}) })) put(rel, body);
  const calls: RouterArgs[] = [];
  useRouter((args) => Effect.sync(() => { calls.push(args); put(`${args.route}.json`, args.input); return { ok: true }; }));
  const judge = JudgeFake((input) => {
    const { questions } = JSON.parse(input) as JudgeRequest;
    return { status: 0, stdout: JSON.stringify({ model: "stand-in", answers: Object.fromEntries(Object.keys(questions).flatMap((k) => answers?.[k] ? [[k, answers[k]]] : [])) }), stderr: "" } as ReturnType<Parameters<typeof JudgeFake>[0]>;
  });
  const rt = ManagedRuntime.make(programLayer(program, dir, { judge }, layerMemory));
  return {
    calls, close: () => rt.dispose(),
    run: (answer?: WaitAnswer) => rt.runPromise(runProgram(program, dir, answer ? { answer } : {})),
    read: () => JSON.parse(readFileSync(join(dir, "support/cases/c3.json"), "utf8")) as SupportCase,
    put,
  };
};
const metTriage = (t: { lines: readonly { activity: string; state?: string }[] }) => t.lines.some((l) => l.activity === "6.2.2.2" && l.state === "met");

{
  const b = business(sure), t = await b.run(), r = b.read();
  ok("a sure case is labelled by the program: the judge is asked once and code writes its reason, severity, bug and repeat", metTriage(t) && r.reason === "reorder-drafts" && r.severity === "P1" && r.bug === "empty-draft" && r.repeat_of === "c1" && r.status === "new", { t, r });
  ok("it writes through the door as the customer service agent, naming what it was worked out from", b.calls.length === 1 && b.calls[0]?.route === "support/cases/c3" && b.calls[0]?.actor === "agent" && (b.calls[0]?.provenance?.derived_from?.length ?? 0) >= 4, b.calls);
  await b.close();
}
{
  const b = business({ ...sure, "escalate:complaint": { type: "noul", noul: 0.35 } }), t = await b.run();
  ok("a case that may match an escalation rule waits on a person", t.outcome === "waiting" && t.waitsOn === "confirm/6.2.2.2.N2/1" && !metTriage(t) && b.read().status === "new", t);
  const done = await b.run({ run: t.run!, wait: "confirm/6.2.2.2.N2/1", answer: "confirm", by: "ana" });
  ok("the person takes it on, in their own name, and the activity is met", metTriage(done) && b.read().status === "open" && b.calls.at(-1)?.actor === "person" && b.calls.at(-1)?.actor_id === "ana", done);
  await b.close();
}
{
  const b = business(null), t = await b.run();
  ok("with no consent nothing is asked or written, the run says why, and the case waits on a person", b.calls.length === 0 && t.waitsOn === "confirm/6.2.2.2.N2/1" && t.lines.some((l) => /not asked \(not-consented\)/.test(l.note)), t);
  const unfilled = await b.run({ run: t.run!, wait: "confirm/6.2.2.2.N2/1", answer: "confirm", by: "ana" });
  ok("taken on but still with no reason, the activity stays unmet and names what is missing", !metTriage(unfilled) && unfilled.waitsOn === "end-or-retry/6.2.2.2/1" && /c3 has no reason and no severity/.test(JSON.stringify(unfilled.lines)), unfilled);
  b.put("support/cases/c3.json", { ...b.read(), reason: "billing", severity: "P3" });
  ok("once the person fills them in and tries again, it is met", metTriage(await b.run({ run: t.run!, wait: "end-or-retry/6.2.2.2/1", answer: "retry" })));
  await b.close();
}

if (fails) { console.log(`${fails} failed`); process.exit(1); }
console.log("case-triage: all pass");
