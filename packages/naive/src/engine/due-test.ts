// Tests what is due (EE-182): each trigger kind of a program (B15 section 8.3) against a run log and a provenance log,
// a program with several triggers, the cadence arithmetic, the route match, old workflow keys read under their
// program, and the command over one venture folder made here.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { runSync } from "../core/effect/run.ts";
import { record } from "../core/provenance.ts";
import { programFacts } from "./agents/function-spec.ts";
import { needsOf } from "./need-now.ts";
import { positionOf } from "./position.ts";
import { after, covers, due, dueFor, isNews, isOpen, ofType, openBox, readRuns, recordRun, routeMatches, timeBoxSpan, underPrograms, writtenOf } from "./due.ts";
import { plan } from "./loop.ts";
import type { DueBox, DueProgram } from "./due.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };

expect("a day and a week are 24 hours and 7 days", after("2026-01-31T10:00:00.000Z", "daily") === "2026-02-01T10:00:00.000Z" && after("2026-01-31T10:00:00.000Z", "weekly") === "2026-02-07T10:00:00.000Z");
expect("a month is a calendar month, and a day past the month's end is its last day", after("2026-01-31T10:00:00.000Z", "monthly") === "2026-02-28T10:00:00.000Z" && after("2026-03-15T00:00:00.000Z", "monthly") === "2026-04-15T00:00:00.000Z");
expect("a quarter is three calendar months, across a year's end", after("2026-11-30T08:00:00.000Z", "quarterly") === "2027-02-28T08:00:00.000Z");
expect("[id] and * stand for one segment each", routeMatches("support/cases/[id]", "support/cases/c-1") && routeMatches("support/*/x", "support/y/x") && !routeMatches("support/cases/[id]", "support/cases") && !routeMatches("support/cases/[id]", "support/cases/c-1/notes") && !routeMatches("support/cases/[id]", "sales/cases/c-1"));
expect("a record of a type is the type's route or one item under it", ofType("support/cases", "support/cases/c-1") && ofType("marketing/content", "marketing/content") && !ofType("support/cases", "support/cases/c-1/notes") && !ofType("support/cases", "support/casesx/c-1"));

const w = (id: string, ...triggers: DueProgram["triggers"]): DueProgram => ({ key: `f/${id}`, function: "f", title: id, triggers });
const flows = [w("intake", { kind: "schedule", every: "once" }), w("weekly", { kind: "schedule", every: "weekly" }), w("triage", { kind: "record-state", type: "support/cases", state: "created" }), w("asked", { kind: "request" })];
const now = "2026-06-15T00:00:00.000Z";
const by = (list: ReturnType<typeof due>) => Object.fromEntries(list.map((e) => [e.workflow, e]));

const fresh = by(due(flows, [], [], now));
expect("with no runs, intake and the schedule are due, the event is not, and a request waits to be handed off", fresh["f/intake"].status === "due" && fresh["f/weekly"].status === "due" && fresh["f/triage"].status === "not-due" && fresh["f/asked"].status === "on-request", fresh);
expect("due entries come first, then the rest in the order given", due(flows, [], [], now).map((e) => e.workflow).join() === "f/intake,f/weekly,f/triage,f/asked");
expect("each entry names the role that runs it", fresh["f/intake"].role === "f-agent");

const ran = by(due(flows, [{ workflow: "f/intake", at: "2026-06-01T00:00:00.000Z", outcome: "done", by: "f-agent" }, { workflow: "f/weekly", at: "2026-06-10T00:00:00.000Z", outcome: "done", by: "f-agent" }], [], now));
expect("intake that finished is not due again", ran["f/intake"].status === "not-due" && ran["f/intake"].last_done === "2026-06-01T00:00:00.000Z");
expect("a schedule inside its cadence is not due and says when it next is", ran["f/weekly"].status === "not-due" && ran["f/weekly"].next_due === "2026-06-17T00:00:00.000Z", ran["f/weekly"]);
const late = by(due(flows, [{ workflow: "f/weekly", at: "2026-06-08T00:00:00.000Z", outcome: "done", by: "f-agent" }], [], now));
expect("a schedule is due at the moment its cadence has passed", late["f/weekly"].status === "due" && late["f/weekly"].next_due === now, late["f/weekly"]);
const fail = by(due(flows, [{ workflow: "f/weekly", at: "2026-06-01T00:00:00.000Z", outcome: "done", by: "a" }, { workflow: "f/weekly", at: "2026-06-14T00:00:00.000Z", outcome: "failed", by: "a" }, { workflow: "f/intake", at: "2026-06-14T00:00:00.000Z", outcome: "failed", by: "a" }], [], now));
expect("a failed run does not move a schedule or finish intake", fail["f/weekly"].status === "due" && fail["f/weekly"].last_done === "2026-06-01T00:00:00.000Z" && /failed/.test(fail["f/weekly"].why) && fail["f/intake"].status === "due" && /failed/.test(fail["f/intake"].why), fail);
expect("a failed run that nothing has settled since is named as the last failure", fail["f/weekly"].last_failed === "2026-06-14T00:00:00.000Z" && ran["f/weekly"].last_failed === null);
const skip = by(due(flows, [{ workflow: "f/weekly", at: "2026-06-14T00:00:00.000Z", outcome: "failed", by: "a" }, { workflow: "f/weekly", at: "2026-06-14T12:00:00.000Z", outcome: "skipped", by: "decision x" }, { workflow: "f/intake", at: "2026-06-14T12:00:00.000Z", outcome: "skipped", by: "decision y" }], [], now));
expect("a skipped run settles the occurrence the way a finished run does", skip["f/weekly"].status === "not-due" && skip["f/weekly"].last_failed === null && skip["f/weekly"].next_due === "2026-06-21T12:00:00.000Z" && skip["f/intake"].status === "not-due", skip);
expect("a run recorded after now is not counted", by(due(flows, [{ workflow: "f/intake", at: "2026-07-01T00:00:00.000Z", outcome: "done", by: "a" }], [], now))["f/intake"].status === "due");

