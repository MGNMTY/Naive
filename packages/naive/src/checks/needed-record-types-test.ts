// Every rule a needed record type is held to, broken on a copy, and all of them kept once the type is built.
// It also shows the hole the last four rules close: a schema whose fields are all there by name and take anything.
//   node packages/naive/src/checks/needed-record-types-test.ts
import { schemaHasPath } from "../core/field-path.ts";
import type { Item, Row } from "./check-document-contents.ts";
import {
  changed, exampleProblems, group, heldProblems, list, may, modelProblems, must, one, pathsOf, placesOf, ref, refProblems, refusalsOf, requiredProblems, schemaFor,
  schemaProblems, shapeProblems, specProblems, targetProblems, text, theirs, whole, without, wrongsOf, writerProblems,
  type Example, type Needed, type Ref, type TypeEntry,
} from "./needed-record-types.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const has = (problems: readonly string[], words: string) => problems.some((p) => p.includes(words));

// A made-up type: a list of repair codes, written by a made-up activity 9.9.9.9.
const right: Example = { id: "r-101", code: "R-101", kind: "repair", part: "pump", steps: [{ minutes: 30, note: "Drain it first" }] };
const needed: Needed = {
  id: "repair-code", function: "products", data: "reference", writer: "9.9.9.9",
  fields: {
    code: must(text),
    kind: must(one("fault", "repair")),
    part: may(ref("product")),
    steps: must(list(group({ minutes: must(whole(0)), note: may(text) }), 1)),
  },
  computed: ["total_minutes"],
  holds: [{ activity: "9.9.9.9", item: "Each code with the time allowed", fields: ["code", "steps[].minutes"] }],
  right: [right],
  wrong: [{ what: "a step that takes less than no time", record: changed(right, ["steps", 0, "minutes"], -1) }],
};
const item = (over: Partial<Item> = {}): Item =>
  ({ item: "Each code with the time allowed", state: "held", fields: ["repair-code.code", "repair-code.steps[].minutes"], fix: null, note: "", ...over });
const row = (i: Item, writes: readonly string[] = ["repair-code"]): Row => ({
  activity: "9.9.9.9", pcf: null, name: "Keep repair codes", document: "Repair code list",
  alternative: null, basis: "proposal", source: null, writes, contents: [i],
});
const built: readonly TypeEntry[] = [{ id: "repair-code", function: "products", data: "reference" }];

// The type built as specified. A built schema may say more in words, and the catalog gives it a lifecycle.
type Built = { readonly required: readonly string[]; readonly properties: Readonly<Record<string, Readonly<Record<string, unknown>>>> } & Readonly<Record<string, unknown>>;
const spec = schemaFor(needed) as unknown as Built;
const asBuilt: Built = {
  $schema: "https://json-schema.org/draft/2020-12/schema", $id: "repair-code.schema.json", title: "Repair code", description: "One repair code.", ...spec,
  properties: { ...spec.properties, code: { ...spec.properties["code"], description: "The code as a claim writes it" }, status: { enum: ["proposed", "active", "retired"] } },
};
const refs: readonly Ref[] = [{ field: "part", to: "product" }];
const over = (schema: unknown) => ({
  defines: (_type: string, path: string) => schemaHasPath(schema, path),
  schemaOf: () => schema,
  refusals: (_type: string, record: Example) => (schema === null ? null : refusalsOf(schema, record)),
});
const good = over(asBuilt);
/** Every field there by name, each taking anything. */
function looseSchema() {
  return { type: "object", properties: { id: {}, code: {}, kind: {}, part: {}, steps: { type: "array", items: { type: "object", properties: { minutes: {}, note: {} } } } } };
}
/** The built schema with one property replaced, or with one more key at the top. */
const withProperty = (name: string, value: unknown): Built => ({ ...asBuilt, properties: { ...asBuilt.properties, [name]: value as Readonly<Record<string, unknown>> } });
const stepsWith = (more: Readonly<Record<string, unknown>>): Built => {
  const steps = asBuilt.properties["steps"] as { readonly items: Readonly<Record<string, unknown>> };
  return withProperty("steps", { ...steps, items: { ...steps.items, ...more } });
};

