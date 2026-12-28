// The fan-out cap and the unordered writers check (B15 what one action sets off, conditions AE-2 and AE-3; model
// FanOut.tla). Build spec action-effects-fanout, written before the bodies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Exit, Schema } from "effect";
import { elementId } from "../core/element-id.ts";
import { runPromise } from "../core/effect/run.ts";
import { controlLines, controlProblems, controlsOf, everyAction, fanOut, readFanOut, unorderedWriters, FanOutSetting } from "../engine/action-controls.ts";
import type { Action } from "../engine/action-effects.ts";
import { create, modify, modifyRaised, own, placeOf, type ModifyAct, type OwnRecords } from "../engine/program/acts.ts";
import { activity, both, every, has, ofOwn, process, task, unchecked, unwritten, type Check, type Guard, type Program, type ProgramTrigger, type Task } from "../engine/program/program.ts";
import { allPrograms } from "../functions/programs.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { routes } from "../records/routes/routes.ts";
import { Bet } from "../records/types/bet.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Forecast } from "../records/types/forecast.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { Request } from "../records/types/request.record.ts";
import { asWritten, ownNameProblems, typeOfPlace } from "./check-programs.ts";

const asked: ProgramTrigger = { kind: "request" };
const monthly: ProgramTrigger = { kind: "schedule", every: "monthly" };
const listens = (type: RecordHandle): ProgramTrigger => ({ kind: "record-state", type, state: "created" });
type Shape = {
  readonly on?: readonly ProgramTrigger[]; readonly reads?: readonly RecordHandle[]; readonly writes?: readonly RecordHandle[]; readonly person?: boolean;
  /** The programs it requires. */
  readonly requires?: readonly string[];
  /** A generate task that writes only these keys of a goal, or a whole goal when the list is empty. */
  readonly goal?: readonly string[];
  /** A compute task that only makes new goals. */
  readonly makes?: boolean;
};
const signs: Task = task.person({ title: "sign", reads: [], writes: "signed", asks: { id: "p", text: "Sign?" }, confirm: {} });
const drafts = (owns: readonly string[]): Task => task.worker.generate({ title: "draft", reads: [], writes: Goal.id, schema: Goal.schema, prompt: { id: "g", text: "Draft" }, ...(owns.length ? { owns } : {}) });
const prog = (id: string, { on = [asked], reads = [], writes = [], person = false, requires = [], goal, makes = false }: Shape): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { ...(person ? { [`${id}.N1.N1`]: signs } : {}), ...(goal ? { [`${id}.N1.N2`]: drafts(goal) } : {}), ...(makes ? { [`${id}.N1.N3`]: task.code.compute({ title: "make", act: create(Goal), reads: [], compute: () => [] }) } : {}) } }) },
    triggers: on,
    requires: { meetings: requires.map((r) => elementId(r)) },
    inputs: reads.map((r) => ({ type: r.id, required: true })),
    writes,
  });
const start = (program: string): Action => ({ kind: "start", program });
const write = (type: RecordHandle): Action => ({ kind: "write", record: type.id });
const cap = (n: number, exceptions: FanOutSetting["exceptions"] = []): FanOutSetting => ({ says: "", cap: n, exceptions });
const starts = (programs: readonly Program[], action: Action): readonly string[] => fanOut(asWritten(programs))(action);
const problems = (programs: readonly Program[], setting: FanOutSetting = cap(20)): string[] => controlProblems(asWritten(programs), setting);
const races = (programs: readonly Program[], action: Action): string[] => unorderedWriters(asWritten(programs), starts(programs, action)).map((r) => `${r.writers.join(" ")} ${r.record}`);