const writes = [{ route: "support/cases/c-1", at: "2026-06-02T00:00:00.000Z" }, { route: "support/cases/c-2", at: "2026-06-12T00:00:00.000Z" }, { route: "finance/spend/s-1", at: "2026-06-13T00:00:00.000Z" }];
const ev = by(due(flows, [], writes, now));
expect("a record-state program is due when a record of its type was written, and says how often and where", ev["f/triage"].status === "due" && /^2 writes/.test(ev["f/triage"].why) && /the latest to support\/cases\/c-2; it starts when a record of it is created\.$/.test(ev["f/triage"].why), ev["f/triage"]);
const handled = by(due(flows, [{ workflow: "f/triage", at: "2026-06-05T00:00:00.000Z", outcome: "done", by: "a" }], writes, now));
expect("only writes after its last finished run count", handled["f/triage"].status === "due" && /^1 write /.test(handled["f/triage"].why), handled["f/triage"]);
expect("and none after it means not due", by(due(flows, [{ workflow: "f/triage", at: "2026-06-12T12:00:00.000Z", outcome: "done", by: "a" }], writes, now))["f/triage"].status === "not-due");
// The state a trigger names (B15 section 8.3): a write counts when it took its record there.
const approvedOnly = [w("articles", { kind: "record-state", type: "support/articles", state: "approved" })];
const art = (at: string, ...reached: string[]) => ({ route: "support/articles/a-1", at, reached });
const states = (...list: { route: string; at: string; reached?: readonly string[] }[]) => by(due(approvedOnly, [], list, now))["f/articles"];
expect("a write that did not take its record into the named state starts nothing", states(art("2026-06-02T00:00:00.000Z", "created", "draft"), art("2026-06-03T00:00:00.000Z")).status === "not-due");
expect("one that did makes the program due, and only it is counted", states(art("2026-06-02T00:00:00.000Z", "created", "draft"), art("2026-06-03T00:00:00.000Z", "approved")).status === "due" && /^1 write /.test(states(art("2026-06-02T00:00:00.000Z", "created"), art("2026-06-03T00:00:00.000Z", "approved")).why));
expect("a write whose content was not kept counts, so nothing is missed", states({ route: "support/articles/a-1", at: "2026-06-02T00:00:00.000Z" }).status === "due");
expect("an entry says whether the phase lists its program as active", by(due(flows, [], [], now, new Set(["f/intake"])))["f/intake"].in_phase && !fresh["f/intake"].in_phase);

// Several triggers (B15 section 9): each is worked out on its own and the entry reports the most pressing one.
const many = [w("setup", { kind: "schedule", every: "once" }, { kind: "schedule", every: "monthly" }, { kind: "request" }), w("cases", { kind: "record-state", type: "support/cases", state: "created" }, { kind: "request" })];
const m0 = by(due(many, [], [], now));
expect("a program that runs once and monthly is due by its once trigger before it has run", m0["f/setup"].status === "due" && m0["f/setup"].trigger.kind === "schedule" && /runs once and has not run/.test(m0["f/setup"].why), m0["f/setup"]);
const m1 = by(due(many, [{ workflow: "f/setup", at: "2026-06-01T00:00:00.000Z", outcome: "done", by: "a" }], [], now));
expect("once it ran, its monthly trigger says when it is next due", m1["f/setup"].status === "not-due" && m1["f/setup"].next_due === "2026-07-01T00:00:00.000Z" && m1["f/setup"].trigger.kind === "schedule", m1["f/setup"]);
const m2 = by(due(many, [{ workflow: "f/setup", at: "2026-05-01T00:00:00.000Z", outcome: "done", by: "a" }], [], now));
expect("and a month later its monthly trigger makes it due again", m2["f/setup"].status === "due" && /runs monthly/.test(m2["f/setup"].why), m2["f/setup"]);
expect("a record state with no write is not due, ahead of its request trigger", m0["f/cases"].status === "not-due" && m0["f/cases"].trigger.kind === "record-state", m0["f/cases"]);
expect("a program with no trigger is started on request", by(due([w("bare")], [], [], now))["f/bare"].status === "on-request");

// The run log is never rewritten: a line under an old workflow key counts for the program it became.
const facts = { programs: [], renamed: { "f/intake-old": "f/setup" } };
const old = underPrograms([{ workflow: "f/intake-old", at: "2026-06-01T00:00:00.000Z", outcome: "done", by: "a" }, { workflow: "f/other", at: "2026-06-01T00:00:00.000Z", outcome: "done", by: "a" }], facts);
expect("underPrograms reads an old key under its program and leaves any other key as it is", old[0].workflow === "f/setup" && old[1].workflow === "f/other", old);
expect("so an old intake run settles the program's once trigger", by(due(many, old, [], now))["f/setup"].status === "not-due");

// A change made while a run is open (models/subject-runs, sr-end.cfg is the bug): the run may not have read it.
const long = { workflow: "f/triage", at: "2026-06-05T12:00:00.000Z", outcome: "done" as const, by: "a", run: "r1", started: "2026-06-05T09:00:00.000Z", program: { version: "v" } };
const during = (over: object = {}) => by(due(flows, [long], [{ route: "support/cases/c-1", at: "2026-06-05T11:00:00.000Z", ...over }], now))["f/triage"];
expect("a write made while the last run was open makes the program due", during().status === "due" && /its last run began on 2026-06-05/.test(during().why), during());
expect("unless that run wrote it itself, and one before the run began was read by it", during({ run: "r1" }).status === "not-due" && during({ run: "r2" }).status === "due" && during({ at: "2026-06-05T08:00:00.000Z" }).status === "not-due");

