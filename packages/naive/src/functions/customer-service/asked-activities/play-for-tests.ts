// Plays what an activity asks a person (./asked.ts) on the real runner, the real door and a folder of files. The person
// is played by the test, and no model is called.

import { process as programOf, type Program } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { validateValue } from "../../../records/validate.ts";
import { onBusiness, type Ran, type TestBusiness } from "../business-for-tests.ts";
import { patched, TODAY, type Value } from "../silent-activities/shape.ts";
import type { Asked, Given, Settled } from "./asked.ts";

/** The program with this activity and nothing else, so what is read is what it leaves and never what a neighbour did. */
const alone = (p: Program, activity: string): Program => {
  const { element, id, ...def } = p, own = def.activities[activity] ?? (id === activity ? Object.values(def.activities)[0] : undefined);
  if (!own) throw new TypeError(`${id} has no activity ${activity}`);
  return programOf(element, { ...def, requires: {}, activities: id === activity ? def.activities : { [activity]: own } });
};

const sorted = (v: unknown): unknown => (Array.isArray(v) ? v.map(sorted) : typeof v === "object" && v !== null ? Object.fromEntries(Object.entries(v).toSorted(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v);
const show = (v: unknown): string => JSON.stringify(sorted(v)) ?? "nothing";
/** The same example about another one: every id that says one says two. */
const second = <T>(v: T): T => JSON.parse(JSON.stringify(v).replaceAll(/\bone\b/g, "two")) as T;

/** Every run the loop would start: the business's own, and one for each record in a program that runs once for each. */
const runs = async (b: TestBusiness, p: Program): Promise<readonly Ran[]> => {
  const out = [await b.run()];
  if (p.subject) for (const r of b.records(p.subject)) out.push(await b.run(String(r["id"])));
  return out;
};
const put = (b: TestBusiness, given: Given): void => { for (const [type, value] of given) b.put(type, value); };
/** The record as it is kept, without its id, or null. */
const kept = (b: TestBusiness, type: RecordHandle, id: string): Value | null => {
  const r = b.records(type).find((x) => x["id"] === id);
  return r ? Object.fromEntries(Object.entries(r).filter(([k]) => k !== "id" && k !== "updated" && k !== "venture")) : null;
};
/** The run that asks about a record. */
const asks = (all: readonly Ran[], id: string): Ran | undefined => all.find((r) => r.asks.has(id));
const same = (what: string, got: unknown, want: unknown): readonly string[] => (show(got) === show(want) ? [] : [`${what} is ${show(got)} and not ${show(want)}`]);
const wrong = (...parts: readonly (readonly string[])[]): string | null => parts.flat().join("; ") || null;
const noAsk = (all: readonly Ran[], id: string): readonly string[] => (asks(all, id) ? [`${id} is asked about`] : []);
/** The one activity that asks two things of a record in turn goes on to the second: never the first again, and nothing else. */
const goesOn = (now: string | undefined, before: string | undefined, next: string): readonly string[] =>
  (now !== undefined && now !== before && now.includes(next) && !before?.includes(next) ? [] : [`the next question is ${now ?? "never put"} and does not ask: ${next}`]);
const told = (all: readonly Ran[]): string => all.map((r) => `${r.subject ?? "the business"} ${r.trace.outcome}: ${r.trace.why}`).join(" | ");

/** One thing the specification says. `holds` answers what is wrong, or null. */
export type Case = { readonly says: string; readonly holds: (_p: Program) => Promise<string | null> };
type Play = (_b: TestBusiness, _p: Program) => Promise<string | null>;

const on = (activity: string, given: Given, play: Play) => async (program: Program): Promise<string | null> => {
  const p = alone(program, activity);
  let out: string | null = "it never ran";
  await onBusiness(p, TODAY, async (b) => { put(b, given); out = await play(b, p); });
  return out;
};

export const casesOf = (s: Asked): readonly Case[] => {
  const name = `${s.activity}${s.about ? `, ${s.about}` : ""}`, case_ = (says: string, play: Play, given: Given = s.given): Case => ({ says: `${name}: ${says}`, holds: on(s.activity, given, play) });
  /** The question about the example, or why there is none. */
  const first = async (b: TestBusiness, p: Program): Promise<Ran> => { const all = await runs(b, p), r = asks(all, s.id); if (!r) throw new Error(`nobody is asked about ${s.id}. ${told(all)}`); return r; };
  const answers = (what: string, fill: Value | null, becomes: Value): Case => case_(what, async (b, p) => {
    const r = await first(b, p), text = r.asks.get(s.id);
    await b.say(r, { answer: "confirm", ...(fill ? { fill } : {}) }, s.id);
    const got = kept(b, s.writes, s.id), valid = validateValue(`${s.writes.id}.schema.json`, { id: s.id, ...got });
    const before = b.records(s.writes), again = await runs(b, p);
    return wrong(same("the record", got, becomes), valid.status === 0 ? [] : [`it is no valid record: ${valid.stdout}${valid.stderr}`], s.also ? same("the other record", kept(b, s.also.writes, s.also.id), s.also.becomes) : [],
      s.next === undefined ? noAsk(again, s.id) : goesOn(asks(again, s.id)?.asks.get(s.id), text, s.next), same("what a second run left", b.records(s.writes), before));
  });
  const asksFirst = case_("before anyone answers it writes only what the records say, and asks about it", async (b, p) => {
      const r = await first(b, p), text = r.asks.get(s.id) ?? "", missing = s.shows.filter((w) => !text.includes(w));
      return wrong(same("the record", kept(b, s.writes, s.id), s.stands), missing.length ? [`the question does not show ${missing.join(", ")}: ${text}`] : []);
  });
  /** A case in which nothing happens counts only for a program that asks when it should. */
  const unless = (c: Case): Case => ({ ...c, holds: async (p) => (await asksFirst.holds(p)) ?? c.holds(p) });
  return [
    asksFirst,
    answers("a yes writes what the person said beside what the records say, once, and nobody is asked again", s.answer, s.becomes),
    ...(s.plain ? [answers("a yes with nothing filled in says that all is well", null, s.plain)] : []),
    ...s.sent_back.map((x) => case_(`a yes is sent back when ${x.when}`, async (b, p) => {
      const after = await b.say(await first(b, p), { answer: "confirm", ...(Object.keys(x.fill).length ? { fill: x.fill } : {}) }, s.id);
      return wrong(same("the record", kept(b, s.writes, s.id), s.stands), after.asks.has(s.id) ? [] : [`it is not asked again: ${told([after])}`], JSON.stringify(after.trace.lines).includes(x.why) ? [] : [`the reason does not say ${x.why}`]);
    })),
    case_("a no writes nothing of it", async (b, p) => {
      const r = await first(b, p);
      await b.say(r, { answer: "reject" }, s.id);
      return wrong(same("the record", kept(b, s.writes, s.id), s.stands));
    }),
    ...s.quiet.map((q) => {
      const given = s.given.flatMap(([type, value]): Given => (type.id !== q.record.id ? [[type, value]] : q.as === null ? [] : [[type, patched(value, q.as)]]));
      const before = given.find(([type, value]) => type.id === s.writes.id && value["id"] === s.id)?.[1];
      return unless(case_(`nobody is asked and nothing is written when ${q.when}`, async (b, p) => {
        const all = await runs(b, p);
        return wrong(noAsk(all, s.id), same("the record", kept(b, s.writes, s.id), before ? Object.fromEntries(Object.entries(before).filter(([k]) => k !== "id")) : null));
      }, given));
    }),
    case_("one that nobody answers for holds up no other", async (b, p) => {
      const other = second(s.id), all = await runs(b, p), mine = asks(all, s.id);
      if (!mine || !asks(all, other)) return `${s.id} and ${other} are not both asked about. ${told(all)}`;
      await b.say(mine, { answer: "confirm", fill: s.answer }, s.id);
      const again = await runs(b, p);
      return wrong(same("the first", kept(b, s.writes, s.id), s.becomes), same("the second", kept(b, s.writes, other), second(s.stands)), asks(again, other) ? [] : [`${other} is not asked about any more`]);
    }, [...s.given, ...second(s.given.map(([, value]) => value)).flatMap((value, i): Given => { const type = s.given[i]?.[0]; return type ? [[type, value]] : []; })]),
  ];
};

export const settledCase = (s: Settled): Case => ({
  says: `${s.activity}: ${s.says}`,
  holds: on(s.activity, s.given, async (b, p) => {
    const all = await runs(b, p), got = kept(b, s.writes, s.id);
    await runs(b, p);
    return wrong(got ? [] : [told(all)], same("the record", got, s.becomes), same("a second run", kept(b, s.writes, s.id), got));
  }),
});
