// Proves the acceptance tests of silent-activities.ts can pass, and that a wrong build fails them. Every one of those tests
// is red today, and a test nothing can pass says nothing. So the activities below are built here to the specification, in
// stand-in programs no business ever runs: with them every case holds, and each fault put into them is found.
//   node packages/naive/src/functions/human-capital/run-one-activity-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { create, filesOf, modify, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { activity, process as programFor, task, type Facts, type Program, type Rec } from "../../engine/program/program.ts";
import { programs } from "./programs.ts";
import { type Case, problemsOf, seedOf, valuesAt } from "./run-one-activity-for-tests.ts";
import { type Given, type Input, SILENT, type Silent } from "./silent-activities.ts";

type Fault = "writes nothing" | "leaves code's fields to the model" | "answers for the person" | "never shows the model its inputs" | "ignores a change" | "draws up what a person answered" | "writes one record too many" | "takes any input" | "waits for nothing" | "hides what it went without";
/** Whether a record is good enough, as the inputs of the activities below say it. */
const fine = (type: string, v: Rec["value"]): boolean => {
  if (type === "goal") return v["status"] === "active";
  if (type === "contract") return typeof v["signed_on"] === "string" && v["status"] !== "void";
  if (type === "meeting") return v["status"] === "closed";
  return type !== "budget" || (Array.isArray(v["lines"]) && v["lines"].length > 0);
};
const OPEN = ["requested", "open", "proposed"];

const built = (s: Silent, fault?: Fault): Program => {
  const real = programs.find((p) => s.activity === p.id || s.activity.startsWith(`${p.id}.`));
  assert.ok(real);
  const record = s.writes.record as TypedHandle<Record<string, unknown>>, place = placeOf(record), fields = s.writes.fields(s.activity);
  const by = (who: "code" | "worker"): string[] => Object.keys(fields).filter((k) => fields[k]?.by === who);
  const given = (f: Facts): Given => ({ now: `${f.today}T09:00:00Z`, first: `${f.today}T09:00:00Z`, inputs: s.from.flatMap(({ reads }) => (f.records.get(placeOf(reads)) ?? []).filter((r) => fault === "takes any input" || fine(reads.id, r.value))
    .map((r) => ({ type: reads.id, place: placeOf(reads), id: filesOf(reads)[0]?.includes("*") ? r.id : null, value: r.value }))) });
  const settled = (f: Facts): Record<string, unknown> => Object.fromEntries(Object.entries(fields).flatMap(([k, x]) => (x.by === "code" ? [[k, x.is(given(f))]] : [])));
  const id = (f: Facts): string => String(settled(f)["id"]), mine = (f: Facts): Rec | undefined => (f.records.get(place) ?? []).find((r) => r.id === id(f));
  const has = (f: Facts, i: Input): boolean => given(f).inputs.some((x) => x.type === i.reads.id);
  const stale = (f: Facts): boolean => {
    const m = mine(f), said = JSON.stringify(m?.value), told = given(f).inputs.flatMap((g) => valuesAt(g.value, s.from.find((i) => i.reads.id === g.type)?.tells ?? ""));
    return m !== undefined && (f.behind ?? []).some((b) => b.place === place && b.id === m.id) && fault !== "ignores a change" && (fault === "draws up what a person answered" || OPEN.includes(String(m.value["status"]))) && told.some((v) => !said.includes(String(v)));
  };
  const needed = s.from.filter((i) => i.without === "waits"), other = s.from.filter((i) => i.without === "goes on");
  const shown = (f: Facts): Record<string, unknown> => (fault === "never shows the model its inputs" ? {} : Object.fromEntries(given(f).inputs.map((i) => [i.type, i.value])));
  const code = (f: Facts): Record<string, unknown> => (fault === "leaves code's fields to the model" ? { id: id(f) } : { ...settled(f), ...(fault === "answers for the person" ? (record.id === "decision-record" ? { answer: "Made up" } : record.id === "org-unit" ? { head: { person: "made-up" } } : { status: "approved" }) : {}) });
  const again = [...by("worker"), ...(s.writes.wants ? ["basis"] : [])] as [string, ...string[]], reads = needed.map((i) => i.reads), mayRead = [...other.map((i) => i.reads), record];
  const kept = (f: Facts): Record<string, unknown> => Object.fromEntries(Object.entries({ ...mine(f)?.value, ...(s.writes.wants ? { basis: settled(f)["basis"] } : {}) }).filter(([k]) => !by("worker").includes(k)));
  const N = s.activity;
  return programFor(real.element, { title: "A stand-in", maxTries: 1, behind: true, activities: { [N]: activity({
    title: "Write it",
    entry: { says: `there is a good ${needed.map((i) => placeOf(i.reads)).join(" and a good ")}`, reads: s.from.map((i) => placeOf(i.reads)), holds: (f) => fault === "waits for nothing" || needed.every((i) => has(f, i)) },
    exit: { says: "it is written", reads: [place], check: (f) => {
      const off = fault === "hides what it went without" ? [] : other.filter((i) => !has(f, i)).map((i) => placeOf(i.reads));
      return fault !== "writes nothing" && (!mine(f) || stale(f)) ? { ok: false, why: "not written, or an input changed" } : { ok: true, why: "written", ...(off.length ? { lowers: `without ${off.join(", ")}` } : {}) };
    } },
    tasks: {
      [`${N}.N1`]: task.worker.generate({ title: "Write it", act: create(record), reads, mayRead, fills: fault === "leaves code's fields to the model" ? Object.keys(fields) : by("worker"), prompt: { id: "write", text: "WRITE" }, each: (f) => (mine(f) || fault === "writes nothing" ? [] : [{ about: id(f), inputs: shown(f), fixed: code(f) }]) }),
      [`${N}.N2`]: task.worker.generate({ title: "Write it again", act: s.writes.wants ? { ...modify(record, again), raisedHere: true as const } : modify(record, again), reads, mayRead, fills: by("worker"), prompt: { id: "again", text: "AGAIN" }, each: (f) => (stale(f) ? [{ about: id(f), inputs: shown(f), fixed: kept(f) }] : []) }),
      ...(fault === "writes one record too many" ? { [`${N}.N3`]: task.code.compute({ title: "Write another", act: create(record), reads, mayRead, compute: (f) => { const m = mine(f); return m ? [{ id: "one-too-many", value: { ...m.value, id: "one-too-many" } }] : []; } }) } : {}),
    },
  }) } });
};

