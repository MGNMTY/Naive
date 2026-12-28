// A question as its person reads it on the page: plain words, each part they may fill in, and what each button does. Pure.
import { createHash } from "node:crypto";
import { meaningOf } from "../../engine/program/lacks.ts";
import { linesOf, missing, type OpenQuestion } from "../../engine/program/questions.ts";
import { typeAt } from "../../engine/program/records.ts";
import { readSchema } from "../../records/index.ts";
import { canon } from "../../store/postgres/records.ts";
import { inWords, named, programOf } from "../cli/process.ts";
import type { Button, Field, Shown } from "./statement.ts";

type Prop = { readonly type?: string | readonly string[]; readonly enum?: readonly unknown[] };
const isObject = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
const capital = (s: string): string => s.replace(/^./, (c) => c.toUpperCase());
/** `at_least` or `targets.t1.at_least` as a person reads it. */
const labelOf = (path: string): string => capital(path.split(".").filter((k, i, all) => !(k === "value" && i === all.length - 1 && i > 0)).map((k) => k.replaceAll("_", " ")).join(", "));

/** Every part of a held value that a person may change, by its path. A part with parts of its own is shown as those. */
const partsOf = (at: string, held: unknown): readonly { readonly at: string; readonly now: string; readonly many: boolean }[] => {
  if (isObject(held)) return "value" in held ? partsOf(`${at}.value`, held["value"]) : Object.entries(held).flatMap(([k, v]) => k === "id" ? [] : partsOf(`${at}.${k}`, v));
  if (Array.isArray(held) && held.some(isObject)) { const names = linesOf(held); return held.flatMap((x, i) => partsOf(`${at}.${names[i]!}`, x)); }
  return [{ at, now: held === undefined || held === null ? "" : Array.isArray(held) ? held.map(String).join("\n") : String(held), many: Array.isArray(held) }];
};
const fieldsOf = (q: Extract<OpenQuestion["asks"], { kind: "confirm" }>): readonly Field[] => {
  const props = q.schema === null ? {} : (readSchema(q.schema) as { readonly properties?: Readonly<Record<string, Prop>> }).properties ?? {}, lacking = missing(q);
  return q.fill.flatMap((key) => {
    const prop = props[key] ?? {}, parts = partsOf(key, q.record.value[key]);
    const options = prop.enum ? prop.enum.filter((x) => x !== null).map(String) : prop.type === "boolean" ? ["true", "false"] : null;
    return parts.map((p): Field => ({ at: p.at, label: labelOf(p.at), means: p === parts[0] ? meaningOf(q.schema, key) : null, needed: lacking.includes(key), many: p.many || (p.at === key && [prop.type].flat().includes("array")), options: p.at === key ? options : null, now: p.now }));
  });
};

/** The whole record, a line for each part, so nobody says yes to words they could not read. What they may fill in stands in its own box. */
const heldOf = (q: Extract<OpenQuestion["asks"], { kind: "confirm" }>): readonly string[] => Object.entries(q.record.value).filter(([k]) => !["id", "venture", "status"].includes(k) && !q.fill.includes(k)).flatMap(([k, v]) => {
  const lines = (at: string, held: unknown): readonly string[] => partsOf(at, held).filter((p) => p.now !== "").map((p) => `${labelOf(p.at)}: ${p.many ? `\n${p.now}` : p.now}`);
  return Array.isArray(v) && v.some(isObject) ? v.map((x, i) => `${labelOf(k)}, ${i + 1} of ${v.length}\n${isObject(x) ? Object.entries(x).filter(([part]) => part !== "id").flatMap(([part, held]) => lines(part, held)).join("\n") : String(x)}`) : lines(k, v);
});

const YES_NO: readonly Button[] = [{ answer: "yes", label: "Yes" }, { answer: "no", label: "No" }];
const buttonsOf = (q: OpenQuestion): readonly Button[] => q.asks.kind === "retry" ? [{ answer: "retry", label: "Try again" }, { answer: "end", label: "Stop this work" }]
  : q.lacks?.told ? [] : q.lacks?.tool ? [{ answer: "yes", label: "It is ready, go on" }, { answer: "no", label: "Not yet" }]
    : q.lacks ? [{ answer: "yes", label: "Save this and go on" }, { answer: "no", label: "I do not have it yet" }] : YES_NO;

/** `subject` is the record the run is for, when it is for one. */
export const shownOf = (q: OpenQuestion, business: string, subject: Readonly<Record<string, unknown>> | undefined): Shown => {
  const a = q.asks, p = q.program, program = programOf(p.process), words = (s: string): string => program ? inWords(program, s) : s;
  const at = { code: q.code, business, process: p.title, about: aboutOf(q, subject), since: q.since, waits: q.lacks?.waits ?? [], later: q.lacks?.later ?? null, letter: false, notes: [], buttons: buttonsOf(q) };
  if (a.kind === "retry") return { ...at, text: textOf(q), name: null, lines: a.why ? words(a.why).split("\n") : [], back: null, fields: [], why: "none" };
  return {
    ...at, text: textOf(q), name: q.lacks ? null : capital(named(a.type, a.record.id, a.record.value)),
    lines: [...(q.lacks ? [] : a.record.shows ? a.record.shows.split("\n") : heldOf(a)), ...(a.along?.length ? [`With a yes these go live too, and a no takes them back: ${a.along.join(", ")}`] : []), ...(a.record.given ? [`${a.record.given}.`] : [])],
    back: a.record.back ?? null, fields: q.lacks?.told ? [] : fieldsOf(a), why: a.whyNeeded ? "must" : a.why ? "may" : "none",
  };
};
/** What is asked, in one or two sentences. */
export const textOf = (q: OpenQuestion): string => q.asks.kind === "confirm" ? q.asks.text : `Naive tried ${q.asks.tries} times and could not finish "${q.program.activities.find((x) => x.id === q.activity)?.title ?? q.activity}". Should it try again?`;
export const aboutOf = (q: OpenQuestion, subject: Readonly<Record<string, unknown>> | undefined): string | null => q.program.subject && q.subject !== null ? named(typeAt(q.program.subject.place), q.subject, subject) : null;
/** Which sight of a question somebody had: all that is asked, and not when the run last put it or what else waits on it. */
export const seenOf = ({ since: _since, waits: _waits, ...asked }: Shown): string => createHash("sha256").update(canon(asked)).digest("hex");
