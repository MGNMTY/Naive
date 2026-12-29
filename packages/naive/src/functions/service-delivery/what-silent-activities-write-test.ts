// The specification of what each silent Service Delivery activity writes (what-silent-activities-write.ts): it is whole,
// and true to the records and the elements. Whether each activity does it is held by the program-test.ts beside its program; one is run here, with its record missing.
//   node packages/naive/src/functions/service-delivery/what-silent-activities-write-test.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { elements } from "./elements.ts";
import { runs } from "./run-an-activity-for-tests.ts";
import { program as demand } from "./5.2-manage-service-delivery-resources/5.2.1-manage-service-delivery-resource-demand/program.ts";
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
const covered = ROWS.map((r) => r.activity).toSorted();
const uncovered = silent.filter((id) => !covered.includes(id));
const twice = covered.filter((id, i) => covered.indexOf(id) !== i);
ok("each activity that names no record type has a row, and no activity has two", uncovered.length === 0 && twice.length === 0, { uncovered, twice });
// An activity that names a record of its own has a row only for what its element does not name: a request or a decision.
const own = (id: string): readonly (string | undefined)[] => slot(leaves.find((e) => e.id === id)?.outputs).flatMap((o) => (typed(o.record) ? [(o.record as { readonly id?: string }).id] : []));
const needless = ROWS.filter((r) => !silent.includes(r.activity) && !("writes" in r && r.writes.length > 0 && r.writes.every((w) => !own(r.activity).includes(w.record)))).map((r) => r.activity);
ok("a row for an activity that names a record of its own writes only what its element does not name", needless.length === 0 && ROWS.every((r) => leaves.some((e) => e.id === r.activity)), needless);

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
const misnamed = rows.flatMap((r) => r.writes.filter((w) => w.record === "request" && !w.fields["id"]?.startsWith(`wants-${w.fields["wants"]?.replace("the record type ", "")}--`)).map((w) => `${r.activity} ${w.fields["id"]}`));
ok("every request is named after the record it wants", misnamed.length === 0, misnamed);

// One activity run for real with nothing on record: 5.2.1.3 cannot begin without an engagement.
const [bare] = await runs(demand, "5.2.1.3", [{}]), left = [...bare!.files.values()];
ok("an activity whose required record is missing asks for it once and writes nothing else", left.length === 1 && left[0]!["wants"] === "service-engagement" && left[0]!["status"] === "requested", [...bare!.files]);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
