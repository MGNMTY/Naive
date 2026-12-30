// Tries to break the shape every activity that asks for something, or puts a question to a person, is written with
// (calls-for.ts).
//   node packages/naive/src/functions/external-relationships/calls-for-test.ts
//
// Each case is a business in a temporary folder, run on the days it names. Real: the programs of 12.4.6 and 12.4.7 and
// two made up here, the runner, the router with its gate and log, and the files. Stood in for: the model, which no case
// may ask, and a person's own records and answers, which are put into the files. Every record below is a test value.

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { process as processOf, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { Contract } from "../../records/types/contract.record.ts";
import { IpAsset } from "../../records/types/ip-asset.record.ts";
import { LegalMatter } from "../../records/types/legal-matter.record.ts";
import { asksFor, live, putsToAPerson } from "./calls-for.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

type Json = Readonly<Record<string, unknown>>;
type Files = Readonly<Record<string, Json | null>>;
/** One day: what is put into the business before the run, null for a file that is gone, and what it holds after. */
type Day = { readonly put?: Files; readonly after: Files };

const elementOf = (id: string) => elements.find((e) => e.id === id)!;
const protect = programs.find((p) => p.id === "12.4.6")!, resolve = programs.find((p) => p.id === "12.4.7")!;

const REQUESTS = "operations/requests", CONTRACTS = "relationships/contracts", MATTERS = "relationships/matters";
const requestAt = (id: string): string => `${REQUESTS}/${id}.json`, decisionAt = (id: string): string => `decisions/${id}.decision.json`;
const licence = (id: string, more: Json = {}): Files => ({ [`${CONTRACTS}/${id}.json`]: { id, title: "Test licence", counterparty: "test-party", contract_type: "licence", status: "issued", ends: "2027-03-20", ...more } });
const option = (id: string): Files => licence(id, { contract_type: "option", option: { exercise_by: "2027-03-15" } });
const matter = (id: string, more: Json = {}): Files => ({ [`${MATTERS}/${id}.json`]: { id, name: "Test dispute", matter_type: "dispute", status: "open", exposure: { value: 9000, currency: "USD" }, ...more } });
/** A request for a contract, raised on the first day unless `more` says otherwise. */
const asked = (id: string, from: string, about: string, more: Json = {}): Files =>
  ({ [requestAt(`wants-contract--contract--${id}`)]: { id: `wants-contract--contract--${id}`, wants: "contract", about, from, basis: [`${CONTRACTS}/${id}`], raised: "2027-03-01", status: "requested", ...more } });
/** The same for one that falls due again, whose name ends with its day. */
const dueAgain = (id: string, from: string, about: string, day: string, more: Json = {}): Files =>
  ({ [requestAt(`wants-contract--${day}--contract--${id}`)]: { ...asked(id, from, about, more)[requestAt(`wants-contract--contract--${id}`)]!, id: `wants-contract--${day}--contract--${id}` } });
const renew = (id: string, about: string = RENEW, more: Json = {}): Files => dueAgain(id, "12.4.6.3", about, "2027-03-20", more);
const takeUp = (id: string, about: string = TAKE_UP, more: Json = {}): Files => dueAgain(id, "12.4.6.4", about, "2027-03-15", more);
const RENEW = "Renew Test licence or let it end on 2027-03-20", TAKE_UP = "Take up Test licence or let it lapse, by 2027-03-15";
const nothing = (id: string): string => `Do nothing: ${CONTRACTS}/${id} no longer calls for this`;
const question = (id: string, claim = "It could cost 9000 USD"): Files => ({ [decisionAt(`resolve-${id}`)]: {
  id: `resolve-${id}`, question: "How is Test dispute resolved?", options: ["settle", "defend", "do nothing"], reasons: [{ kind: "context", claim, citations: [{ ref: `${MATTERS}/${id}` }], given_by: { kind: "agent", id: "external-relationships-agent" } }], status: "open",
} });

/** Two activities of one process that may both want a contract for one subject: one for a contract whose title says one, the other for one that says two. */
const wantsContract = (activity: string, word: string) => asksFor({
  activity, title: word, opens: `a contract says ${word}`, reads: [Contract],
  calls: (f) => live(f, Contract).filter(({ value }) => value.title.includes(word)).map(({ id, ref }) => ({ wants: Contract, subject: { type: Contract, id }, about: `Do ${word}`, basis: [ref] })),
});
const twoAsk = processOf(elementOf("12.4.6"), { title: "Two that ask", activities: { "12.4.6.3": wantsContract("12.4.6.3", "one"), "12.4.6.4": wantsContract("12.4.6.4", "two") } });
/** One that cannot do without a right, and asks nobody for a contract. No process makes either. */
const needsRight = processOf(elementOf("12.4.6"), { title: "One that needs a right", activities: { "12.4.6.3": asksFor({
  activity: "12.4.6.3", title: "Needs a right", opens: "there is a right and a contract", reads: [IpAsset, Contract], needs: [IpAsset],
  calls: (f) => live(f, IpAsset).length ? live(f, Contract).map(({ id, ref }) => ({ wants: Contract, subject: { type: Contract, id }, about: "Do it", basis: [ref] })) : [],
}) } });

let failed = 0;
const expect = (name: string, wrong: readonly string[]): void => {
  console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `: ${wrong.join("; ")}` : ""}`);
  if (wrong.length) failed++;
};

/** Runs a program on a new business for the days given, one after another, and says every way the business is not as each day has it. */
const problems = async (program: Program, days: readonly Day[]): Promise<readonly string[]> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-calls-for-")), clock = process.env["NAIVE_NOW"], out: string[] = [];
  const put = (rel: string, v: Json | null): void => {
    if (v === null) { rmSync(join(dir, rel)); return; }
    mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v));
  };
  const read = (rel: string): string => readFileSync(join(dir, rel), "utf8");
  /** Every request and decision there. */
  const there = (): Record<string, unknown> => Object.fromEntries(readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".json") && (f.startsWith(`${REQUESTS}/`) || f.startsWith("decisions/"))).toSorted()
    .map((f) => { const { provenance: _door, ...v } = JSON.parse(read(f)) as Json; return [f, v]; }));
  put("venture.json", { id: "test", name: "Test", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const model = ModelFake(() => { out.push("a model was asked"); return { text: "[]", calls: [], usage: null, model: "stand-in" }; });
  const rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  try {
    for (const [n, day] of days.entries()) {
      process.env["NAIVE_NOW"] = `2027-03-0${n + 1}T09:00:00Z`;
      for (const [f, v] of Object.entries(day.put ?? {})) put(f, v);
      const got = await rt.runPromise(Effect.result(runProgram(program, dir, {}).pipe(Effect.timeout("20 seconds"))));
      if (got._tag === "Failure") out.push(`day ${n + 1}: the run failed: ${got.failure.message}`);
      // A run that ends with neither is kept as failed, and the loop then asks a person before it starts the next one.
      else if (got.success.outcome !== "done" && !got.success.waitsFor?.length && !got.success.waitsOn) out.push(`day ${n + 1}: the run counts as failed: ${got.success.why}`);
      const has = there(), names = [...new Set([...Object.keys(has), ...Object.keys(day.after)])];
      out.push(...names.filter((f) => JSON.stringify(sorted(has[f])) !== JSON.stringify(sorted(day.after[f]))).map((f) => `day ${n + 1}: ${f} is ${JSON.stringify(has[f]) ?? "not there"}, not ${JSON.stringify(day.after[f]) ?? "there"}`));
    }
    return out;
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};
/** A value with the fields of its own level in one order, so the order they are written in does not count. */
const sorted = (v: unknown): unknown => typeof v === "object" && v !== null && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).toSorted(([a], [b]) => a < b ? -1 : 1)) : v;
const holds = async (name: string, program: Program, days: readonly Day[]): Promise<void> => expect(name, await problems(program, days));

// ---- Two activities that raise a request for one type and subject.
await holds("two activities that want one thing for one subject share one request, in the words of the first", twoAsk, [
  { put: licence("a", { title: "one two" }), after: asked("a", "12.4.6.3", "Do one") },
  { after: asked("a", "12.4.6.3", "Do one") },
]);
const handedOn = asked("a", "12.4.6.4", "Do two");
await holds("once the first no longer wants it the request passes to the second, and stays there", twoAsk, [
  { put: licence("a", { title: "one two" }), after: asked("a", "12.4.6.3", "Do one") },
  { put: licence("a", { title: "two" }), after: handedOn },
  { after: handedOn },
  { put: licence("a", { title: "one two" }), after: handedOn },
  { put: licence("a", { title: "one" }), after: asked("a", "12.4.6.3", "Do one") },
  { put: licence("a", { title: "neither" }), after: asked("a", "12.4.6.3", nothing("a")) },
]);
await holds("a licence that was an option after all is asked about as an option", protect, [
  { put: licence("a"), after: renew("a") },
  { put: option("a"), after: { ...renew("a", nothing("a")), ...takeUp("a", TAKE_UP, { raised: "2027-03-02" }) } },
  { after: { ...renew("a", nothing("a")), ...takeUp("a", TAKE_UP, { raised: "2027-03-02" }) } },
  { put: licence("a"), after: { ...renew("a"), ...takeUp("a", nothing("a"), { raised: "2027-03-02" }) } },
]);

// ---- A request a person has answered, and one that lapsed.
for (const status of ["approved", "rejected", "withdrawn"]) {
  const said = renew("a", RENEW, { status }), sooner = (about: string): Files => dueAgain("a", "12.4.6.3", about, "2027-03-10", { raised: "2027-03-03" });
  await holds(`a request that is ${status} stands word for word when the contract changes, ends or becomes an option, and a day that moved is asked about by itself`, protect, [
    { put: licence("a"), after: renew("a") },
    { put: { ...said, ...licence("a", { title: "Second licence" }) }, after: said },
    { put: licence("a", { ends: "2027-03-10" }), after: { ...said, ...sooner("Renew Test licence or let it end on 2027-03-10") } },
    { put: licence("a", { status: "void" }), after: { ...said, ...sooner(nothing("a")) } },
    { put: option("a"), after: { ...said, ...sooner(nothing("a")), ...takeUp("a", TAKE_UP, { raised: "2027-03-05" }) } },
  ]);
}
await holds("a request that lapsed and is called for again is worded again, on the day it was first raised", protect, [
  { put: licence("a"), after: renew("a") },
  { put: licence("a", { status: "void" }), after: renew("a", nothing("a")) },
  { after: renew("a", nothing("a")) },
  { put: licence("a", { title: "Second licence" }), after: renew("a", "Renew Second licence or let it end on 2027-03-20") },
]);
await holds("a request whose contract is gone, the last one there, says so", protect, [
  { put: licence("a"), after: renew("a") },
  { put: { [`${CONTRACTS}/a.json`]: null }, after: renew("a", nothing("a")) },
]);

// ---- Ids with odd but allowed characters. The last is the name of the folder its records are in.
const odd = ["-", "-a", "a--b", "7", "contracts"], each = (one: (_id: string) => Files): Files => Object.assign({}, ...odd.map(one));
await holds("a contract with an odd id gets its own request, which cites it, and is worded again under it", protect, [
  { put: each(licence), after: each((id) => renew(id)) },
  { put: each((id) => licence(id, { status: "void" })), after: each((id) => renew(id, nothing(id))) },
]);
await holds("so does a dispute", resolve, [
  { put: { ...matter("-"), ...matter("matters") }, after: { ...question("-"), ...question("matters") } },
  { put: matter("matters", { exposure: { value: 5, currency: "USD" } }), after: { ...question("-"), ...question("matters", "It could cost 5 USD") } },
]);

// ---- What somebody else raised under a name of ours.
const others = dueAgain("a", "12.2.3.3", "Draw up the membership agreement with a", "2027-03-20", { basis: ["decisions/join-a"], raised: "2027-02-01" });
await holds("a request another process raised under the same id is left as it stands, and none is raised beside it", protect, [
  { put: { ...licence("a"), ...others }, after: others },
  { put: licence("a", { status: "void" }), after: others },
]);
const lapsedThere = dueAgain("a", "12.2.3.3", "Do nothing: decisions/join-a no longer calls for this", "2027-03-20", { basis: ["decisions/join-a"], raised: "2027-02-01" });
await holds("so is one it no longer calls for, because a run changes only what its own process raised", protect, [{ put: { ...licence("a"), ...lapsedThere }, after: lapsedThere }]);
const lacking = { [requestAt("wants-ip-asset")]: { id: "wants-ip-asset", wants: "ip-asset", about: "ip-asset is missing", from: "12.4.6.1", basis: ["12.4.6.1@run-1"], raised: "2027-02-01", status: "requested" } };
await holds("the runner's own request, for a record type that is not there at all, is never told to do nothing", protect, [
  { put: { ...licence("a"), ...lacking }, after: { ...lacking, ...renew("a") } },
]);
const own = (id: string, ref: string): Files => ({ [decisionAt(id)]: { id, question: "Which one?", options: ["this", "that"], reasons: [{ kind: "for", claim: "Test claim", citations: [{ ref }] }], status: "open" } });
const theirs = { ...own("resolve-pricing", "strategy/pricing"), ...own("resolve-fees", `${MATTERS}/m`), ...own("resolve-", `${MATTERS}/m`) };
await holds("a person's own question whose id begins as ours do is left as they wrote it", resolve, [
  { put: { ...matter("m"), ...theirs }, after: { ...theirs, ...question("m") } },
  { put: matter("m", { status: "withdrawn" }), after: { ...theirs, ...question("m", `The ground for this question is gone: ${MATTERS}/m no longer raises it. Withdraw it`) } },
]);
for (const status of ["decided", "deferred", "withdrawn"]) {
  const said = { [decisionAt("resolve-m")]: { ...question("m")[decisionAt("resolve-m")], status, ...(status === "decided" ? { answer: "settle" } : {}) } };
  await holds(`a question that is ${status} stands word for word when the matter changes and closes`, resolve, [
    { put: { ...matter("m", { exposure: { value: 5, currency: "USD" } }), ...said }, after: said },
    { put: matter("m", { status: "closed" }), after: said },
  ]);
}

// ---- What falls due again. The first renewal was answered, and the licence now ends a year later.
const renewal = (day: string, over: Json = {}): Files => dueAgain("a", "12.4.6.3", `Renew Test licence or let it end on ${day}`, day, over);
for (const status of ["approved", "rejected", "withdrawn"]) {
  const first = renewal("2027-03-31", { status });
  await holds(`a licence whose first renewal was ${status} is asked about again when its next end comes near, and once`, protect, [
    { put: licence("a", { ends: "2027-03-31" }), after: renewal("2027-03-31") },
    { put: first, after: first },
    { put: licence("a", { ends: "2027-05-15" }), after: { ...first, ...renewal("2027-05-15", { raised: "2027-03-03" }) } },
    { after: { ...first, ...renewal("2027-05-15", { raised: "2027-03-03" }) } },
  ]);
}

// ---- A renewal whose day has passed. The right is in force until somebody renews it or lets it go, so it stays due.
const right = (due: string, status = "active"): Files => ({ "relationships/ip/mark.json": { id: "mark", title: "Test mark", right_type: "trademark", status, renewal_due: due, restrictions: ["Test limit"] } });
const renewRight = (due: string, about = `Renew Test mark before ${due}`): Files => { const id = `wants-ip-asset--${due}--ip-asset--mark`; return { [requestAt(id)]: { id, wants: "ip-asset", about, from: "12.4.6.1", basis: ["relationships/ip/mark"], raised: "2027-03-01", status: "requested" } }; };
await holds("a right still in force after its renewal day stays asked about, until the right itself lapses", protect, [
  { put: right("2027-03-02"), after: renewRight("2027-03-02") },
  { after: renewRight("2027-03-02") },
  { after: renewRight("2027-03-02") },
  { put: right("2027-03-02", "lapsed"), after: renewRight("2027-03-02", "Do nothing: relationships/ip/mark no longer calls for this") },
]);
await holds("a right already past its renewal day when the business first looks is asked about", protect, [{ put: right("2027-02-20"), after: renewRight("2027-02-20") }]);

const added = question("m")[decisionAt("resolve-m")]!, more = { claim: "Test reason of a person's own", kind: "against", citations: [{ ref: "strategy/pricing" }] };
const wider = (claim?: string): Files => { const q = question("m", claim)[decisionAt("resolve-m")]!; return { [decisionAt("resolve-m")]: { ...q, options: [...added["options"] as string[], "sell"], reasons: [...q["reasons"] as object[], more] } }; };
await holds("an option and a reason a person adds to an open question stay when it is worded again", resolve, [
  { put: { ...matter("m"), ...wider() }, after: wider() },
  { put: matter("m", { status: "withdrawn" }), after: wider(`The ground for this question is gone: ${MATTERS}/m no longer raises it. Withdraw it`) },
]);

const ofAPerson = { claim: "Test reason a person adds about the dispute itself", kind: "for", citations: [{ ref: `${MATTERS}/m` }], given_by: { kind: "person", id: "test-person" } };
const withOne = (): Files => ({ [decisionAt("resolve-m")]: { ...added, reasons: [...added["reasons"] as object[], ofAPerson] } });
await holds("a reason a person adds stays, though it cites the same dispute as the activity's own", resolve, [
  { put: { ...matter("m"), ...withOne() }, after: withOne() },
  { after: withOne() },
]);

// ---- What a record leaves out, and a record that is not there.
const { status: _open, ...unsaid } = matter("m")[`${MATTERS}/m.json`]!;
await holds("a dispute that does not say where it stands is open, as its lifecycle starts", resolve, [{ put: { [`${MATTERS}/m.json`]: unsaid }, after: question("m") }]);
await holds("a business with no dispute is asked for none, and the run does not count as failed", resolve, [{ after: {} }, { after: {} }]);
await holds("a business with no right and no contract is asked for none either", protect, [{ after: {} }, { after: {} }]);
const bare = await problems(needsRight, [{ after: {} }]);
expect("a record that cannot be done without is asked for, and no other", bare.length === 1 && bare[0]!.startsWith("day 1: operations/requests/wants-ip-asset.json is ") ? [] : [`it says ${JSON.stringify(bare)}`]);
await holds("once it is there nobody is asked for the rest", needsRight, [{ put: { "relationships/ip/mark-1.json": { id: "mark-1", title: "Test mark", right_type: "trademark", status: "active" } }, after: {} }]);

// ---- One question named after no record it cites is refused, because the activity would never know it again.
const misnames = processOf(elementOf("12.4.7"), { title: "One that misnames", maxTries: 1, activities: { "12.4.7.N1": putsToAPerson({
  activity: "12.4.7", title: "Misnames", named: "resolve-", opens: "there is a matter", reads: [LegalMatter],
  calls: (f) => live(f, LegalMatter).map(({ id, ref }) => ({ id: `settle-${id}`, question: "Test?", options: ["yes", "no"], cites: ref, reasons: [{ kind: "context", claim: "Test" }] })),
}) } });
await holds("a question whose id does not begin as its activity's do is never written", misnames, [{ put: matter("m"), after: {} }]);
process.exit(failed ? 1 : 0);