// The specification itself.
ok("a specification whose contents rest on its own fields, with right records that are right and wrong ones that are wrong, is sound", specProblems(needed).length === 0, specProblems(needed));
ok("a content that rests on a field the type is not specified to have fails", has(specProblems({ ...needed, fields: { code: must(text) }, right: [{ id: "r-101", code: "R-101" }], wrong: [] }), "is not one of its fields"));
ok("a content that names no field fails", has(specProblems({ ...needed, holds: [{ ...needed.holds[0]!, fields: [] }] }), "names no field"));
ok("a type that holds no content of the register is not needed by it", has(specProblems({ ...needed, holds: [] }), "does not need it"));
ok("a figure cannot be both stored and computed", has(specProblems({ ...needed, computed: ["code"] }), "both a field and a computed figure"));
ok("a field every record has is not specified again", has(specProblems({ ...needed, fields: { ...needed.fields, updated: may(text) } }), "updated is a field every record has"));
ok("a field that is one of no words fails", has(specProblems({ ...needed, fields: { ...needed.fields, kind: must(one()) } }), "kind is one of no words"));
ok("a number whose least value is above its greatest fails", has(specProblems({ ...needed, fields: { ...needed.fields, level: may(whole(5, 1)) } }), "level has a least value above its greatest"));
ok("a list of lists fails, because no field path names its items", has(specProblems({ ...needed, fields: { ...needed.fields, grid: may(list(list(text))) } }), "grid is a list of lists"));
ok("a type with no right record fails", has(specProblems({ ...needed, right: [], wrong: [] }), "it has no right record"));
ok("a right record its own specification refuses fails", has(specProblems({ ...needed, right: [changed(right, ["kind"], "recall")] }), "right record 1 is refused by its own specification at kind"));
ok("a field no right record fills fails, because nothing would show it refusing a wrong value", has(specProblems({ ...needed, right: [without(right, ["part"])] }), "no right record fills part"));
ok("a field inside a list that no right record fills fails", has(specProblems({ ...needed, right: [without(right, ["steps", 0, "note"])] }), "no right record fills steps[].note"));
ok("a wrong record its own specification takes fails", has(specProblems({ ...needed, wrong: [{ what: "nothing wrong at all", record: right }] }), "takes a wrong record: nothing wrong at all"));
ok("a reference to a record type that exists is sound", targetProblems(needed, new Set(["product"])).length === 0);
ok("a reference to a name that is no record type fails", has(targetProblems(needed, new Set(["party"])), "part points at product, which is no record type"));

// What the specification works out for itself.
ok("the field paths are the ones the register writes", JSON.stringify(pathsOf(needed.fields)) === JSON.stringify(["code", "kind", "part", "steps[].minutes", "steps[].note"]), pathsOf(needed.fields));
ok("a list of groups is a place a content may rest on", placesOf(needed.fields).includes("steps"), placesOf(needed.fields));
const worked = wrongsOf(needed).map((w) => w.what);
for (const what of [
  "the record given a field nobody specified", "code left out", "code given as 7", "code given as \"\"", "kind given as \"no-such-word\"", "part given as \"Not An Id\"",
  "steps left out", "steps given as []", "steps given as \"not a list\"", "steps[] given a field nobody specified", "steps[].minutes left out", "steps[].minutes given as \"seven\"",
  "steps[].minutes given as 0.5", "steps[].minutes given as -1", "steps[].note given as 7",
]) ok(`a wrong record is worked out from the right one: ${what}`, worked.includes(what), worked);
ok("a field a record may leave out is never worked out as left out", !worked.includes("part left out") && !worked.includes("steps[].note left out"), worked);
ok("every wrong record worked out has one fault, so the specification's own schema refuses each", wrongsOf(needed).every((w) => refusalsOf(schemaFor(needed), w.record).length > 0));

// Rule 1: the data model.
ok("a type the data model lacks fails", has(modelProblems(needed, []), "no record type of that name"));
ok("a type owned by another function fails", has(modelProblems(needed, [{ id: "repair-code", function: "customer-service", data: "reference" }]), "not by products"));
ok("a type no function owns fails", has(modelProblems(needed, [{ id: "repair-code", function: null, data: "reference" }]), "owned by no function"));
ok("a type of another class fails", has(modelProblems(needed, [{ id: "repair-code", function: "products", data: "master" }]), "its class is master, not reference"));
ok("a type with no class fails", has(modelProblems(needed, [{ id: "repair-code", function: "products" }]), "its class is not stated"));
ok("a type in the data model with its owner and class passes", modelProblems(needed, built).length === 0, modelProblems(needed, built));