// A program that runs once for each record of a type: its intake, and one entry for each live record that is due or waits.
const perCase: DueProgram = { ...w("cases", { kind: "record-state", type: "contacts", state: "created" }, { kind: "record-state", type: "support/cases", state: "created" }, { kind: "record-state", type: "support/articles", state: "approved" }),
  subject: { place: "support/cases", intake: ["contacts"] }, activities: [{ id: "1", title: "open", tasks: [], intake: true }, { id: "2", title: "answer", tasks: [] }] };
const lanes = (runs: Parameters<typeof due>[1], list: Parameters<typeof due>[2], waits: { subject: string | null; since?: string }[] = [], live = ["m1", "m2"]) =>
  due([perCase], runs, list, now, new Set(), [], new Map(), new Map(), { live: new Map([["support/cases", live]]), waits: waits.map((x) => ({ workflow: "f/cases", wait: "confirm/2.N1/1", since: "2026-06-10T00:00:00.000Z", ...x })) });
const unread = due([perCase], [], [], now, new Set(), [], new Map(), new Map(), { live: new Map(), waits: [], unread: new Map([["support/cases", "support-case/c-9 cannot be read: it is not JSON"]]) });
expect("a program whose subjects cannot all be read is blocked, by the name of the broken record", unread.length === 1 && unread[0]?.status === "blocked" && /c-9 cannot be read/.test(unread[0].why) && /c-9/.test(unread[0].missing[0]?.why ?? ""), unread);
const said = (list: ReturnType<typeof due>) => list.map((e) => `${e.subject ?? "intake"} ${e.status}`).join();
const made = (id: string, over: object = {}) => ({ route: `support/cases/${id}`, at: "2026-06-05T10:00:00.000Z", reached: ["created"], ...over });
const ranFor = (id: string | undefined, run: string, started: string) => ({ workflow: "f/cases", at: started, outcome: "done" as const, by: "a", run, started, program: { version: "v" }, ...(id ? { for: id } : {}) });
expect("a new contact starts the intake alone", said(lanes([], [{ route: "contacts/x", at: "2026-06-05T10:00:00.000Z", reached: ["created"] }])) === "intake due");
expect("a new case starts its own run, and a case nothing happened to has no entry", said(lanes([], [made("m1")])) === "m1 due,intake not-due");
expect("a case's own run settles that case and no other", said(lanes([ranFor("m1", "a", "2026-06-06T00:00:00.000Z")], [made("m1"), made("m2")])) === "m2 due,intake not-due");
expect("what the intake writes on a case starts that case's run, whatever state it took it to", said(lanes([ranFor("m1", "a", "2026-06-04T00:00:00.000Z"), ranFor(undefined, "i", "2026-06-05T09:00:00.000Z")], [made("m1", { reached: ["open"], run: "i" })])) === "m1 due,intake not-due"
  && said(lanes([ranFor("m1", "a", "2026-06-04T00:00:00.000Z")], [made("m1", { reached: ["open"] })])) === "intake not-due");
const article = (over: object = {}) => ({ route: "support/articles/a", at: "2026-06-05T10:00:00.000Z", reached: ["approved"], ...over });
expect("a record that names a case starts that case's run, and one that names none every live case's", said(lanes([], [article({ names: { "support/cases": ["m2"] } })])) === "m2 due,intake not-due" && said(lanes([], [article()])) === "m1 due,m2 due,intake not-due");
const waits = lanes([], [made("m1"), made("m2")], [{ subject: "m1" }]);
expect("a case whose run waits on a person is waiting and names the question, and holds up no other", said(waits) === "m2 due,intake not-due,m1 waiting" && waits.find((e) => e.subject === "m1")?.waits_on === "confirm/2.N1/1", waits);
expect("a case that has ended has no entry", said(lanes([], [made("m1")], [], ["m2"])) === "intake not-due");
const movedOn = (moved: boolean) => lanes([], [made("m1")], [{ subject: "m1", moved } as { subject: string }]).find((e) => e.subject === "m1");
expect("a run that waits is due once what it may read has changed since it asked, and waits until then", movedOn(true)?.status === "due" && /looks at the records again/.test(movedOn(true)!.why) && movedOn(false)?.status === "waiting", movedOn(true));
// The intake only begins its activity and each standard's own run finishes it (models/split-intake).
const perStandard: DueProgram = { ...w("standards", { kind: "record-state", type: "orders", state: "approved" }, { kind: "record-state", type: "standards", state: "approved" }), subject: { place: "standards", intake: ["orders"] }, activities: [{ id: "1", title: "draft and accept", tasks: [], written: true, intake: "part" }] };
const split = (runs: Parameters<typeof due>[1], list: Parameters<typeof due>[2], over: Partial<DueProgram> = {}) =>
  due([{ ...perStandard, ...over }], runs.map((r) => ({ ...r, workflow: "f/standards" })), list, now, new Set(), [], new Map(), new Map(), { live: new Map([["standards", ["bag-2", "cup-1"]]]), waits: [] });
