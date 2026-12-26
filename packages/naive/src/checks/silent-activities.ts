// What a specification of the silent activities has to hold before a person reads it: every activity that writes
// nothing is covered, every field exists in its record type, and every value comes from something the activity reads.
import { definesPath, splitField, type Register } from "./check-document-contents.ts";
import { FACTS } from "../functions/finance/new-types.ts";
import type { Answer, Reads, SilentActivity } from "../functions/finance/silent-activities/shape.ts";

const looked = new Map<string, boolean>();
/** definesPath reads the schemas from disk, and one specification asks about the same few hundred fields many times. */
const defined = (type: string, path: string): boolean => {
  const key = `${type}.${path}`;
  const known = looked.get(key) ?? definesPath(type, path);
  looked.set(key, known);
  return known;
};
const inList = (answers: Reads): readonly Answer[] =>
  [...Object.values(answers.missing), answers.notGoodEnough, answers.changed, answers.takenBack];
/** `invoice.lines[].total` names a field. Words with a space name a person, a rule or an outside source. */
const isField = (source: string): boolean => /^[a-z][a-z0-9-]*\.[a-zA-Z_][\w.[\]]*$/.test(source);

const problemsOf = (a: SilentActivity): readonly string[] => {
  const out: string[] = [];
  const read = new Set(a.reads.map((r) => r.record.id));
  const need = (type: string, path: string, where: string) => {
    if (!defined(type, path)) out.push(`${where} names ${type}.${path}, which the schema does not define`);
  };
  const source = (from: string, where: string) => {
    if (!isField(from)) { if (!from.includes(" ")) out.push(`${where} comes from ${from}, which is neither a field nor words`); return; }
    const at = splitField(from);
    if (!at) return;
    need(at.type, at.path, where);
    if (!read.has(at.type)) out.push(`${where} comes from ${at.type}, which the activity does not read`);
  };
  for (const w of a.writes) {
    if (!w.fields.length) out.push(`${w.record.id} is written with no field`);
    for (const f of w.fields) {
      need(w.record.id, f.field, "a write");
      if (!f.from.length) out.push(`${w.record.id}.${f.field} comes from nothing`);
      for (const s of f.from) source(s, `${w.record.id}.${f.field}`);
    }
    if (w.record.data === "derived") out.push(`${w.record.id} is worked out on every read, so nothing writes it`);
  }
  for (const r of a.reads) {
    if (!r.fields.length) out.push(`${r.record.id} is read for no field`);
    for (const f of r.fields) need(r.record.id, f, "a read");
    for (const n of inList(r)) if ("days" in n && !(n.days > 0)) out.push(`${r.record.id} waits with no limit`);
  }
  if (read.size !== a.reads.length) out.push("one record type is read in two entries");
  for (const w of a.worksOut) for (const s of w.from) source(s, `"${w.what}"`);
  if (!a.reads.length && !a.waitsFor.length) out.push("it reads nothing");
  if (!a.writes.length && !("because" in a)) out.push("it writes nothing and gives no reason");
  return out.map((p) => `${a.activity}: ${p}`);
};

/** Everything wrong with a specification, as one line each. */
export const problemsIn = (specified: readonly SilentActivity[], register: Register, only = ""): readonly string[] => {
  // A type of new-types.ts was built after these activities were specified, so an activity that writes nothing else is still specified here.
  const silent = register.rows.filter((r) => r.writes.every((w) => w in FACTS) && `${r.activity}.`.startsWith(only)).map((r) => r.activity);
  const ids = specified.map((a) => String(a.activity));
  return [
    ...silent.filter((id) => !ids.includes(id)).map((id) => `${id}: it writes nothing on main and is not specified`),
    ...ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `${id}: it is specified twice`),
    ...ids.filter((id) => !silent.includes(id)).map((id) => `${id}: the register does not list it as writing nothing`),
    ...specified.flatMap(problemsOf),
  ];
};

/** The register's contents a specification would hold: the content's holder is a type the activity would write, and its field is one it fills. */
export const contentsHeldBy = (specified: readonly SilentActivity[], register: Register): readonly string[] =>
  specified.flatMap((a) => {
    const filled = new Set(a.writes.flatMap((w) => w.fields.map((f) => `${w.record.id}.${f.field}`)));
    const row = register.rows.find((r) => r.activity === a.activity);
    return (row?.contents ?? [])
      .filter((c) => c.state !== "held" && [...filled].some((f) => c.note.includes(`\`${f}\``) || c.note.includes(`\`${f}.`) || c.note.includes(`\`${f}[`)))
      .map((c) => `${a.activity} ${c.item}`);
  });
