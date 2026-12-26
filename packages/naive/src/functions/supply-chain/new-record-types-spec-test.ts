// Supply Chain's new record types and fields, the specification held to itself. It passes before anything is built.
//   node packages/naive/src/functions/supply-chain/new-record-types-spec-test.ts
import { readFileSync } from "node:fs";
import { splitField, type Register } from "../../checks/check-document-contents.ts";
import { schemaHasPath } from "../../core/field-path.ts";
import { readDataModel } from "../../records/index.ts";
import { catalogProblems, type Shapes } from "../../records/record-catalog.ts";
import { NEW_TYPES } from "./new-record-type-shapes.ts";
import { FIELD_RECORDS, holderOf, pathOf, RECORDS, specified, startOf, wrongAbout } from "./new-record-types-cases.ts";
import { CLOSES, FIELDS, HANDED, VERDICTS, WRITERS } from "./new-record-types.ts";

const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const SHAPES = (JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")) as { shapes: Shapes }).shapes;
const types = NEW_TYPES.types, reg = specified(SHAPES);

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};

const problems = catalogProblems(NEW_TYPES, SHAPES, new Set(readDataModel().records.map((r) => r.id)), (folder) => folder.startsWith("supply-chain/") ? "supply-chain" : null);
ok(problems.length === 0, `the ${types.length} new types pass the rules every record type passes`, problems.join("; "));

const lost = FIELDS.filter((f) => !holderOf(reg.get(`${f.type}.schema.json`), f.at)).map((f) => `${f.type}.${pathOf(f)}`);
ok(lost.length === 0, "each new field goes in a place its type has", lost.join(", "));
const proposed = (field: string): boolean => { const f = splitField(field); return f !== null && schemaHasPath(reg.get(`${f.type}.schema.json`), f.path); };
const nowhere = CLOSES.flatMap(([a, , fields]) => fields.filter((f) => !proposed(f)).map((f) => `${a} ${f}`));
ok(nowhere.length === 0, "every field said to hold a content is one the specification or a schema defines", nowhere.join(", "));

const items = register.rows.flatMap((r) => r.contents.map((i) => ({ activity: r.activity, writes: r.writes, ...i })));
const find = (activity: string, content: string) => items.find((i) => i.activity === activity && i.item === content);
const strange = CLOSES.filter(([a, c]) => !find(a, c)).map(([a, c]) => `${a} ${c}`);
ok(strange.length === 0, `each of the ${CLOSES.length} contents is one the register names, in its words`, strange.join("; "));
const closed = new Set(CLOSES.map(([a, c]) => `${a} ${c}`));
const left = items.filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null && !closed.has(`${i.activity} ${i.item}`));
const loose = left.filter((i) => !Object.values(HANDED).flat().includes(i.activity)).map((i) => `${i.activity} ${i.item}`);
ok(loose.length === 0, "every other content with no holder waits for a type named in HANDED", loose.join("; "));

const unwritten = types.filter((t) => !WRITERS.some((w) => w.writes === t.id)).map((t) => t.id);
const unasked = types.filter((t) => !CLOSES.some(([, , fields]) => fields.some((f) => f.startsWith(`${t.id}.`)))).map((t) => t.id);
ok(unwritten.length === 0 && unasked.length === 0, "every new type has an activity of Supply Chain that writes it and a document that asks for it", [...unwritten, ...unasked].join(", "));
const unjudged = types.filter((t) => !VERDICTS.some((v) => v.draft === t.id && (v.becomes === "type" || v.becomes === "a person chooses"))).map((t) => t.id);
ok(unjudged.length === 0, "every new type has a verdict that makes it one", unjudged.join(", "));

for (const t of types) {
  const wrong = wrongAbout(reg, t.id, RECORDS[t.id], startOf(t, SHAPES));
  ok(wrong.length === 0, `${t.id} takes a good record and refuses ${RECORDS[t.id]?.refuses.map(([says]) => says).join(", and ")}`, wrong.join("; "));
}
for (const f of FIELDS) {
  const name = `${f.type}.${pathOf(f)}`, c = FIELD_RECORDS[name], wrong = wrongAbout(reg, f.type, c, c?.today ?? {});
  ok(wrong.length === 0, `${name} takes a good value and refuses ${c?.refuses.map(([says]) => says).join(", and ")}`, wrong.join("; "));
}

console.log(`${pass} pass, ${fail} fail`);
process.exitCode = fail ? 1 : 0;