const turned = { route: "standards/bag-1", at: "2026-06-05T10:00:00.000Z", reached: ["retired"], run: "r-bag-1" }, whole = { activities: [{ id: "1", title: "draft", tasks: [], written: true as const, intake: true as const }] };
const again = split([ranFor(undefined, "i", "2026-06-04T00:00:00.000Z")], [turned]);
expect("a standard that ended starts the intake, which may owe a new one, and says so (si-forgets.cfg is the bug)", said(again) === "intake due" && /standards\/bag-1 ended since it last finished on 2026-06-04/.test(again[0]!.why), again);
expect("and once the intake has run since, nothing is due", said(split([ranFor(undefined, "i", "2026-06-06T00:00:00.000Z")], [turned])) === "intake not-due");
const order = { route: "orders/o1", at: "2026-06-05T10:00:00.000Z", reached: ["approved"], near: { standards: ["bag-2"] } };
expect("an order for the bag starts the intake and the bag's standard, and no other (si-far.cfg is the bug)", said(split([], [order])) === "intake due,bag-2 due", split([], [order]));
expect("where the intake finishes its activity itself, an order starts the intake alone and a record that ended starts nothing", said(split([], [order, turned], whole)) === "intake due" && said(split([], [turned], whole)) === "intake not-due");
expect("a newer standard a person approved starts the run of the one it replaces", said(split([ranFor("cup-1", "r-cup", "2026-06-06T00:00:00.000Z")], [{ route: "standards/bag-3", at: "2026-06-05T10:00:00.000Z", reached: ["approved"], near: { standards: ["bag-2"] }, run: "r-bag-3" }])).includes("bag-2 due"));
expect("a draft the intake makes starts its own run, and not that of another for the same product", said(split([ranFor("bag-2", "r-bag", "2026-06-04T00:00:00.000Z"), ranFor(undefined, "i", "2026-06-05T00:00:00.000Z")], [{ route: "standards/cup-1", at: "2026-06-05T10:00:00.000Z", reached: ["created"], near: { standards: ["bag-2"] }, run: "i" }])) === "cup-1 due,intake not-due");
expect("the loop does nothing about a run that waits", plan(waits, { mode: "auto" }, new Map(), true).every((x) => x.subject !== "m1"));