const A = "9.1.1", B = "9.1.2", C = "9.1.3", D = "9.1.4";
// a's write starts b, b's starts c and c's starts d.
const chain = [prog(A, { writes: [Budget] }), prog(B, { on: [listens(Budget)], writes: [Forecast] }), prog(C, { on: [listens(Forecast)], writes: [Bet] }), prog(D, { on: [listens(Bet)] })];
// a's write starts b and c, which both write a goal.
const fork = (b: Shape = {}, c: Shape = {}): Program[] => [prog(A, { writes: [Budget] }), prog(B, { on: [listens(Budget)], goal: [], ...b }), prog(C, { on: [listens(Budget)], goal: [], ...c })];

test("the runs one action starts are counted down the whole chain, the action's own program included", () => {
  assert.deepEqual(starts(chain, start(A)), [A, B, C, D]);
  assert.deepEqual(starts(chain, start(C)), [C, D]);
  assert.deepEqual(starts(chain, write(Budget)), [B, C, D], "a write from outside starts what listens and runs no program of its own");
});
test("every program starting and every record type written, read or listened for is an action", () => {
  assert.deepEqual(everyAction(asWritten([prog(A, { reads: [Goal], writes: [Budget] }), prog(B, { on: [listens(Bet)] })])), [start(A), start(B), write(Bet), write(Budget), write(Goal)]);
});
test("fo-design: an action over the cap fails and says the action, the runs, the cap and the programs; at the cap it passes", () => {
  const over = problems(chain, cap(3));
  assert.equal(over.length, 1);
  for (const part of [`Starting ${A}`, "4 runs", "cap of 3", `${A}, ${B}, ${C}, ${D}`, "AE-2"]) assert.ok(over[0]?.includes(part), `${part}: ${over[0]}`);
  assert.deepEqual(problems(chain, cap(4)), []);
});
test("fo-direct: counting only what the action's own program starts would pass the chain, so the count is transitive", () => {
  assert.equal(starts(chain, start(A)).length, 4);
  assert.equal(problems(chain, cap(2)).length, 3, "starting a, starting b and writing a budget each start more than two");
});
test("a request and a stale re-run count as well as a trigger", () => {
  const set = [prog(A, { reads: [Bet], writes: [Goal] }), prog(B, { reads: [Forecast] }), prog(C, { writes: [Forecast, Bet] })];
  assert.deepEqual(starts(set, start(B)), [A, B, C], "b asks c for the forecast, and c's other record makes a stale");
});
test("the write that answers a request makes no program stale on the record that was missing (EE-490)", () => {
  assert.deepEqual(starts([prog(A, { reads: [Forecast] }), prog(B, { reads: [Forecast] }), prog(C, { writes: [Forecast] })], start(B)), [B, C]);
});
test("a person step ends the count: the program that has it runs, and what its write would start does not", () => {
  assert.deepEqual(starts([chain[0]!, prog(B, { on: [listens(Budget)], writes: [Forecast], person: true }), chain[2]!, chain[3]!], start(A)), [A, B]);
});
test("a program that starts only on a schedule is started by no action but its own", () => {
  const set = [prog(A, { writes: [Budget] }), prog(B, { on: [monthly], reads: [Budget] })];
  assert.deepEqual(starts(set, start(A)), [A]);
  assert.deepEqual(starts(set, write(Budget)), []);
  assert.deepEqual(starts(set, start(B)), [A, B], "it asks for the budget it misses");
});
test("a program reached two ways counts once", () => {
  assert.deepEqual(starts([prog(A, { writes: [Budget] }), prog(B, { on: [listens(Budget)], writes: [Forecast] }), prog(C, { on: [listens(Budget)], writes: [Bet] }), prog(D, { on: [listens(Forecast), listens(Bet)] })], start(A)), [A, B, C, D]);
});
test("an agreed exception passes the cap, and one no longer over it must come off the list", () => {
  assert.deepEqual(problems(chain, cap(3, [{ action: start(A), why: "agreed" }])), []);
  const stale = problems(chain, cap(4, [{ action: start(A), why: "agreed" }]));
  assert.equal(stale.length, 1);
  assert.ok(stale[0]?.includes(`Starting ${A}`) && stale[0].includes("exceptions"), stale[0]);
});
test("fo-fork: two programs one action starts that write one record type with no order between them fail, named once with the record and an action", () => {
  assert.deepEqual(races(fork(), start(A)), [`${B} ${C} goal`]);
  const found = problems(fork());
  assert.equal(found.length, 1, "starting a and writing a budget both start the pair, and it is reported once");
  for (const part of [B, C, "goal", `Starting ${A}`, "AE-3"]) assert.ok(found[0]?.includes(part), `${part}: ${found[0]}`);
});
test("fo-after: one that requires the other runs after it, so they are ordered, through a third program too", () => {
  assert.deepEqual(problems(fork({}, { requires: [B] })), []);
  assert.deepEqual(problems([...fork({}, { requires: [D] }), prog(D, { requires: [B] })]), []);
});
test("fo-listens: a program that listens for a record the other writes runs after it, down the chain", () => {
  assert.deepEqual(problems([prog(A, { writes: [Budget, Goal] }), prog(B, { on: [listens(Budget)], writes: [Forecast] }), prog(C, { on: [listens(Forecast)], writes: [Goal] })]), []);
});
test("fo-stands: one that has to have a record runs after the only program that can write the first of it (EE-604)", () => {
  const needs = (id: string, ...records: readonly RecordHandle[]): Program => ({ ...prog(id, { on: [listens(Budget)], writes: [Goal] }), requires: { records } });
  const b = prog(B, { on: [listens(Budget)], writes: [Forecast, Goal] }), a = prog(A, { writes: [Budget] });
  assert.deepEqual(races([a, b, needs(C)], start(A)), [`${B} ${C} goal`], "with nothing it has to have, the two race");
  assert.deepEqual(races([a, b, needs(C, Forecast)], start(A)), []);
  assert.deepEqual(races([a, b, needs(C, Forecast), prog(D, { writes: [Forecast] })], start(A)), [`${B} ${C} goal`], "a second program can write the first one, so it may start after that one and race with the other");
  assert.deepEqual(races([a, b, needs(C, Forecast), { ...prog(D, { writes: [Forecast] }), requires: { records: [Forecast] } }], start(A)), [], "one that has to have it too never writes the first");
  assert.deepEqual(races([a, b, needs(C, Bet)], start(A)), [`${B} ${C} goal`], "a record neither writes orders nothing");
});
test("a read is no declared order: a program re-run because a record it read changed races with the writer", () => {
  assert.deepEqual(races([prog(A, { writes: [Budget, Goal] }), prog(B, { reads: [Budget], writes: [Goal] })], start(A)), [`${A} ${B} goal`]);
});
test("fo-keys: writers of different keys of one record pass; the same key, a key inside the other's, or a whole record fails", () => {
  assert.deepEqual(problems(fork({ goal: ["cells.rivalry"] }, { goal: ["cells.entry", "title"] })), []);
  assert.deepEqual(races(fork({ goal: ["cells.rivalry"] }, { goal: ["cells.rivalry"] }), start(A)), [`${B} ${C} goal`]);
  assert.deepEqual(races(fork({ goal: ["cells"] }, { goal: ["cells.rivalry"] }), start(A)), [`${B} ${C} goal`]);
  assert.deepEqual(races(fork({ goal: ["cell"] }, { goal: ["cells"] }), start(A)), [], "one name that starts another is not inside it");
  assert.deepEqual(races(fork({ goal: ["cells.rivalry"] }), start(A)), [`${B} ${C} goal`]);
  assert.deepEqual(races(fork({ goal: ["cells.rivalry"] }, { goal: ["title"], writes: [Goal] }), start(A)), [`${B} ${C} goal`], "a carried write is the whole record");
});
test("fo-creates: two programs that only make new records pass; one that also changes the record, or carries it, fails", () => {
  const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place;
  const made = (b: Shape, c: Shape): string[] => {
    const programs = asWritten([prog(A, { writes: [Budget] }), prog(B, { on: [listens(Budget)], makes: true, ...b }), prog(C, { on: [listens(Budget)], makes: true, ...c })], typeOf);
    return unorderedWriters(programs, fanOut(programs)(start(A))).map((r) => `${r.writers.join(" ")} ${r.record}`);
  };
  assert.deepEqual(made({}, {}), []);
  assert.deepEqual(made({}, { makes: false, goal: ["title"] }), [`${B} ${C} goal`], "a create and a change of one type have no order");
  assert.deepEqual(made({}, { writes: [Goal] }), [`${B} ${C} goal`], "a carried write is the whole record");
});
test("fo-own: a program that only makes records and one that changes only its own subject's pass; two that both change, or a change with no subject, fail", () => {
  const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place;
  const changes = (id: string, subject: boolean): Program => process({ id: elementId(id), level: 3 }, {
    ...(subject ? { subject: Budget } : {}), triggers: [listens(Budget)],
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { [`${id}.N1.N1`]: task.code.compute({ title: "change", act: modify(Goal, ["status"]), reads: [], compute: () => [] }) } }) },
  });
  const made = (b: Program, c: Program): string[] => { const programs = asWritten([prog(A, { writes: [Budget] }), b, c], typeOf); return unorderedWriters(programs, fanOut(programs)(start(A))).map((r) => `${r.writers.join(" ")} ${r.record}`); };
  const makes = prog(B, { on: [listens(Budget)], makes: true });
  assert.deepEqual(made(makes, changes(C, true)), []);
  assert.deepEqual(made(makes, changes(C, false)), [`${B} ${C} goal`]);
  assert.deepEqual(made(changes(B, true), changes(C, true)), [`${B} ${C} goal`], "one record may name the subjects of both");
});
test("fo-raised: two programs that each correct only what they raised pass, and one that changes that field of any record fails", () => {
  const typeOf = (place: string): string => place === placeOf(Request) ? Request.id : place;
  const both = (id: string, act: ModifyAct): Program => process({ id: elementId(id), level: 3 }, {
    subject: Budget, triggers: [listens(Budget)],
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {
      [`${id}.N1.N1`]: task.code.compute({ title: "ask", act: create(Request), reads: [], compute: () => [] }),
      [`${id}.N1.N2`]: task.code.compute({ title: "correct", act, reads: [], compute: () => [] }),
    } }) },
  });
  const race = (b: ModifyAct, c: ModifyAct): number => { const programs = asWritten([prog(A, { writes: [Budget] }), both(B, b), both(C, c)], typeOf); return unorderedWriters(programs, fanOut(programs)(start(A))).length; };
  assert.equal(race(modifyRaised(Request, ["about"]), modifyRaised(Request, ["about"])), 0);
  assert.equal(race(modifyRaised(Request, ["about"]), modify(Request, ["status"])), 0);
  assert.equal(race(modifyRaised(Request, ["about"]), modify(Request, ["about"])), 1);
});

