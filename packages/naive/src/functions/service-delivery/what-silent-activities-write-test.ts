// The specification of what each silent Service Delivery activity writes (what-silent-activities-write.ts): it is whole,
// and true to the records and the elements. Whether each activity does it is held by the program-test.ts beside its program.
//   node packages/naive/src/functions/service-delivery/what-silent-activities-write-test.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { elements } from "./elements.ts";
import { ROWS } from "./what-silent-activities-write.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
type Rec = Readonly<Record<string, unknown>>;

// The specification covers every silent activity and no other, and each row is of one kind.
const typed = (o: unknown): boolean => typeof o === "object" && o !== null && !("owed" in o) && "id" in o;
/** What a slot holds, settled or still proposed. */
const slot = (v: unknown): readonly { readonly record?: unknown }[] => { const x = Array.isArray(v) ? v as unknown : (v as { value?: unknown } | undefined)?.value; return Array.isArray(x) ? x as { record?: unknown }[] : []; };
const leaves = elements.filter((e) => !elements.some((x) => x.parent === e.id) && Number(e.level) >= 3);
const silent = leaves.filter((e) => !slot(e.outputs).some((o) => typed(o.record))).map((e) => e.id).toSorted();
// Two activities name a record of their own and also ask for another's.
const asking = [...silent, "5.3.1", "5.3.4"].toSorted();
ok("the specification has one row for each activity that names no record type, and the two that also ask", JSON.stringify(asking) === JSON.stringify(ROWS.map((r) => r.activity).toSorted()), { asking, rows: ROWS.map((r) => r.activity) });

const props = (type: string): Rec => { const s = JSON.parse(readFileSync(join(import.meta.dirname, "../../records", `${type}.schema.json`), "utf8")) as { properties: Record<string, { items?: { properties?: Rec } }> }; return { ...s.properties, ...(type === "people" ? s.properties["people"]?.items?.properties : {}) }; };
const rows = ROWS.flatMap((r) => ("writes" in r ? [r] : []));
const unknown = rows.flatMap((r) => [
  ...r.writes.flatMap((w) => Object.keys(w.fields).filter((f) => !(f in props(w.record))).map((f) => `${r.activity} writes ${w.record}.${f}`)),
  ...r.inputs.flatMap((i) => i.reads.filter((f) => !(f in props(i.record))).map((f) => `${r.activity} reads ${i.record}.${f}`)),
]);
ok("every field a row writes or reads is a field of that record type today", unknown.length === 0, unknown);
const named = (id: string) => slot(elements.find((e) => e.id === id)?.inputs).map((i) => (i.record as { readonly id?: string } | undefined)?.id);
const strayed = rows.flatMap((r) => r.inputs.filter((i) => !named(r.activity).includes(i.in_place_of ?? i.record)).map((i) => `${r.activity} ${i.record}`));
ok("every input is one its element names today, or says which of them it stands in place of", strayed.length === 0, strayed);
const blank = rows.flatMap((r) => r.inputs.filter((i) => [i.missing, i.not_good_enough, i.changed, i.taken_back].some((x) => !x.trim())).map((i) => `${r.activity} ${i.record}`));
ok("every input says what the activity does when it is missing, not good enough, changed or taken back", blank.length === 0, blank);
ok("every activity that writes has at least one input it cannot begin without", rows.every((r) => r.inputs.some((i) => i.required)));
const classes = new Set((JSON.parse(readFileSync(join(import.meta.dirname, "../../../template/governance/decision-rights.json"), "utf8")) as { classes: { id: string }[] }).classes.map((c) => c.id));
const strange = rows.flatMap((r) => r.writes).filter((w) => w.record === "decision-record" && !classes.has(w.fields["class"] ?? ""));
ok("every decision names a class the business's decision rights hold", strange.length === 0, strange);
// A request is named after what is wanted, so two activities that want one thing join on one.
const misnamed = rows.flatMap((r) => r.writes.filter((w) => w.record === "request" && !w.fields["id"]?.startsWith(`wants-${w.fields["wants"]?.replace("the record type ", "")}-`)).map((w) => `${r.activity} ${w.fields["id"]}`));
ok("every request is named after the record it wants", misnamed.length === 0, misnamed);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