// Time boxes (EE-186): a workflow `during` a sprint is due only while an open sprint covers it.
// A run that found its records missing (Programs view, models/missing-records): nothing failed, and it goes on when one of them is written.
const plans = [w("plan", { kind: "schedule", every: "once" }, { kind: "request" })];
const short = (at: string, started: string, run: string) => ({ workflow: "f/plan", at, started, run, outcome: "incomplete" as const, waits_for: ["support/policy"], by: "f-agent" });
const short1 = short("2026-06-10T00:05:00.000Z", "2026-06-10T00:00:00.000Z", "r1");
const planned = (runs: Parameters<typeof due>[1], written: Parameters<typeof due>[2]) => by(due(plans, runs, written, now))["f/plan"]!;
const parked = planned([short1], [{ route: "finance/spend/s-1", at: "2026-06-11T00:00:00.000Z" }]);
expect("a run that found its records missing waits for them: it did not fail, no person's answer is wanted, and it says what is missing", parked.status === "waiting" && parked.waits_on === null && parked.last_failed === null && /support\/policy/.test(parked.why), parked);
expect("it is due again once one of them is written, and nobody is asked to start it", (() => { const e = planned([short1], [{ route: "support/policy", at: "2026-06-11T00:00:00.000Z" }]); return e.status === "due" && e.last_failed === null && e.asks === undefined && /support\/policy/.test(e.why); })());
expect("a record that arrived while it ran, after it had read, counts", planned([short1], [{ route: "support/policy", at: "2026-06-10T00:02:00.000Z" }]).status === "due");
expect("what the run wrote itself does not start it again", planned([short1], [{ route: "support/policy", at: "2026-06-10T00:02:00.000Z", run: "r1" }]).status === "waiting");
const thrice = [short1, short("2026-06-11T00:05:00.000Z", "2026-06-11T00:00:00.000Z", "r2"), short("2026-06-12T00:05:00.000Z", "2026-06-12T00:00:00.000Z", "r3")];
const echo = ["2026-06-10T12:00:00.000Z", "2026-06-11T12:00:00.000Z", "2026-06-12T12:00:00.000Z"].map((at, i) => ({ route: "support/policy", at, run: `other-${i}` }));
expect("after three such runs in a row that only other programs' writes started, a person is asked", (() => { const e = planned(thrice, echo); return e.status === "due" && /3 runs in a row/.test(e.asks ?? ""); })(), planned(thrice, echo));
expect("and the loop asks them, even in auto mode", (() => { const [s] = plan([{ ...planned(thrice, echo), in_phase: true }], { mode: "auto" }, new Map(), true, [], now); return s?.action === "ask" && /3 runs in a row/.test(s.why); })());
expect("a write by hand between them starts the count again", planned(thrice, [...echo, { route: "support/policy", at: "2026-06-12T13:00:00.000Z" }]).asks === undefined);
const part = { ...w("part", { kind: "schedule", every: "once" }), activities: [{ id: "1", title: "a", tasks: ["1.N1"], written: true as const }, { id: "2", title: "b", tasks: [] }] };
const stopped = { workflow: "f/part", at: "2026-06-10T00:00:00.000Z", outcome: "failed" as const, by: "f-agent", steps: ["1"] };
const allWritten = { ...part, activities: part.activities.map((a) => ({ ...a, written: true as const })) };
expect("a run that did all that is written of its process is not due again, and says why", by(due([part], [stopped], [], now))["f/part"]!.status === "not-due" && / not in Naive yet/.test(by(due([part], [stopped], [], now))["f/part"]!.why), by(due([part], [stopped], [], now)));
expect("it is due again once the next part is written, and while it has not finished the first", by(due([allWritten], [stopped], [], now))["f/part"]!.status === "due" && by(due([part], [{ ...stopped, steps: [] }], [], now))["f/part"]!.status === "due");
expect("a schedule comes round again although the records are still missing", by(due([w("plan", { kind: "schedule", every: "daily" })], [short1], [], now))["f/plan"]!.status === "due");
// A field that changes while the status stays (Programs view, run lifecycle 8.3).
const safety = [w("bugs", { kind: "record-state", type: "products/bugs", fields: ["what", "severity"] })];
// One type serves many processes: a request for a bill starts Finance's, and a request about a legal duty does not.
const bills = [w("bill", { kind: "record-state", type: "operations/requests", state: "requested", where: { wants: ["invoice"] } })];
const asked = (holds?: Record<string, unknown>) => by(due(bills, [], [{ route: "operations/requests/r-1", at: "2026-06-11T00:00:00.000Z", reached: ["created", "requested"], ...(holds ? { holds } : {}) }], now, new Set()))["f/bill"];
expect("a trigger that names a field's value starts on that value, and says so", asked({ wants: "invoice" })?.status === "due" && /whose wants is invoice is requested/.test(asked({ wants: "invoice" })?.why ?? ""), asked({ wants: "invoice" }));
expect("and not on another value", asked({ wants: "obligation" })?.status === "not-due", asked({ wants: "obligation" }));
expect("a write whose content was not kept still counts, because it cannot be told", asked()?.status === "due", asked());
const twoDue = due([{ ...flows[0]!, key: "f/two", triggers: [{ kind: "schedule", every: "weekly" }, { kind: "record-state", type: "it/incidents", state: "open" }] }], [], [{ route: "it/incidents/i1", at: "2020-01-01T00:00:00Z", reached: ["created", "open"] }], now)[0]!;
expect("when a date passed and a record arrived, the record is named", twoDue.status === "due" && twoDue.trigger.kind === "record-state" && /it\/incidents\/i1/.test(twoDue.why), twoDue.why);
const news = (status: "due" | "blocked" | "waiting" | "not-due" | "on-request", in_phase: boolean, kind: "schedule" | "record-state") => isNews({ status, in_phase, trigger: kind === "schedule" ? { kind, every: "daily" } : { kind, type: "support/cases", state: "new" } });
expect("the short list keeps what the phase names, what waits on a person, and what a record started in any phase", news("due", true, "schedule") && news("blocked", true, "schedule") && news("waiting", false, "schedule") && news("due", false, "record-state"));
expect("and leaves out what a later phase names, what is not due and what starts on request", !news("due", false, "schedule") && !news("not-due", true, "schedule") && !news("on-request", true, "schedule") && !news("blocked", false, "record-state"));
const bug = (changed: readonly string[] | undefined, reached: readonly string[] = [], run?: string) => by(due(safety, [{ workflow: "f/bugs", at: "2026-06-10T00:00:00.000Z", outcome: "done", by: "f-agent", run: "r1" }], [{ route: "products/bugs/b-1", at: "2026-06-11T00:00:00.000Z", reached, ...(changed ? { changed } : {}), ...(run ? { run } : {}) }], now))["f/bugs"]!;
expect("a named field that changes on an open record starts the program, though its status stays", bug(["what"]).status === "due" && /what or severity of a record of it changes/.test(bug(["what"]).why), bug(["what"]));
expect("another field that changes does not, nor does the first write, nor what the program's own run wrote", bug(["title"]).status === "not-due" && bug(undefined, ["created", "open"]).status === "not-due" && bug(["what"], [], "r1").status === "not-due");
expect("a write whose content was not kept counts, because nobody can tell", by(due(safety, [], [{ route: "products/bugs/b-1", at: "2026-06-11T00:00:00.000Z" }], now))["f/bugs"]!.status === "due");
const sprintFlows = [w("standup", { kind: "schedule", every: "daily", during: "sprint" }), w("launch", { kind: "record-state", type: "marketing/content", state: "published", during: "campaign" }), w("intake", { kind: "schedule", every: "once" })];
const box = (id: string, over: Partial<DueBox> = {}): DueBox => ({ id, kind: "sprint", starts: "2026-06-10T00:00:00.000Z", ends: "2026-06-24T00:00:00.000Z", status: "active", functions: ["f"], ...over });
expect("a time box is open from its start until its end, while active", isOpen(box("s"), now) && !isOpen(box("s"), "2026-06-24T00:00:00.000Z") && !isOpen(box("s"), "2026-06-09T00:00:00.000Z") && !isOpen(box("s", { status: "closed" }), now) && !isOpen(box("s", { status: "cancelled" }), now));
expect("a time box covers its functions' workflows and the workflows it names", covers(box("s"), "f/x") && !covers(box("s"), "g/x") && covers(box("s", { functions: undefined, workflows: ["g/x"] }), "g/x"));
const noBox = by(due(sprintFlows, [], [], now));
expect("with no open sprint, a workflow during a sprint is not due and says why", noBox["f/standup"].status === "not-due" && /only while a sprint/.test(noBox["f/standup"].why) && noBox["f/standup"].time_box === null, noBox["f/standup"]);
const inBox = by(due(sprintFlows, [], [], now, new Set(), [box("s1", { loop_mode: "auto", set_by: { person: "Founder", at: "2026-06-09T00:00:00.000Z" } })]));
expect("inside an open sprint it is due as its kind says, and names the sprint", inBox["f/standup"].status === "due" && /sprint s1 is open until 2026-06-24/.test(inBox["f/standup"].why) && inBox["f/standup"].time_box?.id === "s1" && inBox["f/standup"].time_box?.loop_mode === "auto" && inBox["f/standup"].time_box?.set_by === "Founder", inBox["f/standup"]);
expect("a sprint does not open a workflow during a campaign", inBox["f/launch"].status === "not-due" && inBox["f/launch"].time_box === null);
expect("a workflow with no during is not held by time boxes, and still names the box that covers it", inBox["f/intake"].status === "due" && inBox["f/intake"].time_box?.id === "s1");
const campaignWrites = [{ route: "marketing/content", at: "2026-06-05T00:00:00.000Z" }];
const camp = (from: string) => by(due(sprintFlows, [], campaignWrites, now, new Set(), [box("c1", { kind: "campaign", starts: from })]))["f/launch"].status;
expect("during a campaign an event counts only from the campaign's start", camp("2026-06-01T00:00:00.000Z") === "due" && camp("2026-06-10T00:00:00.000Z") === "not-due");
expect("of two open sprints, the later to start covers it", openBox([box("a"), box("b", { starts: "2026-06-12T00:00:00.000Z" })], "f/x", now)?.id === "b");
// Exit criteria (EE-264): a time box whose every criterion is met covers nothing more, as one past its end does not.
// The verdict is attached when the time boxes are read; packages/naive/src/engine/time-box-exit-test.ts judges it.
const metBox = box("s1", { exit: { criteria: [], met: true } });
expect("a time box met on its exit criteria is not open and covers no workflow", !isOpen(metBox, now) && openBox([metBox], "f/x", now) === null && by(due(sprintFlows, [], [], now, new Set(), [metBox]))["f/standup"].status === "not-due");
expect("and a time box that is not met still covers it", isOpen(box("s1", { exit: { criteria: [], met: false } }), now) && by(due(sprintFlows, [], [], now, new Set(), [box("s1", { exit: { criteria: [], met: false } })]))["f/standup"].status === "due");
const set = { person: "Founder", at: "2026-06-01T00:00:00.000Z" };
const since = [{ route: "marketing/content", at: "2026-06-02T00:00:00.000Z" }];
const both = by(due(sprintFlows, [], since, now, new Set(["f/launch"]), [
  box("spring", { kind: "campaign", starts: "2026-06-01T00:00:00.000Z", loop_mode: "auto", set_by: set, workflows: ["f/launch"] }),
  box("focus", { kind: "sprint", starts: "2026-06-12T00:00:00.000Z", loop_mode: "manual", set_by: set, functions: undefined, workflows: ["f/launch"] }),
]));
expect("a later sprint that names the workflow sets the mode over an earlier campaign", both["f/launch"].status === "due" && both["f/launch"].time_box?.id === "focus" && both["f/launch"].time_box?.loop_mode === "manual", both["f/launch"]);
const held = plan([both["f/launch"]], { functions: { f: "auto" } }, new Map(), true)[0];
expect("the loop follows that later mode and does not start it", held?.action === "leave" && held?.mode === "manual" && held?.from === "time-box", held);
const focusAuto = by(due(sprintFlows, [], since, now, new Set(), [
  box("spring", { kind: "campaign", starts: "2026-06-01T00:00:00.000Z", workflows: ["f/launch"] }),
  box("focus", { kind: "sprint", starts: "2026-06-12T00:00:00.000Z", loop_mode: "auto", set_by: set, functions: undefined, workflows: ["f/launch"] }),
]));
const started = plan([focusAuto["f/launch"]], { functions: { f: "manual" } }, new Map(), true)[0];
expect("a later sprint's mode applies when the earlier campaign sets none", focusAuto["f/launch"].status === "due" && focusAuto["f/launch"].time_box?.id === "focus" && started?.action === "start" && started?.mode === "auto", started);
expect("a start that is not a time, or an end that is not after it, is refused", timeBoxSpan("tomorrow", "2026-06-02T00:00:00.000Z") !== null && timeBoxSpan("2026-06-02T00:00:00.000Z", "2026-06-01T00:00:00.000Z") !== null && timeBoxSpan("2026-06-01T00:00:00.000Z", "2026-06-01T00:00:00.000Z") !== null && timeBoxSpan("2026-06-01T00:00:00.000Z", "2026-06-02T00:00:00.000Z") === null);