// Rule 2: the schema.
ok("a field the schema does not define fails", has(schemaProblems(needed, (t, p) => good.defines(t, p) && p !== "steps[].minutes"), "does not define steps[].minutes"));
ok("a computed figure the schema stores fails", has(schemaProblems(needed, over(withProperty("total_minutes", { type: "integer" })).defines), "stores total_minutes"));
ok("a schema with every field and no computed figure passes", schemaProblems(needed, good.defines).length === 0, schemaProblems(needed, good.defines));

// Rule 3: the writer.
ok("a writer with no row in the register fails", has(writerProblems({ ...needed, writer: "9.9.9.8" }, [row(item())], built), "has no row"));
ok("a writer that writes nothing fails", has(writerProblems(needed, [row(item(), [])], built), "writes nothing, not repair-code"));
ok("a writer that writes another type fails", has(writerProblems(needed, [row(item(), ["support-policy"])], built), "writes support-policy, not repair-code"));
ok("a writer that names a type the data model lacks writes nothing", has(writerProblems(needed, [row(item())], []), "no record type of that name exists to write"));
ok("a writer that writes the type passes", writerProblems(needed, [row(item())], built).length === 0);

// Rule 4: the register's contents.
ok("a content the register does not have fails", has(heldProblems(needed, [row(item({ item: "Each code" }))]), "has no such content"));
ok("a content still absent fails", has(heldProblems(needed, [row(item({ state: "absent", fields: [], fix: "add-field" }))]), "is absent, not held"));
ok("a content held by another type's field fails", has(heldProblems(needed, [row(item({ fields: ["support-policy.reasons"] }))]), "is not held by repair-code.code"));
ok("a content held by only some of its fields fails", has(heldProblems(needed, [row(item({ fields: ["repair-code.code"] }))]), "is not held by repair-code.steps[].minutes"));
ok("a content held by every field passes", heldProblems(needed, [row(item())]).length === 0, heldProblems(needed, [row(item())]));

// Rule 5: the shape of each field.
ok("a type with no schema has no shape", has(shapeProblems(needed, () => null), "it has no schema, so no field of it has a shape"));
ok("a field of another type fails", has(shapeProblems(needed, () => withProperty("code", { type: "number" })), 'code has type "number", not "string"'));
ok("words that may be empty fail", has(shapeProblems(needed, () => withProperty("code", { type: "string" })), "code has minLength not stated, not 1"));
ok("a word list with one word more fails", has(shapeProblems(needed, () => withProperty("kind", { enum: ["fault", "repair", "recall"] })), 'kind has enum ["fault","repair","recall"], not ["fault","repair"]'));
ok("a word list with one word fewer fails", has(shapeProblems(needed, () => withProperty("kind", { enum: ["fault"] })), "kind has enum"));
ok("a word list given as free words fails", has(shapeProblems(needed, () => withProperty("kind", { type: "string" })), "kind has enum not stated"));
ok("the same words in another order pass", shapeProblems(needed, () => withProperty("kind", { enum: ["repair", "fault"] })).length === 0);
ok("a reference that is not in the form of an id fails", has(shapeProblems(needed, () => withProperty("part", { type: "string" })), "part has pattern not stated"));
ok("a list given as one value fails", has(shapeProblems(needed, () => withProperty("steps", { type: "object" })), 'steps has type "object", not "array"'));
ok("a list that may be empty fails where one item is the least", has(shapeProblems(needed, () => withProperty("steps", { ...asBuilt.properties["steps"], minItems: 0 })), "steps has minItems 0, not 1"));
ok("a list whose items take anything fails", has(shapeProblems(needed, () => withProperty("steps", { type: "array", minItems: 1, items: true })), "steps[] takes anything"));
ok("a number inside a list item with no least value fails", has(shapeProblems(needed, () => stepsWith({ properties: { minutes: { type: "integer" }, note: { type: "string", minLength: 1 } } })), "steps[].minutes has minimum not stated, not 0"));
ok("a group open to any field fails", has(shapeProblems(needed, () => stepsWith({ additionalProperties: true })), "steps[] is open to any field"));
ok("a record open to any field fails", has(shapeProblems(needed, () => ({ ...asBuilt, additionalProperties: true })), "the record is open to any field"));
ok("a field that takes anything fails", has(shapeProblems(needed, () => withProperty("code", {})), "code has type not stated"));
ok("a field the schema leaves to another schema by name fails, because its shape is not stated here", has(shapeProblems(needed, () => withProperty("code", { $ref: "words.schema.json" })), "code has type not stated"));
ok("a schema with every shape passes, and may say more in words", shapeProblems(needed, good.schemaOf).length === 0, shapeProblems(needed, good.schemaOf));

