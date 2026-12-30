// Proves the runner the activity tests stand on: it says nothing against an activity built as agreed, and names what is
// wrong with each way of building one wrongly. An activity that raises a request and a decision about each closed job is
// written here, then broken one way at a time.
//   node packages/naive/src/functions/service-delivery/run-an-activity-for-tests-test.ts
//
// Every record is practice text. It stands for no business and no person.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { create, placeOf } from "../../engine/program/acts.ts";
import { process as processOf, task, type Activity, type Facts, type Program, type Rec, type Task } from "../../engine/program/program.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { ServiceEngagement } from "../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../records/types/service-offer.record.ts";
import { Survey } from "../../records/types/survey.record.ts";
import { all, raising, ref } from "./raises.ts";
import { fileOf, problemsOf, runs, type Case, type Leaf, type Rec as Fields } from "./run-an-activity-for-tests.ts";

const ID = "5.1.1.4";
const closed = (f: Facts) => all(f, ServiceEngagement).filter((e) => e.value["status"] === "closed");
const RIGHT = raising(ID, "practice", [
  { raises: "requests", title: "Ask for a survey", needs: [ServiceEngagement], names: ["wants-survey--service-engagement--"],
    wanted: (f) => closed(f).map((e) => ({ wants: Survey, subject: { type: ServiceEngagement, id: e.id }, about: `how ${String(e.value["title"])} went`, basis: [ref(ServiceEngagement, e)] })) },
  { raises: "decisions", title: "Ask what to do next", needs: [ServiceEngagement], mayRead: [ServiceOffer], names: ["next-for-"],
    wanted: (f) => closed(f).map((e) => ({ id: `next-for-${e.id}`, question: `What comes after ${String(e.value["title"])}?`, options: ["more work", "nothing"], class: "set-priorities",
      reasons: [{ claim: `${String(e.value["title"])} is closed`, kind: "context", from: [ref(ServiceEngagement, e)] }, ...all(f, ServiceOffer).map((o) => ({ claim: `${String(o.value["name"])} is offered`, kind: "for" as const, from: [ref(ServiceOffer, o)] }))] })) },
]);
const programOf = (a: Activity): Program => processOf({ id: "5.1.1", level: 3 }, { title: "practice", activities: { [ID]: a } });

const JOB = { id: "practice-job", client: "practice-customer", title: "Practice job", status: "closed", closed_on: "2026-11-28", closed_by: "practice-person", deliverables: [{ id: "report", description: "Practice report", acceptance: "The customer says yes", status: "accepted" }] };
const OFFER = { id: "practice-review", name: "Practice review", outcome: "The customer has a report", includes: ["One report"], price_model: "fixed", status: "offered" };
const survey = (title: string): Leaf => ({ record: "request", value: { id: "wants-survey--service-engagement--practice-job", wants: "survey", from: ID, basis: ["service-engagement/practice-job"], raised: "2026-12-01", status: "requested" }, says: { about: [title] } });
const next = (title: string, offered = true): Leaf => ({ record: "decision-record", value: { id: "next-for-practice-job", options: ["more work", "nothing"], class: "set-priorities", status: "open",
  reasons: [{ claim: `${title} is closed`, kind: "context", citations: [{ ref: "service-engagement/practice-job" }] }, ...(offered ? [{ claim: "Practice review is offered", kind: "for", citations: [{ ref: "service-offer/practice-review" }] }] : [])] }, says: { question: [title] } });
const CASE: Case = {
  given: { "service-engagement": [JOB], "service-offer": [OFFER] }, leaves: [survey("Practice job"), next("Practice job")],
  without: [{ record: "service-offer", put: null, leaves: [survey("Practice job"), next("Practice job", false)] }],
  notGoodEnough: [{ record: "service-engagement", put: [{ ...JOB, status: "active" }], leaves: [], said: "the records call for nothing" }],
  changed: [{ record: "service-engagement", put: [{ ...JOB, title: "Practice second job" }], leaves: [survey("Practice second job"), next("Practice second job")] }],
  takenBack: [{ record: "service-engagement", put: [{ ...JOB, status: "active" }], leaves: [survey("Practice job"), next("Practice job")] }],
};
const problems = (a: Activity): Promise<readonly string[]> => problemsOf(programOf(a), ID, CASE, ["service-engagement"]);

type Compute = Extract<Task, { readonly kind: "compute" }>;
type Asks = Extract<Task, { readonly kind: "person" }>;
/** The same activity with some of its tasks replaced. Null takes one out. */
const but = (swaps: Readonly<Record<string, ((_t: Task) => Task) | null>>, more: Readonly<Record<string, Task>> = {}): Activity => ({ ...RIGHT, tasks: { ...Object.fromEntries(Object.entries(RIGHT.tasks).flatMap(([id, t]) => { const s = swaps[id.slice(ID.length + 1)]; return s === null ? [] : [[id, s ? s(t) : t]]; })), ...more } });
/** The records a task works out, each with fields put over it. */
const over = (fields: Readonly<Record<string, unknown>>) => (t: Task): Task => {
  const each = (records: readonly Rec[]): readonly Rec[] => records.map((r) => ({ ...r, value: { ...r.value, ...fields } }));
  // A task's rule may be an Effect or a plain function (EE-542).
  const put = (made: readonly Rec[] | Effect.Effect<readonly Rec[], unknown>) => Effect.isEffect(made) ? Effect.map(made, each) : each(made);
  return { ...t, compute: (f: Facts) => put((t as Compute).compute(f)) } as Task;
};
/** A task that writes a record again whether or not a person has answered it. */
const always = (type: typeof Request | typeof DecisionRecord, field: string) => (t: Task): Task => ({ ...t, compute: (f: Facts) => (f.records.get(placeOf(type)) ?? []).filter((r) => /^(wants-survey|next-for)-/.test(r.id) && !String(r.value[field]).includes(String(closed(f)[0]?.value["title"]))).map((r) => ({ ...r, value: { ...r.value, [field]: `about ${String(closed(f)[0]?.value["title"])}` } })) }) as Task;