// EE-604: no process waits for another, and Naive still suggests Strategy first to a new business that lists every function.
{
  const all = [...new Set(programFacts().programs.map((p) => p.function))], fresh = mkdtempSync(join(tmpdir(), "naive-due-new-"));
  try {
    writeFileSync(join(fresh, "venture.json"), JSON.stringify({ id: "v", name: "V", phase: "discovery", departments: all.toReversed() }));
    const news = runSync(dueFor(fresh, now)).filter((e) => isNews(e) && e.status === "due");
    expect("a new business that runs every function is told to start on Strategy, and on nothing else", all.length === 13 && news.length === 1 && news[0]?.workflow === "strategy/1.1.1", news.map((e) => e.workflow));
    const next = needsOf(positionOf(fresh)).filter((n) => n.record !== "founder");
    expect("and the first records it is said to need, after who the founder is, are Strategy's", next.length > 0 && next.every((n) => n.produced_by.length > 0 && n.produced_by.some((id) => id.startsWith("strategy/"))), next);
  } finally { rmSync(fresh, { recursive: true, force: true }); }
}

// One venture folder: two functions in Discovery, read from the shipped function modules.
const dir = mkdtempSync(join(tmpdir(), "naive-due-"));
try {
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "v", name: "V", phase: "discovery", departments: ["strategy", "customer-service"] }));
  expect("a process waits for no other one unless the business says so (EE-604)", by(runSync(dueFor(dir, now)))["customer-service/6.5.1"].status === "due");
  // This business makes its weekly measure and its triage wait for the customer-service intake meeting.
  const waits = { meetings: ["customer-service/6.1.1"] };
  writeFileSync(join(dir, "naive.config.json"), JSON.stringify({ prerequisites: { set_by: { person: "ada", at: "2026-06-01T00:00:00Z" }, workflows: { "customer-service/6.5.1": waits, "customer-service/6.2.2": waits } } }));
  const first = runSync(dueFor(dir, now));
  const m = by(first);
  expect("a venture's programs come from the functions it lists", first.length === 50 && first.every((e) => ["strategy", "customer-service"].includes(e.function)) && "strategy/1.1.1" in m && "customer-service/6.2.2" in m, first.map((e) => e.workflow));
  expect("with no run log every once and scheduled program is due, and one waiting on a record is not", m["strategy/1.1.1"].status === "due" && m["customer-service/6.1.1"].status === "due" && m["customer-service/6.2.2"].status === "not-due", [m["strategy/1.1.1"], m["customer-service/6.2.2"]]);
  expect("a weekly program waiting on the customer-service intake meeting is due by its schedule and blocked until that meeting closes", m["customer-service/6.5.1"].status === "blocked" && /runs weekly and has never run/.test(m["customer-service/6.5.1"].why) && m["customer-service/6.5.1"].missing.some((x) => x.kind === "meeting" && x.ref === "customer-service/6.1.1"), m["customer-service/6.5.1"]);
  expect("Discovery lists strategy/1.1.1 as active and not customer-service/6.1.1", m["strategy/1.1.1"].in_phase && !m["customer-service/6.1.1"].in_phase);
  expect("--function narrows to one function", runSync(dueFor(dir, now, "strategy")).every((e) => e.function === "strategy"));

  runSync(recordRun(dir, { workflow: "strategy/1.1.1", at: "2026-06-14T00:00:00.000Z", outcome: "done", by: "strategy-agent" }));
  expect("a recorded run is in the log and the once program is no longer due, its monthly trigger next", runSync(readRuns(dir)).length === 1 && by(runSync(dueFor(dir, now)))["strategy/1.1.1"].status === "not-due" && by(runSync(dueFor(dir, now)))["strategy/1.1.1"].next_due === "2026-07-14T00:00:00.000Z");
  runSync(recordRun(dir, { workflow: "customer-service/intake", at: "2026-06-14T00:00:00.000Z", outcome: "done", by: "customer-service-agent" }));
  const raw = runSync(readRuns(dir));
  expect("a run under an old workflow key is taken and kept as written, and counts for the program it became", raw.length === 2 && raw[1].workflow === "customer-service/intake" && by(runSync(dueFor(dir, now)))["customer-service/6.1.1"].status === "not-due", raw);
  let refused = "";
  try { runSync(recordRun(dir, { workflow: "finance/9.1.1", at: now, outcome: "done", by: "x" })); } catch (e) { refused = (e as Error).message; }
  expect("a run of a program the venture does not have is refused", /finance\/9\.1\.1 is not a program of a function this venture lists/.test(refused) && runSync(readRuns(dir)).length === 2, refused);

  mkdirSync(join(dir, "support/cases"), { recursive: true });
  const line = (activity: string) => `${JSON.stringify({ at: "2026-06-14T12:00:00.000Z", entity: "support/cases/c-1.json", route: "support/cases/c-1", activity })}\n`;
  writeFileSync(join(dir, "support/cases/c-1.json"), JSON.stringify({ id: "c-1", status: "new" }));
  const triage = () => by(runSync(dueFor(dir, now)))["customer-service/6.2.2"];
  writeFileSync(join(dir, "provenance.jsonl"), line("draft"));
  expect("a draft held for a person does not make the record-state program due", triage()?.status === "not-due");
  writeFileSync(join(dir, "provenance.jsonl"), line("draft") + line("accept"));
  expect("the person's accept does, and it is blocked until the customer-service intake meeting closes", triage()?.status === "blocked" && /^1 write to support\/cases/.test(triage()?.why ?? ""), triage());
  writeFileSync(join(dir, "provenance.jsonl"), line("write"));
  expect("a write in the provenance log makes the record-state program due ", triage()?.status === "blocked" && /^1 write to support\/cases/.test(triage()?.why ?? ""));

  // The fields a write changed are read from the content the real log keeps.
  mkdirSync(join(dir, "products/bugs"), { recursive: true });
  const save = (bugNow: Record<string, unknown>) => { writeFileSync(join(dir, "products/bugs/b-1.json"), JSON.stringify(bugNow)); record(dir, { entity: "products/bugs/b-1.json", route: "products/bugs/b-1", activity: "write", agent: { kind: "person", id: "ada" } }); };
  save({ id: "b-1", what: "The page is blank", status: "open" });
  save({ id: "b-1", what: "The page is blank, and a client was burned", status: "open" });
  const seen = runSync(writtenOf(dir, new Set(["products/bugs"]), new Set())).filter((x) => x.route === "products/bugs/b-1");
  expect("the first write reaches created, and a later one names the field it changed and no state", seen.length === 2 && seen[0]!.reached?.join() === "created,open" && seen[0]!.changed === undefined && seen[1]!.reached?.length === 0 && seen[1]!.changed?.join() === "what", seen);
  const told = runSync(writtenOf(dir, new Set(["products/bugs"]), new Set(), new Map(), new Map([["products/bugs", ["what"]]]))).filter((x) => x.route === "products/bugs/b-1");
  expect("a write carries the value of a field a trigger asks about", told[0]?.holds?.what === "The page is blank" && seen[0]!.holds === undefined, told);
  writeFileSync(join(dir, "provenance.jsonl"), line("write"));

  mkdirSync(join(dir, "operations/time-boxes"), { recursive: true });
  writeFileSync(join(dir, "operations/time-boxes/launch.json"), JSON.stringify({ id: "launch", kind: "sprint", title: "Launch", goal: "Ship it", starts: "2026-06-01T00:00:00.000Z", ends: "2026-06-30T00:00:00.000Z", status: "active", functions: ["strategy"] }));
  const boxed = by(runSync(dueFor(dir, now)));
  expect("an open sprint in the venture's folder names the programs it covers", boxed["strategy/1.1.1"].time_box?.id === "launch" && boxed["customer-service/6.1.1"].time_box === null, boxed["strategy/1.1.1"]);
  writeFileSync(join(dir, "operations/time-boxes/cases.json"), JSON.stringify({ id: "cases", kind: "sprint", title: "Cases", goal: "Clear them", starts: "2026-06-02T00:00:00.000Z", ends: "2026-06-30T00:00:00.000Z", status: "active", workflows: ["customer-service/case-triage"] }));
  expect("a time box that names an old workflow key covers the program it became", by(runSync(dueFor(dir, now)))["customer-service/6.2.2"].time_box?.id === "cases");
  const cli = (...a: string[]) => spawnSync(process.execPath, ["packages/naive/src/engine/due.ts", dir, ...a], { encoding: "utf8" });
  const listed = cli("--at", now, "--json");
  const parsed = JSON.parse(listed.stdout) as { at: string; due: { workflow: string; status: string }[] };
  expect("the command prints the same list as JSON", listed.status === 0 && parsed.at === now && parsed.due.length === 50 && parsed.due.some((e) => e.workflow === "customer-service/6.2.2" && e.status === "blocked"), listed.stderr);
  const named = cli("customer-service", "--at", now, "--json"), nobody = cli("sales-and-more");
  const all = (JSON.parse(listed.stdout) as { due: { function: string }[] }).due, some = (JSON.parse(named.stdout) as { due: { function: string }[] }).due;
  expect("a function named alone lists only its own processes", some.length > 0 && some.length < all.length && some.every((e) => e.function === "customer-service"), some.map((e) => e.function));
  expect("a function there is none of is said, with the ones there are", nobody.status === 2 && /no function named "sales-and-more"/.test(nobody.stderr) && /customer-service/.test(nobody.stderr), nobody.stderr);
  const rec = cli("record", "customer-service/6.2.2", "--at", now, "--by", "customer-service-agent");
  expect("record appends a run, and the program is then not due", rec.status === 0 && /recorded customer-service\/6\.2\.2 done/.test(rec.stdout) && triage()?.status === "not-due", rec.stderr);
  const text = cli("--at", now);
  expect("the plain listing gives one line per program with its title and why", text.status === 0 && /^due\s+customer-service\/6\.2\.1\s+Plan and manage customer service work force\s+1 write to support\/cases since the start/m.test(text.stdout) && /^1 more belongs to this phase and is not in Naive yet, so there is nothing to start: strategy\/1\.3\.6 Review execution of strategic initiatives\./m.test(text.stdout)
    && /due\s+strategy\/1\.3\.6\s+Review execution of strategic initiatives\s+It runs monthly and has never run\. Its steps are not in Naive yet, so there is nothing to start\.$/m.test(cli("--at", now, "--all").stdout), text.stdout);
  const unmade = (failed: boolean) => due([{ ...w("later", { kind: "schedule", every: "monthly" }), activities: [] }], failed ? [{ workflow: "f/later", at: "2026-06-01T00:00:00.000Z", outcome: "failed", by: "f-agent" }] : [], [], now)[0]!;
  expect("a process whose steps are not written says so, is never news, and its failed run is not called a failure", [false, true].every((f) => /not in Naive yet/.test(unmade(f).why) && !/failed/.test(unmade(f).why) && !isNews({ ...unmade(f), in_phase: true })), [unmade(false), unmade(true)]);
  expect("a bad outcome and a missing target are usage errors", cli("record", "strategy/1.1.1", "--outcome", "maybe").status === 2 && cli("record").status === 2);
  const fresh = join(dir, "fresh");
  mkdirSync(fresh);
  writeFileSync(join(fresh, "venture.json"), JSON.stringify({ id: "n", name: "N", phase: "discovery" }));
  const firstDay = runSync(dueFor(fresh, now));
  expect("a new business that lists no function hears what its phase makes due", by(firstDay)["strategy/1.1.1"]?.status === "due" && firstDay.every((e) => e.in_phase), firstDay.map((e) => e.workflow));
  // A business in its scale phase, which does not name Strategy's first process, ran that process once.
  const grown = join(dir, "grown");
  mkdirSync(grown);
  writeFileSync(join(grown, "venture.json"), JSON.stringify({ id: "g", name: "G", phase: "scale" }));
  runSync(recordRun(grown, { workflow: "strategy/1.1.1", at: now, outcome: "done", by: "person" }));
  const later = by(runSync(dueFor(grown, new Date(Date.parse(now) + 40 * 86_400_000).toISOString())))["strategy/1.1.1"];
  expect("a process it ran once by hand is heard again when it is next due, though its phase does not name it", later?.status === "due" && !later.in_phase && isNews(later), later);
  expect("and naming a function it does not list still narrows to nothing", runSync(dueFor(fresh, now, "strategy")).length === 0);
  expect("and a run of what it was told is due is recorded, so it is not named again", runSync(recordRun(fresh, { workflow: "strategy/1.1.1", at: now, outcome: "done", by: "person" })).outcome === "done" && by(runSync(dueFor(fresh, now)))["strategy/1.1.1"]?.status === "not-due");
} finally { rmSync(dir, { recursive: true, force: true }); }

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log("\ndue: all passed");