// Rule 6: the fields a record must carry.
ok("a type with no schema says nothing of what a record must carry", has(requiredProblems(needed, () => null), "nothing says which fields a record must carry"));
ok("a field a record must carry that the schema lets it leave out fails", has(requiredProblems(needed, () => ({ ...asBuilt, required: ["id", "code", "steps"] })), "kind may be left out, and a record must carry it"));
ok("a schema that requires nothing fails for every such field", requiredProblems(needed, () => ({ ...asBuilt, required: undefined })).length === 3);
ok("a field the schema requires and the specification leaves open fails", has(requiredProblems(needed, () => ({ ...asBuilt, required: [...asBuilt.required, "part"] })), "part must be carried, and the specification lets a record leave it out"));
ok("a field inside a list item that may be left out fails", has(requiredProblems(needed, () => stepsWith({ required: [] })), "steps[].minutes may be left out"));
ok("a field inside a list item required without being specified so fails", has(requiredProblems(needed, () => stepsWith({ required: ["minutes", "note"] })), "steps[].note must be carried"));
ok("the id every record carries is the catalog's to require", requiredProblems(needed, good.schemaOf).length === 0, requiredProblems(needed, good.schemaOf));

// Rule 7: where a reference points.
ok("a type the data model lacks points nowhere", has(refProblems(needed, () => null), "so part points nowhere"));
ok("a type with no reference specified asks nothing of a data model that lacks it", refProblems({ ...needed, fields: { code: must(text) } }, () => null).length === 0);
ok("a reference the data model does not state fails", has(refProblems(needed, () => []), "part is no reference in the data model, and it is specified to point at product"));
ok("a reference to the wrong kind of record fails", has(refProblems(needed, () => [{ field: "part", to: "supplier" }]), "part points at supplier, not at product"));
ok("a field made a reference that is specified as none fails", has(refProblems(needed, () => [...refs, { field: "code", to: "product" }]), "code points at product, and it is specified as no reference"));
ok("a reference on a field the catalog gives every record is not this specification's to judge", refProblems(needed, () => [...refs, { field: "venture", to: "venture" }]).length === 0);
ok("a reference that points where specified passes", refProblems(needed, () => refs).length === 0, refProblems(needed, () => refs));

// Rule 8: the records it takes and refuses.
ok("a type with no schema takes and refuses nothing", has(exampleProblems(needed, () => null), "it has no schema, so nothing takes its right records or refuses a wrong one"));
ok("a schema that refuses a right record fails", has(exampleProblems(needed, over(withProperty("kind", { enum: ["fault"] })).refusals), "its schema refuses right record 1 at kind"));
ok("a schema that takes a record with a field left out fails", has(exampleProblems(needed, over({ ...asBuilt, required: ["id"] }).refusals), "its schema takes a wrong record: code left out"));
ok("a schema that takes a word outside the list fails", has(exampleProblems(needed, over(withProperty("kind", { type: "string" })).refusals), 'its schema takes a wrong record: kind given as "no-such-word"'));
ok("a schema that takes a value of another type fails", has(exampleProblems(needed, over(withProperty("code", {})).refusals), "its schema takes a wrong record: code given as 7"));
ok("a schema that takes a name where an id belongs fails", has(exampleProblems(needed, over(withProperty("part", { type: "string" })).refusals), 'its schema takes a wrong record: part given as "Not An Id"'));
ok("a schema that takes a field nobody specified fails", has(exampleProblems(needed, over({ ...asBuilt, additionalProperties: true }).refusals), "its schema takes a wrong record: the record given a field nobody specified"));
ok("a schema that takes a wrong record the specification gives fails", has(exampleProblems(needed, over(stepsWith({ properties: { minutes: { type: "integer" }, note: { type: "string", minLength: 1 } } })).refusals), "its schema takes a wrong record: a step that takes less than no time"));
ok("a schema that takes every right record and refuses every wrong one passes", exampleProblems(needed, good.refusals).length === 0, exampleProblems(needed, good.refusals));

