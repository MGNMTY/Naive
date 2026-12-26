// Checks the records of one business against its rules, and says which records break which rule.
//
//   Rules + records -> check -> what is found: the record, the rule, what it says, and whether it must be mended
//
// It finds, and it stops nothing: two writes at once can each be right and break a rule together. What may never be broken, not for a
// moment, is a guard in the database. Nothing that is found is kept: it is worked out again each time.
import { validateShacl } from "@rudof/rudof";
import { Data, Effect } from "effect";
import { type Asks, BASE, type Rules } from "./rules.ts";

export type Value = string | number | boolean | null;
export interface RecordRow { readonly type: string; readonly id: string; readonly fields: Readonly<Record<string, Value>> }
/** Which field names a record of which type: `{ "outreach.contact": "contact" }`. */
export type Links = Readonly<Record<string, string>>;
export interface Found { readonly record: string; readonly rule: string; readonly says: string; readonly must: boolean }
/** The records could not be checked. It is never the same as nothing found. */
export class NotChecked extends Data.TaggedError("NotChecked")<{ readonly message: string; readonly cause?: unknown }> {}

const ESCAPED: Readonly<Record<string, string>> = { '"': '\\"', "\\": "\\\\", "\n": "\\n", "\r": "\\r" };
const node = (type: string, id: string): string => `<${BASE}${type}/${encodeURIComponent(id)}>`;
const term = (value: string | number | boolean): string => (typeof value === "string" ? `"${value.replace(/["\\\n\r]/g, (c) => ESCAPED[c]!)}"` : String(value));

/** The records as a graph, with only the fields that a rule asks for. Pure. */
export const graphOf = (rows: readonly RecordRow[], links: Links, asks: Asks): string => rows.filter((r) => asks[r.type]).map(({ type, id, fields }) => {
  const it = node(type, id);
  return [`${it} a <${BASE}${type}> .`, ...asks[type]!.flatMap((field) => {
    const value = fields[field] ?? null, to = links[`${type}.${field}`];
    return value === null ? [] : [`${it} <${BASE}${type}#${field}> ${to ? node(to, String(value)) : term(value)} .`];
  })].join("\n");
}).join("\n");

/** Checks records. One record that breaks one rule in two ways is found once. */
export const check = Effect.fn("rules.check")(function* (rules: Rules, rows: readonly RecordRow[], links: Links): Effect.fn.Return<readonly Found[], NotChecked> {
  const report = yield* Effect.try({ try: () => validateShacl(graphOf(rows, links, rules.asks), rules.text), catch: (cause) => new NotChecked({ message: "the records could not be checked, so nothing is known of them", cause }) });
  const found = new Map<string, Found>();
  for (const { focusNode, sourceShape } of report.violations) {
    const rule = rules.byShape.get((sourceShape ?? "").replace(/^<|>$/g, "")), record = decodeURIComponent(focusNode.replace(/^<|>$/g, "").replace(BASE, ""));
    if (!rule) return yield* new NotChecked({ message: "the engine found something and did not say which rule it breaks" });
    found.set(`${rule.name} ${record}`, { record, rule: rule.name, says: rule.says, must: rule.must });
  }
  yield* Effect.annotateCurrentSpan({ "rules.version": rules.version, "rules.records": rows.length, "rules.found": found.size });
  return [...found].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, f]) => f);
});