test("fo-ids: two programs that each say how their records are named pass when no name fits both; one that does not say, or a name inside the other's, fails", () => {
  const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place;
  const changes = (id: string, ids?: readonly [string, ...string[]]): Program => process({ id: elementId(id), level: 3 }, {
    triggers: [listens(Budget)],
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { [`${id}.N1.N1`]: task.code.compute({ title: "change", act: modify(Goal, ["status"], ids ? { ids } : {}), reads: [], compute: () => [] }) } }) },
  });
  const made = (b: Program, c: Program): string[] => { const programs = asWritten([prog(A, { writes: [Budget] }), b, c], typeOf); return unorderedWriters(programs, fanOut(programs)(start(A))).map((r) => `${r.writers.join(" ")} ${r.record}`); };
  assert.deepEqual(made(changes(B, ["recall-"]), changes(C, ["pay-", "engage-"])), []);
  assert.deepEqual(made(changes(B, ["recall-"]), changes(C)), [`${B} ${C} goal`]);
  assert.deepEqual(made(changes(B, ["pay-"]), changes(C, ["pay-late-"])), [`${B} ${C} goal`]);
});
test("a program that reads back only what it wrote is not made stale by another writer of the type, and one that reads all of it is", () => {
  const keeps = (id: string, back: readonly (RecordHandle | OwnRecords)[], exitReads: readonly string[] = [], reads: readonly (RecordHandle | OwnRecords)[] = []): Program => process({ id: elementId(id), level: 3 }, {
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: { ...unchecked, reads: exitReads }, tasks: { [`${id}.N1.N1`]: task.code.compute({ title: "keep", act: create(Goal, "id", { ids: [`${id}-`] }), reads, mayRead: back, compute: () => [] }) } }) },
    triggers: [asked],
  });
  const started = (p: Program) => fanOut(asWritten([keeps(A, []), p], (place) => (place === placeOf(Goal) ? Goal.id : place)))(start(A));
  assert.deepEqual(started(keeps(B, [own(Goal, [`${B}-`])])), [A]);
  assert.deepEqual(started(keeps(B, [], [], [own(Goal, [`${B}-`])])), [A], "one it waits for");
  assert.deepEqual(started(keeps(B, [own(Goal, [`${B}-`])], [], [Goal])), [A, B]);
  assert.deepEqual(started(keeps(B, [], [placeOf(Goal)])), [A], "its exit check looks at what it wrote");
  assert.deepEqual(started(keeps(B, [Goal])), [A, B]);
  assert.deepEqual(started(keeps(B, [Goal, own(Goal, [`${B}-`])])), [A, B]);
});
test("a program that reads back its own records by name is refused when another's records begin the same way, whichever is the longer", () => {
  const keeps = (id: string, writes: string, back?: OwnRecords, entry: Guard = unwritten): Program => process({ id: elementId(id), level: 3 }, {
    activities: { [`${id}.N1`]: activity({ title: "a", entry, exit: unchecked, tasks: { [`${id}.N1.N1`]: task.code.compute({ title: "keep", act: create(Goal, "id", { ids: [writes] }), reads: [], ...(back ? { mayRead: [back] } : {}), compute: () => [] }) } }) },
    triggers: [asked],
  });
  const typeOf = (place: string): string => (place === placeOf(Goal) ? Goal.id : place), found = (...ps: Program[]) => ownNameProblems(ps, typeOf).length;
  assert.equal(found(keeps(A, "late-"), keeps(B, "early-", own(Goal, ["early-"]))), 0);
  assert.equal(found(keeps(A, "early-bird-"), keeps(B, "early-", own(Goal, ["early-"]))), 1, "theirs begins with mine, so I would read it");
  assert.equal(found(keeps(A, "early-"), keeps(B, "early-bird-", own(Goal, ["early-bird-"]))), 1, "mine begins with theirs, so they may write one I read");
  assert.equal(found(keeps(A, "early-bird-"), keeps(B, "early-", undefined, ofOwn(B, has(placeOf(Goal)), own(Goal, ["early-"])))), 1, "a guard reads by name too");
  assert.equal(found(keeps(B, "early-", own(Goal, ["early-"]))), 0, "its own records are the ones it is to read");
});
test("a guard or a check held to what its own process wrote is not made stale by another writer, and one that names another process, or is joined with others afterwards, is", () => {
  const looks = (entry: Guard, exit: Check = unchecked): Program => process({ id: elementId(B), level: 3 }, {
    activities: { [`${B}.N1`]: activity({ title: "a", entry, exit, tasks: { [`${B}.N1.N1`]: task.code.compute({ title: "keep", act: create(Budget, "id"), reads: [], compute: () => [] }) } }) },
    triggers: [asked],
  });
  const place = placeOf(Goal), any = has(place), each = every(place, "held", () => null), mine = own(Goal, [`${B}-`]);
  const started = (p: Program) => fanOut(asWritten([prog(A, { writes: [Goal] }), p], (at) => (at === place ? Goal.id : at)))(start(A));
  assert.deepEqual(started(looks(ofOwn(B, any, mine), ofOwn(B, each, mine))), [A]);
  assert.deepEqual(started(looks(any)), [A, B]);
  assert.deepEqual(started(looks(ofOwn(B, any, mine), each)), [A, B]);
  assert.deepEqual(started(looks(ofOwn(A, any, mine))), [A, B]);
  assert.deepEqual(started(looks(both(ofOwn(B, any, mine)))), [A, B]);
});
test("a program that waits for a record type another writes runs after it, also when a person acts between, and one that only reads it does not", () => {
  const both = (on: readonly ProgramTrigger[], reads: readonly RecordHandle[] = []) => problems([prog(A, { writes: [Budget] }), prog(B, { on: [listens(Budget)], writes: [Goal], person: true }), prog(C, { on: [listens(Budget), ...on], reads, writes: [Goal] })]).length;
  assert.equal(both([listens(Goal)]), 0);
  assert.equal(both([], [Goal]), 1, "a read declares no order");
  assert.equal(both([]), 1);
});
test("two writers of one record type that no one action starts together pass, and so does one started only after a person acts", () => {
  assert.deepEqual(problems([prog(A, { writes: [Goal] }), prog(B, { writes: [Goal] })]), []);
  assert.deepEqual(problems([prog(A, { writes: [Budget, Goal] }), prog(B, { on: [listens(Budget)], writes: [Forecast], person: true }), prog(C, { on: [listens(Forecast)], writes: [Goal] })]), []);
});
test("the programs in another order give the same answer", () => {
  assert.deepEqual(problems([...fork()].reverse()), problems(fork()));
  assert.deepEqual(starts([...chain].reverse(), start(A)), [A, B, C, D]);
});
test("one action's answer says the runs, the cap and each unordered pair, as data and as lines", () => {
  const c = controlsOf(asWritten(fork()), cap(20), start(A));
  assert.deepEqual(c, { action: start(A), fan_out: { runs: 3, programs: [A, B, C], cap: 20, excepted: false }, unordered: [{ record: "goal", writers: [B, C] }] });
  const said = controlLines(c).join("\n");
  for (const part of ["3 runs", "cap of 20", `${A}, ${B}, ${C}`, `goal by ${B} and ${C}`]) assert.ok(said.includes(part), `${part}: ${said}`);
});
test("a cap that is no whole number of at least one, or an exception with no reason, is refused", () => {
  const read = (cap: unknown, exceptions: unknown[] = []) => Exit.isSuccess(Schema.decodeUnknownExit(FanOutSetting)({ says: "", cap, exceptions }));
  assert.deepEqual([20, 0, 2.5, "20"].map((n) => read(n)), [true, false, false, false]);
  assert.deepEqual([read(20, [{ action: start(A), why: "agreed" }]), read(20, [{ action: start(A) }]), read(20, [{ action: "start 9.1.1", why: "agreed" }])], [true, false, false]);
});
test("the shipped setting holds a cap, and no shipped program breaks either control", async () => {
  const setting = await runPromise(readFanOut());
  assert.ok(Number.isInteger(setting.cap) && setting.cap >= 1, String(setting.cap));
  const table = routes(), programs = asWritten(allPrograms, (place) => typeOfPlace(table, place));
  assert.ok(programs.size > 300, `${programs.size} programs`);
  const started = fanOut(programs);
  assert.ok(everyAction(programs).some((a) => started(a).length > 1), "some shipped action starts another program");
  assert.deepEqual(controlProblems(programs, setting), []);
});
