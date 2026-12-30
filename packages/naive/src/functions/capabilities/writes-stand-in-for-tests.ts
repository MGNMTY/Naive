// A program made from a specification alone, for the test of the tests (./writes-stand-in-test.ts). No business ever runs it: it
// looks up what to write instead of working it out. It shows that a right build passes the runs of ./writes-run-for-tests.ts, but
// for two things ./writes-stand-in-test.ts names, and with one fault put in, that a wrong build does not.

import { Request } from "../../records/types/request.record.ts";
import { create, modify, placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import { activity, process as programOf, task, type Facts, type Program, type Task } from "../../engine/program/program.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { readSchema } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import type { Specification, Write } from "./specified.ts";
import { activityOf, casesOf, idOf, same, type Case } from "./writes-run-for-tests.ts";
import { schemaOf } from "./writes-held.ts";

type Values = Readonly<Record<string, unknown>>;
/** One thing a wrong build does. */
export type Fault = "writes nothing" | "always writes the example" | "makes up what a person must say" | "writes what is not due" | "leaves to the model what code settles" | "writes one more record" | "goes on from anything" | "shows the model nothing";
export const FAULTS: readonly Fault[] = ["writes nothing", "always writes the example", "makes up what a person must say", "writes what is not due", "leaves to the model what code settles", "writes one more record", "goes on from anything", "shows the model nothing"];

const by = (w: Write, how: "written" | "asked") => Object.entries(w.fields).filter(([, f]) => how in f).map(([k]) => k);
const pick = (v: Values, fields: readonly string[]): Values => Object.fromEntries(Object.entries(v).filter(([k]) => fields.includes(k)));
const required = (w: Write): readonly string[] => (readSchema(`${schemaOf(w.record.id)}.schema.json`) as { readonly required?: readonly string[] }).required ?? [];

/** The fields only a person can say that a new record cannot be without. The stand-in does not ask for them first. */
export const askedFirst = (w: Write): readonly string[] => (w.act === "create" ? by(w, "asked").filter((f) => required(w).includes(f)) : []);

/** A value like the one given that says something else, so that a record can be there before a person has said it. */
const other = (v: unknown): readonly unknown[] => {
  if (typeof v === "string") return /^\d{4}-\d\d-\d\d$/.test(v) ? ["2000-01-01"] : [`${v} (not said yet)`, `${v}-not-said-yet`];
  if (typeof v === "number") return [v + 1, v / 2];
  if (Array.isArray(v) && !v.length) return [["Not said yet"], ["not-said-yet"]];
  if (Array.isArray(v)) return v.flatMap((x, i) => other(x).map((o) => v.with(i, o)));
  return v !== null && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => other(x).map((o) => ({ ...v, [k]: o }))) : [];
};
/** The other values of a field that takes one of a list. */
const listed = (w: Write, field: string, v: unknown): readonly unknown[] => ((readSchema(`${schemaOf(w.record.id)}.schema.json`) as { readonly properties?: Readonly<Record<string, { readonly enum?: readonly unknown[] }>> }).properties?.[field]?.enum ?? []).filter((x) => x !== v);
const holding = (w: Write, value: Values): Values => askedFirst(w).reduce<Values>((so, f) => {
  const found = [...other(value[f]), ...listed(w, f, value[f])].map((o) => ({ ...so, [f]: o })).find((x) => validateValue(`${schemaOf(w.record.id)}.schema.json`, x).status === 0);
  if (!found) throw new Error(`no other value for ${w.record.id}.${f}`);
  return found;
}, value);