/** Each way of building it wrongly, and what the runner has to say of it. */
const WRONG: readonly (readonly [string, Activity, RegExp])[] = [
  ["writes nothing", but({ N1: null, N2: null, N3: null, N4: null, N5: null, N6: null }), /wants-survey--service-engagement--practice-job\.json is not there/],
  ["asks a model for the record", but({}, { [`${ID}.N7`]: task.worker.generate({ title: "Draft", act: create(Request, "id"), reads: [ServiceEngagement], prompt: { id: "practice", text: "Write the request." }, fills: ["about"] }) }), /a model is asked/],
  ["answers for the person", but({ N1: over({ status: "approved" }) }), /wants-survey--service-engagement--practice-job\.json (is not there|: status is "approved")/],
  ["answers the decision", but({ N4: over({ answer: "nothing" }) }), /answer is "nothing" and not left out/],
  ["writes a record nothing asks for", but({}, { [`${ID}.N7`]: task.code.compute({ title: "More", act: create(DecisionRecord, "id"), reads: [ServiceEngagement], compute: () => [{ id: "extra", value: { id: "extra", question: "Why?", status: "open" } }] }) }), /extra\.decision\.json was written, and nothing asks for it/],
  ["adds a field nobody asked for", but({ N1: over({ venture: "practice" }) }), /venture is "practice" and not left out/],
  ["leaves out what it rests on", but({ N1: over({ basis: [] }), N2: null }), /basis is \[\]/],
  ["ignores a changed input", but({ N2: null }), /after a service-engagement changed: .*about does not say Practice second job/],
  ["draws an answered decision up again", but({ N5: always(DecisionRecord, "question") }), /after a person answered with rejected and a service-engagement changed: .*next-for-practice-job.*question is/],
  ["writes an open decision again that says the same", but({ N5: (t) => ({ ...t, compute: (f: Facts) => (f.records.get(placeOf(DecisionRecord)) ?? []).filter((r) => r.value["status"] === "open") }) as Task }), /run again on the same records: 5\.1\.1\.4\.N5 writes decisions\/next-for-practice-job again/],
  ["changes an approved request", but({ N2: always(Request, "about") }), /after a person answered with approved and a service-engagement changed: .*writes over a record a person has approved/],
  ["never asks to withdraw", but({ N3: null }), /a person withdrew it: .*wants-survey--service-engagement--practice-job\.json: status is "requested" and not "withdrawn"/],
  ["withdraws by itself", but({ N3: null, N2: (t) => ({ ...t, compute: (f: Facts) => closed(f).length ? [] : (f.records.get(placeOf(Request)) ?? []).map((r) => ({ ...r, value: { ...r.value, about: "no longer wanted" } })) }) as Task }), /nobody answered: .*about/],
  ["asks an answered question again", but({ N6: (t) => ({ ...(t as Asks), only: (_r: Rec, f: Facts) => closed(f).length === 0 }) as Task }), /and it ran again: a person is asked about next-for-practice-job and not nothing/],
];

test("an activity built as agreed has nothing said against it", async () => assert.deepEqual(await problems(RIGHT), []));
for (const [name, wrong, says] of WRONG) test(`caught: an activity that ${name}`, async () => { const said = await problems(wrong); assert.ok(said.some((p) => says.test(p)), said.join("\n") || "nothing was said"); });

// What raises.ts keeps of a person's on a decision that is still open.
const NEXT = fileOf("decision-record", "next-for-practice-job");
const CLOSED = { "service-engagement": [JOB], "service-offer": [OFFER] }, REOPENED = { "service-engagement": [{ ...JOB, status: "active" }] };
test("a reason a person added to an open decision stays when a record the decision rests on changes", async () => {
  const theirs = { claim: "The customer asked for more", kind: "for", given_by: { kind: "person", id: "practice-person" } }, claims = (r: Fields | undefined) => (r?.["reasons"] as readonly Fields[]).map((x) => x["claim"]);
  const [first] = await runs(programOf(RIGHT), ID, [{ put: CLOSED }]), had = first!.files.get(NEXT)!["reasons"] as readonly Fields[];
  const [, same, changed] = await runs(programOf(RIGHT), ID, [{ put: CLOSED }, { set: [[NEXT, { reasons: [...had, theirs] }]] }, { put: { "service-engagement": [{ ...JOB, title: "Practice second job" }] } }]);
  assert.deepEqual(claims(same!.files.get(NEXT)), ["Practice job is closed", "Practice review is offered", theirs.claim]);
  assert.deepEqual(claims(changed!.files.get(NEXT)), ["Practice second job is closed", "Practice review is offered", theirs.claim]);
  assert.deepEqual((changed!.files.get(NEXT)!["reasons"] as readonly Fields[]).at(-1)!["given_by"], theirs.given_by);
});
test("a decision a person kept is asked about again once its cause came back and went once more", async () => {
  const [, kept, back, gone] = await runs(programOf(RIGHT), ID, [{ put: CLOSED }, { put: REOPENED, answer: "no" }, { put: { "service-engagement": [JOB] } }, { put: REOPENED, answer: "yes" }]);
  assert.equal(kept!.files.get(NEXT)!["note"], "kept by a person");
  assert.equal(back!.files.get(NEXT)!["note"], undefined);
  assert.ok(gone!.asked.includes("next-for-practice-job"), `asked about ${gone!.asked.join(", ") || "nothing"}`);
});