/** What is wrong in every case of one activity, or in every case of one kind. */
const allOf = async (s: Silent, p: Program, only?: Case): Promise<readonly string[]> => {
  const out: string[] = [], look = async (when: Case, i?: Input): Promise<void> => { if (only && when !== only) return; out.push(...(await problemsOf(s, p, when, i)).map((x) => `${when}${i ? ` ${i.reads.id}` : ""}: ${x}`)); };
  await look("good");
  for (const i of s.from) for (const when of ["missing", ...(i.enough === null ? [] : ["not good enough" as const]), ...(seedOf(i.reads).back ? ["taken back" as const] : []), "changed", "answered"] as const) await look(when, i);
  return out;
};
/** What names each fault, which begins with the case that finds it. */
const CASES: readonly Case[] = ["good", "missing", "not good enough", "changed", "answered"];
const FOUND: Readonly<Record<Fault, RegExp>> = {
  "writes nothing": /good: no \S+ \S+ was written/,
  "leaves code's fields to the model": /good: no \S+ \S+ was written|good: \w+ is undefined and not/,
  "answers for the person": /good: (\w+ was filled in, and nothing says it is to be|status is "approved" and not|no request \S+ was written)/,
  "never shows the model its inputs": /good: the model was never shown/,
  "ignores a change": /changed \S+: \w+ is .* and not/,
  "draws up what a person answered": /answered \S+: (the run did not finish|a person answered)/,
  "writes one record too many": /good: \S*one-too-many\S* was written too/,
  "takes any input": /not good enough \S+:/,
  "waits for nothing": /missing \S+: \S+ was written, and it needs/,
  "hides what it went without": /missing \S+: nothing says that the run is graded lower/,
};
// One that asks another function, one that asks the founder a question, and one that writes a record of its own.
for (const id of ["7.2.2.5", "7.1.2.2", "7.4.3"]) {
  const s = SILENT.find((x) => x.activity === id);
  assert.ok(s, `${id} is not specified`);
  void test(`${id}, built to its specification, passes every case`, async () => { assert.deepEqual(await allOf(s, built(s)), []); });
  for (const [fault, found] of Object.entries(FOUND) as [Fault, RegExp][]) void test(`${id}, built so that it ${fault}, is found`, async () => { assert.match((await allOf(s, built(s, fault), CASES.find((c) => found.source.startsWith(c)))).join("\n"), found); });
}