export const standIn = (id: string, s: Specification, fault?: Fault): Program => {
  const element = elements.find((e) => id === e.id || id.startsWith(`${e.id}.`) && e.level === 3);
  if (!element) throw new Error(`no process holds ${id}`);
  const cases = casesOf(s);
  let found: Case | undefined;
  const stands = (f: Facts, c: Case): boolean => s.reads.every((r) => {
    const there = f.records.get(placeOf(r.record)) ?? [], want = c.inputs.get(r.record.id);
    return want ? there.length === 1 + (c.also.get(r.record.id)?.length ?? 0) && there.some((x) => same(x.value, JSON.parse(JSON.stringify(want)))) : there.length === 0;
  });
  // The first look is at the business as it was found. What the run writes later never changes which case it is.
  const caseIn = (f: Facts): Case | undefined => (found ??= cases.find((c) => c.day === f.today && stands(f, c)) ?? cases.find((c) => stands(f, c)));
  const leaves = (f: Facts, n: number): Values | null => {
    const c = caseIn(f), w = s.writes[n], first = cases[0]?.leaves[n] ?? null;
    if (!c || !w || fault === "writes nothing") return null;
    if (fault === "always writes the example") return c.leaves[n] ? { ...(w.act === "modify" ? c.inputs.get(w.record.id) : {}), ...pick(first ?? w.example, Object.keys(w.fields)) } : null;
    if (fault === "writes what is not due" || (fault === "goes on from anything" && c.holds)) return c.leaves[n] ?? { ...(w.act === "modify" ? c.inputs.get(w.record.id) : {}), ...w.example };
    return c.leaves[n] ?? null;
  };
  const inputs = (f: Facts): Values => (fault === "shows the model nothing" ? {} : Object.fromEntries(s.reads.map((r) => [r.record.id, [caseIn(f)?.inputs.get(r.record.id) ?? "none", ...caseIn(f)?.also.get(r.record.id) ?? []]])));
  const tasks: Record<string, Task> = {};
  let n = 0;
  const add = (t: Task): void => { tasks[`${id}.N${++n}`] = t; };
  for (const [at, w] of s.writes.entries()) {
    const record = w.record as TypedHandle<Values>, one = (v: Values | null) => idOf(s, w, v), written = by(w, "written"), asked = fault === "makes up what a person must say" ? [] : by(w, "asked");
    const only = onlyIdOf(placeOf(w.record)), fields = Object.keys(w.fields) as [string, ...string[]];
    const before = asked.filter((f) => !askedFirst(w).includes(f)), settled = fields.filter((f) => !written.includes(f) && !before.includes(f));
    const act = w.act === "create" ? create(record) : modify(record, [...fields.filter((f) => !before.includes(f)), ...before] as [string, ...string[]]);
    // A person's yes or no settles the state of a new record, which starts proposed.
    const judged = w.act === "create" && asked.includes("status");
    const code = (v: Values): Values => ({ ...pick(asked.length ? holding(w, v) : v, settled), ...(judged ? { status: "proposed" } : {}) });
    const reads = s.reads.map((r) => r.record);
    // A change only a person's yes brings about is made by that yes, so a no leaves the record as it was.
    const withYes = w.act === "modify" && w.due?.by === "person" && !written.length;
    if (written.length) {
      const fills = fault === "leaves to the model what code settles" ? fields : ["id", ...written];
      add(task.worker.generate({
        title: `Write the ${w.record.id}`, act, reads: [], mayRead: reads, fills, prompt: { id: `write-${at}`, text: "Write it." },
        each: (f) => { const v = leaves(f, at); return v ? [{ ...(only === null ? { about: one(v) } : {}), inputs: inputs(f), fixed: { ...("id" in v ? { id: one(v) } : {}), ...(fault === "leaves to the model what code settles" ? {} : code(v)) } }] : []; },
      }));
    } else if (settled.length && !withYes) {
      add(task.code.compute({
        title: `Settle the ${w.record.id}`, act, reads: [], mayRead: reads,
        compute: (f) => { const v = leaves(f, at); return v ? [{ id: only ?? one(v), value: { ...(w.act === "modify" ? caseIn(f)?.inputs.get(w.record.id) : {}), ...code(v) } }] : []; },
      }));
    }
    if (asked.length) add(task.person({
      title: `Ask about the ${w.record.id}`, act: modify(record, withYes ? fields : asked as [string, ...string[]]), reads: [], mayRead: [...reads, w.record], asks: { id: `ask-${at}`, text: `What do you say about this ${w.record.id}?` },
      mayFill: judged ? asked.filter((k) => k !== "status") : asked, ...(judged ? { reject: (why: string) => ({ status: "retired", reason: why }) } : {}), confirm: judged ? () => ({ status: "active" }) : withYes ? (_r, f) => pick(leaves(f, at) ?? {}, settled) : () => ({}), only: (r, f) => { const v = leaves(f, at); return v !== null && r.id === (only ?? one(v)) && !asked.every((k) => same(r.value[k], v[k])); },
    }));
  }
  if (fault === "writes one more record") add(task.code.compute({
    title: "Ask for more", act: create(Request), reads: [], compute: (f) => (caseIn(f)?.holds ? [] : [{ id: "one-more", value: { id: "one-more", wants: "goal", about: "One more thing", from: id, status: "requested" } }]),
  }));
  const name = element ? activityOf({ element }, id) : id;
  return programOf(element as Parameters<typeof programOf>[0], { title: "A stand-in", maxTries: 1, activities: { [name]: activity({
    title: s.leaves,
    entry: { says: `${s.reads.map((r) => r.record.id).join(" and ")} in order`, reads: s.reads.map((r) => placeOf(r.record)), holds: (f) => caseIn(f) !== undefined && (fault === "goes on from anything" || caseIn(f)?.holds === undefined) },
    exit: { says: s.leaves, reads: s.writes.map((w) => placeOf(w.record)), check: (f) => {
      const open = s.writes.filter((w, at) => leaves(f, at) !== null && w.due?.by !== "person" && !(f.records.get(placeOf(w.record)) ?? []).some((r) => r.id === (onlyIdOf(placeOf(w.record)) ?? idOf(s, w, leaves(f, at)))));
      return open.length ? { ok: false, why: `no ${open.map((w) => w.record.id).join(" and no ")}` } : { ok: true, why: s.leaves };
    } },
    tasks,
  }) } });
};
