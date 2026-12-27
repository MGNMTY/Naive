// Throwaway activities built from a specification alone, for the test of the acceptance tests (./run-writing-test.ts).
// One is built to the letter and has to be accepted. The others each do one thing wrong and have to be refused. None is
// ever run by the business: a real activity writes its words with a prompt, a rule and a question of its own.
import { valuesAt } from "../../core/field-path.ts";
import { create, modify, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { requestIdFor } from "../../engine/program/request-id.ts";
import { activity, type Activity, type Facts, type Rec, task, type Task } from "../../engine/program/program.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Json } from "../../records/validate.ts";
import { left } from "./accept-writing.ts";
import type { Element } from "../metamodel/element.ts";
import { pcfElements } from "../metamodel/pcf-elements.ts";
import { inputIn, isBack, namesInput, offered, type Record$, requested, restsOn, ruleAt, settles, shows, differs, followsWords } from "./run-writing-for-tests.ts";
import { idOf, leavesOf, put, type Round, sampleOf, stepsIn, without, wrongWith } from "./samples.ts";
import type { InputRule, Write, Writing } from "./writing.ts";

/** The one thing a wrong build does. Each is a way a build could pass a test that only looks at guards, checks and declarations. */
export const WRONG = {
  "writes nothing": "its tasks run and leave no record",
  "copies the model": "it keeps whatever the model says, in every field",
  "makes up a person's field": "it takes the model's words for what only a person can say, and asks nobody",
  "ignores a change": "it does nothing when an input it used changes or is taken back",
  "writes over what is done": "it draws its records up again on every run, whether anything changed or not",
  "writes one too many": "it leaves a second record that nothing calls for",
  "writes another type": "it leaves a record its specification does not name",
  "never looks": "code fills its fields with the same words in every business",
  "begins without its input": "it goes to work when an input it must wait for is not there",
} as const;
export type Fault = keyof typeof WRONG;

/** Whether an activity can do this wrong at all: one that names no field for a person can't make one up, and one that waits for nothing can't begin too soon. */
export const canDo = (fault: Fault, s: Writing): boolean => {
  const own = s.writes.filter((w) => w.act !== "ask" && w.onlyIf === undefined), fields = own.flatMap((w) => Object.values(w.fields)), asks = s.writes.some((w) => w.act === "ask" && w.onlyIf === undefined && Object.values(w.fields).some((f) => restsOn(f.from).length));
  switch (fault) {
    case "makes up a person's field": return fields.some((f) => settles(f.from) === "person");
    case "begins without its input": return s.inputs.some((i) => i.missing.does !== "go on");
    case "ignores a change": return s.inputs.some((i) => (i.changed.does === "open again" && shows(s, i.record.id)) || (i.takenBack.does === "open again" && shows(s, i.record.id, true)));
    case "writes over what is done": return asks || own.some((w) => differs(s, w));
    case "never looks": return asks || own.some((w) => followsWords(s, w));
    case "writes one too many": return s.writes.some((w) => w.act !== "modify");
    default: return true;
  }
};

type Handle = TypedHandle<Record<string, unknown>>;
const top = (path: string): string => stepsIn(path)[0]!;
const tops = (w: Write, by: (_: ReturnType<typeof settles>) => boolean): readonly string[] => [...new Set(Object.entries(w.fields).filter(([, f]) => by(settles(f.from))).map(([p]) => top(p)))];
const filledAt = (v: unknown, p: string): boolean => valuesAt(v, p).some((x) => x !== null && x !== "" && !(Array.isArray(x) && !x.length));
const at$ = (v: unknown, at: string): string => JSON.stringify(leavesOf(v).filter(([x]) => x === at).map(([, y]) => y));

/** The element of an activity as it will stand once it names every input it reads and every record it leaves. */
export const elementFor = (s: Writing): Element => {
  const stored = (record: Write["record"]) => ({ record, type: "stored" as const, place: "inside" as const });
  return { ...pcfElements.find((e) => e.id === s.activity)!, outputs: s.writes.map((w) => stored(left(w))), inputs: s.inputs.map((i) => ({ record: i.record, place: "inside" as const })) };
};

/** An activity built from its specification, to the letter or with one fault. */
export const builtFrom = (s: Writing, fault?: Fault): Activity => {
  const of = (f: Facts, r: InputRule["record"]): readonly Rec[] => f.records.get(placeOf(r)) ?? [];
  const inputs = s.inputs.map((i) => ({ i, first: inputIn(s, i, 1).value }));
  const business = (f: Facts): readonly Record$[] => s.inputs.flatMap((i) => of(f, i.record).slice(0, 1).map((r) => ({ record: i.record, id: r.id, value: r.value as Record<string, Json> })));
  /** The inputs that say something else than in the first round, which only a test can tell. A real build compares what it reads. */
  const other = (f: Facts, only: boolean): ReadonlySet<string> => new Set(inputs.flatMap(({ i, first }) => {
    const [r] = of(f, i.record), gone = !r || (isBack(r.value["status"]) && r.value["status"] !== first["status"] && !s.writes.some((w) => w.act === "modify" && w.record.id === i.record.id && "status" in w.fields));
    const mine = s.writes.flatMap((w) => w.act === "modify" && w.record.id === i.record.id ? Object.keys(w.fields).map(top) : []);
    const same = !gone && Object.keys(first).every((k) => mine.includes(k) || at$({ [k]: first[k] }, k) === at$({ [k]: r.value[k] }, k) && JSON.stringify(leavesOf(first[k])) === JSON.stringify(leavesOf(r.value[k])));
    return same || (only && (gone ? i.takenBack : i.changed).does === "keep") ? [] : [i.record.id];
  }));
  /** Whether a record holds words from before a change that opens it again. */
  const stale = (w: Write, r: Rec, f: Facts): boolean => {
    if (fault === "ignores a change") return false;
    if (isBack(r.value["status"])) return false;
    const opened = other(f, true), was = offered(w, "model", 1, business(f), f.today), now = offered(w, "model", 2, business(f), f.today);
    return leavesOf(r.value).some(([at, v]) => { const rule = ruleAt(w, at); return rule !== null && settles(rule[1]) === "worker" && rule[1].some((x) => opened.has(x.split(".")[0]!)) && at$(was, at) !== at$(now, at) && at$(was, at) === at$(r.value, at) && v !== null; });
  };
  const missing = (w: Write, r: Rec): boolean => Object.entries(w.fields).some(([p, x]) => settles(x.from) !== "person" && !w.later?.includes(top(p)) && !filledAt(r.value, p));
  const saidByPerson = (w: Write, r: Rec, f: Facts): boolean => [1, 2].some((n) => { const theirs = offered(w, "person", n as Round, business(f), f.today); return leavesOf(theirs).every(([at]) => { const rule = ruleAt(w, at); return rule === null || settles(rule[1]) !== "person" || at$(theirs, at) === at$(r.value, at) || /(^|_)by$|^status$/.test(at.split(".").at(-1)!); }); });
  /** Whether a person gave words that rest on something that changed since. */
  const olderWords = (w: Write, r: Rec, f: Facts): boolean => {
    const opened = other(f, true), was = offered(w, "person", 1, business(f), f.today), now = offered(w, "person", 2, business(f), f.today);
    return fault !== "ignores a change" && leavesOf(was).some(([at]) => { const rule = ruleAt(w, at); return rule !== null && settles(rule[1]) === "person" && at !== "status" && rule[1].some((x) => opened.has(x.split(".")[0]!)) && at$(was, at) !== at$(now, at) && at$(was, at) === at$(r.value, at); });
  };
  const own = s.writes.filter((w) => w.act !== "ask"), asks = s.writes.filter((w) => w.act === "ask");
  const newId = (w: Write): string => w.act === "modify" ? idOf(w.record) : `test-new-${w.record.id}`;
  const standing = (w: Write, f: Facts): Rec | undefined => of(f, w.record).find((r) => r.id === newId(w));
  const askId = (w: Write): string => requestIdFor(w.record, { type: w.record, id: "test-wanted" });

  /** Whether one that is written only sometimes would have to name a record that is not there. */
  const nothingToName = (w: Write, f: Facts): boolean => w.onlyIf !== undefined && Object.values(w.fields).some((x) => settles(x.from) === "reference" && !x.from.some((y) => business(f).some((r) => r.record.id === y.split(".")[0])));

  /** What code settles in a draft: the day, the reference, and that nobody has said the person's part yet. */
  const settled = (w: Write, d: Rec, f: Facts, was: Rec | undefined): Rec => {
    const right = offered(w, "clean", 1, business(f), `${f.today.slice(0, 10)}T09:00:00.000Z`), needed = sampleOf(w.record, []).value;
    let v = d.value as Record<string, Json>;
    // Beside the fields it writes, what stood in a record stays.
    if (was) for (const k of new Set(Object.keys(w.fields).map(top))) if (k in v && was.value[k] !== undefined) v = { ...v, [k]: leavesOf(v[k], k).filter(([at]) => ruleAt(w, at) !== null || !leavesOf(was.value[k], k).some(([x]) => x === at)).reduce<Json>((o, [at, x]) => put(o, at.slice(k.length), x), was.value[k] as Json) };
    for (const [at, x] of leavesOf(right)) { const rule = ruleAt(w, at); if (rule && (["clock", "reference"].includes(settles(rule[1])) || (settles(rule[1]) === "worker" && namesInput(w.record.id, at, business(f))))) v = put(v, at, x) as Record<string, Json>; }
    // With the record it would name not there, it names none.
    for (const [p, x] of Object.entries(w.fields)) if (settles(x.from) === "reference" && !p.endsWith("citations[].ref") && !x.from.some((y) => business(f).some((r) => r.record.id === y.split(".")[0]))) {
      const bare = without(v, stepsIn(p)) as Record<string, Json>, list = { ...bare, [top(p)]: [] };
      const steps = stepsIn(p), less = steps.map((_, n) => without(bare, steps.slice(0, steps.length - n)) as Record<string, Json>);
      v = [bare, list, ...less].find((y) => !wrongWith(w.record, y).length) ?? v;
    }
    if (w.later && !(was && saidByPerson(w, was, f))) for (const k of w.later) v = without(v, [k]) as Record<string, Json>;
    if (fault === "makes up a person's field") return { ...d, value: v };
    for (const [p, x] of Object.entries(w.fields)) if (settles(x.from) === "person") {
      const old = was?.value[top(p)] as Json | undefined;
      if (p === "status") { v = { ...v, status: old ?? sampleOf(w.record, ["status"]).value["status"]! }; continue; }
      if (was === undefined && top(p) in needed) continue;
      v = without(v, stepsIn(p)) as Record<string, Json>;
      if (old !== undefined) for (const [at, y] of leavesOf(old, top(p))) if (at === p || at.startsWith(`${p}.`) || at.startsWith(`${p}[]`)) v = put(v, at, y) as Record<string, Json>;
      // What is left of a part that can't stand without the person's half waits with it.
      if (wrongWith(w.record, v).some((x) => x.startsWith(top(p)))) v = old === undefined ? without(v, [top(p)]) as Record<string, Json> : { ...v, [top(p)]: old };
    }
    return { ...d, value: v };
  };
  const tasks: Record<string, Task> = {}, add = (t: Task): void => { tasks[`${s.activity}.N${Object.keys(tasks).length + 1}`] = t; };
  const rest = (w: Write) => s.inputs.map((i) => i.record).filter((r) => r.id !== w.record.id);
  const inputsShown = (f: Facts): Record<string, unknown> => Object.fromEntries(s.inputs.map((i) => [i.record.id, of(f, i.record).map((r) => r.value)]));
  if (fault === "writes nothing") for (const w of s.writes) add(task.code.compute({ title: "Do nothing", reads: s.inputs.map((i) => placeOf(i.record)), writes: placeOf(w.act === "ask" ? Request : w.record), compute: () => [] }));
  else {
    for (const w of own) {
      const record = w.record as Handle, mine = tops(w, (by) => by !== "person"), fields = [...new Set([...mine, ...Object.keys(sampleOf(w.record, Object.keys(w.fields)).value)])].filter((k) => k !== "id");
      const whole = fault === "copies the model", owns = (whole ? fields : [...new Set([...mine, ...Object.keys(w.fields).map(top)])]) as [string, ...string[]];
      const due = (r: Rec | undefined, f: Facts): boolean => fault === "writes over what is done" || (r === undefined ? true : stale(w, r, f) || (w.act === "modify" && missing(w, r)) || (w.later !== undefined && saidByPerson(w, r, f) && !filledAt(r.value, w.later[0])));
      const finish = whole ? undefined : (d: Rec, f: Facts): Rec => settled(w, d, f, standing(w, f));
      const text = { id: "write", text: "Write the record." };
      if (fault === "never looks") add(task.code.compute({ title: "Write", act: w.act === "create" ? create(record) : modify(record, owns), reads: [], mayRead: [w.record, ...rest(w)], compute: (f) => { const r = standing(w, f); return r && !due(r, f) ? [] : [settled(w, { id: newId(w), value: { ...r?.value, ...offered(w, "model", 1, business(f), f.today), ...("id" in (r?.value ?? { id: "" }) ? { id: newId(w) } : {}) } }, f, r)].map((x) => ({ ...x, value: JSON.parse(JSON.stringify(x.value).replaceAll("the model", "the program")) })); } }));
      else {
        if (w.act === "create" || s.inputs.some((i) => i.record.id === w.record.id && i.missing.does === "go on")) add(task.worker.generate({ title: "Write it", prompt: text, act: create(record), reads: [], mayRead: [w.record, ...rest(w)], fills: ["id", ...fields], each: (f) => standing(w, f) || nothingToName(w, f) ? [] : [{ about: newId(w), inputs: inputsShown(f) }], ...(finish ? { finish } : {}) }));
        add(task.worker.generate({ title: "Write it again", prompt: text, act: modify(record, owns), reads: [w.record], mayRead: rest(w), fills: ["id", ...owns], each: (f) => { const r = standing(w, f); return r && due(r, f) ? [{ about: newId(w), inputs: inputsShown(f) }] : []; }, ...(finish ? { finish } : {}) }));
      }
      const signs = "status" in w.fields && settles(w.fields["status"]!.from) === "person", theirs = tops(w, (by) => by === "person").filter((k) => k !== "status");
      if ((theirs.length || signs) && !whole && fault !== "makes up a person's field") add(task.person({
        title: "Ask", act: modify(record, [...theirs, ...(signs ? ["status"] : [])] as [string, ...string[]]), reads: [w.record], mayRead: rest(w), asks: { id: "ask", text: "What do you say?" }, fill: theirs,
        confirm: (_r, f) => (signs ? { status: offered(w, "person", 1, business(f), f.today)["status"] } : {}),
        only: (r, f) => r.id === newId(w) && ((signs && r.value["status"] !== offered(w, "person", 1, business(f), f.today)["status"]) || !saidByPerson(w, r, f) || olderWords(w, r, f)),
      }));
      if (w.later && fault !== "never looks") add(task.worker.generate({ title: "Write what follows", prompt: text, act: modify(record, w.later), reads: [w.record], mayRead: rest(w), fills: ["id", ...w.later], each: (f) => { const r = standing(w, f); return r && due(r, f) ? [{ about: newId(w), inputs: inputsShown(f) }] : []; }, ...(finish ? { finish } : {}) }));
      if (w.later) add(task.person({ title: "Read what follows", act: modify(record, w.later), reads: [w.record], asks: { id: "read", text: "Is this what was seen?" }, confirm: () => ({}), only: (r, f) => r.held !== undefined && r.id === newId(w) && saidByPerson(w, r, f) && filledAt(r.value, w.later![0]) }));
    }
    for (const w of asks) {
      const standing = (f: Facts): Rec | undefined => of(f, Request).find((r) => r.id === askId(w)), rests = new Set(Object.values(w.fields).flatMap((x) => x.from.map((y) => y.split(".")[0]!)));
      const due = (r: Rec | undefined, f: Facts): boolean => r === undefined || fault === "writes over what is done" || (fault !== "ignores a change" && r.value["about"] !== requested(w, 2)["about"] && [...other(f, true)].some((x) => rests.has(x)));
      const code = (f: Facts, r: Rec | undefined) => ({ id: askId(w), wants: w.record.id, from: s.activity, basis: r?.value["basis"] ?? business(f).map((x) => `${x.record.id}/${x.id}`), raised: r?.value["raised"] ?? f.today.slice(0, 10), status: r?.value["status"] ?? "requested" });
      const both = { reads: [], mayRead: [Request, ...s.inputs.map((i) => i.record)] } as const, text = { id: "ask-for-it", text: "Say what is needed." };
      if (fault === "never looks") add(task.code.compute({ title: "Ask for it", act: create(Request), ...both, compute: (f) => standing(f) ? [] : [{ id: askId(w), value: { ...code(f, undefined), about: `Test words on the ${w.record.id} it needs` } }] }));
      else {
        const whole = fault === "copies the model";
        add(task.worker.generate({ title: "Ask for it", prompt: text, act: create(Request), ...both, fills: whole ? ["id", "wants", "about", "from", "basis", "raised", "status"] : ["id", "about"], each: (f) => standing(f) ? [] : [{ about: askId(w), inputs: inputsShown(f), ...(whole ? {} : { fixed: code(f, undefined) }) }] }));
        add(task.worker.generate({ title: "Ask for it again", prompt: text, act: modify(Request, ["about"]), reads: [Request], mayRead: s.inputs.map((i) => i.record), fills: ["id", "about"], each: (f) => { const r = standing(f); return r && due(r, f) ? [{ about: askId(w), inputs: inputsShown(f), fixed: { ...code(f, r) } }] : []; } }));
      }
    }
    if (fault === "writes one too many") {
      const w = own.find((x) => x.act === "create") ?? asks[0], id = "test-one-too-many";
      if (w) add(task.code.compute({ title: "One more", act: create((w.act === "ask" ? Request : w.record) as Handle), reads: [], mayRead: s.inputs.map((i) => i.record), compute: (f) => w.act === "ask" ? [{ id, value: { ...of(f, Request).find((r) => r.id === askId(w))?.value, id, from: "8.1.1.1" } }] : [settled(w, { id, value: { ...offered(w, "clean", 1, business(f), f.today), ...offered(w, "person", 1, business(f), f.today), id } }, f, undefined)] }));
    }
    if (fault === "writes another type") add(task.code.compute({ title: "Another", act: create(Request), reads: [], compute: (f) => [{ id: "test-another", value: { id: "test-another", wants: "bug", about: "Test words", from: s.activity, basis: [], raised: f.today, status: "requested" } }] }));
  }
  const begins = (i: InputRule, f: Facts): boolean => { const rs = of(f, i.record); return rs.length === 0 ? i.missing.does === "go on" : i.weak.does === "go on" || rs.every((r) => i.enough.fields.every((p) => filledAt(r.value, p))); };
  const done = (f: Facts): boolean => s.writes.every((w) => {
    if (w.act === "ask") return w.onlyIf !== undefined || of(f, Request).some((r) => r.value["from"] === s.activity && r.value["wants"] === w.record.id);
    const rs = w.act === "create" ? of(f, w.record) : of(f, w.record);
    return (rs.length > 0 || w.onlyIf !== undefined) && rs.every((r) => Object.keys(w.fields).every((p) => filledAt(r.value, p)));
  });
  const reads = [...new Set([...s.inputs.map((i) => placeOf(i.record)), ...s.writes.map((w) => placeOf(w.act === "ask" ? Request : w.record))])];
  return activity({
    title: "Built from its specification",
    entry: { says: "its inputs are there and good enough", reads: s.inputs.map((i) => placeOf(i.record)), holds: (f) => fault === "begins without its input" || s.inputs.every((i) => begins(i, f)) },
    exit: { says: "it left what it is to write", reads, check: (f) => { const ok = ["writes nothing", "copies the model"].includes(fault ?? "") || done(f); return { ok, why: ok ? "every record is there" : "a record or a field is not there" }; } },
    tasks,
  });
};