// A part of a type another specification owns: it asks some fields and says nothing of the rest.
const part: Needed = { ...needed, fields: { ...needed.fields, colour: may(theirs) }, right: [], wrong: [], elsewhere: "the paint shop's specification" };
const theirBuilt = { ...withProperty("colour", { enum: ["red", "green"] }), required: [...asBuilt.required, "colour"] };
ok("a part of a type specified elsewhere is sound with no whole record and a field shaped there", specProblems(part).length === 0, specProblems(part));
ok("a part that gives whole records fails, because it does not know the rest of the type", has(specProblems({ ...part, right: [right] }), "it gives whole records"));
ok("a whole specification with a field shaped nowhere fails", has(specProblems({ ...part, elsewhere: undefined } as unknown as Needed), "colour has no shape of its own"));
ok("a field shaped elsewhere is asked for by name and its shape is not judged here", shapeProblems(part, () => theirBuilt).length === 0 && has(schemaProblems(part, good.defines), "does not define colour"));
ok("a part still fails on a field of its own with another shape", has(shapeProblems(part, () => ({ ...theirBuilt, properties: { ...theirBuilt.properties, code: { type: "number" } } })), "code has type"));
ok("a part lets the owner require fields it does not name", requiredProblems(part, () => theirBuilt).length === 0, requiredProblems(part, () => theirBuilt));
ok("a part still fails when a field it says a record must carry may be left out", has(requiredProblems(part, () => ({ ...theirBuilt, required: ["id", "colour"] })), "code may be left out"));
ok("a part asks nothing of whole records", exampleProblems(part, over(looseSchema()).refusals).length === 0);

// The hole. A schema with every field there by name, each taking anything: what a builder who read only the field
// names would write. The first four rules cannot tell it from the type as specified. The last four can.
const loose = looseSchema();
const bad = over(loose);
ok("the loose schema defines every field by name, so the rule that asks only for names passes it", schemaProblems(needed, bad.defines).length === 0, schemaProblems(needed, bad.defines));
ok("the loose schema is in a data model that states its owner and class, so that rule passes it too", modelProblems(needed, built).length === 0);
ok("the loose schema's writer writes it and the register's content is held by its fields, so those rules pass it too", writerProblems(needed, [row(item())], built).length === 0 && heldProblems(needed, [row(item())]).length === 0);
const looseShape = shapeProblems(needed, bad.schemaOf), looseRequired = requiredProblems(needed, bad.schemaOf), looseRefs = refProblems(needed, () => []), looseExamples = exampleProblems(needed, bad.refusals);
ok("the loose schema fails the shape rule on every field", ["the record is open to any field", "code has type not stated", "kind has enum not stated", "part has pattern not stated", "steps has minItems not stated", "steps[] is open to any field", "steps[].minutes has type not stated", "steps[].note has type not stated"].every((w) => has(looseShape, w)), looseShape);
ok("the loose schema fails the rule of what a record must carry, once for each such field", looseRequired.length === 4 && has(looseRequired, "steps[].minutes may be left out"), looseRequired);
ok("the loose schema's reference points nowhere, so the reference rule fails it", has(looseRefs, "part is no reference in the data model"), looseRefs);
ok("the loose schema takes every wrong record but one, words where the list belongs, and the examples rule names each one it takes", looseExamples.length === needed.wrong.length + wrongsOf(needed).length - 1 && has(looseExamples, "a step that takes less than no time") && !has(looseExamples, "not a list"), looseExamples);
ok("the type as specified passes all eight rules", [
  ...modelProblems(needed, built), ...schemaProblems(needed, good.defines), ...writerProblems(needed, [row(item())], built), ...heldProblems(needed, [row(item())]),
  ...shapeProblems(needed, good.schemaOf), ...requiredProblems(needed, good.schemaOf), ...refProblems(needed, () => refs), ...exampleProblems(needed, good.refusals),
].length === 0);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
