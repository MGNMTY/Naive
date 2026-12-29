// Tests the record type catalog's pure rules (packages/naive/src/records/record-catalog.ts): the schema it writes, the
// data-model entry, the merge that keeps hand entries and drops a type the catalog no longer lists, and each problem a
// catalog is refused for.
import { blockOf, catalogProblems, dataModelEntryOf, functionLayer, mergeDataModel, schemaOf, statesOf, type Catalog, type CatalogEntry, type Shapes } from "./record-catalog.ts";
import { type Schema, Validator } from "./validate.ts";
import { readFileSync } from "node:fs";

let fails = 0;
const t = (name: string, ok: boolean) => { if (!ok) { fails++; console.error(`FAIL  ${name}`); } };

const shapes: Shapes = { request: {
  start: "draft", absorbing: ["done"], stages: { draft: "proposed", done: "done" }, why: { approve: "only a person approves {id}", drop: "{id} is dropped" },
  rows: [{ event: "approve", from: "draft", to: "done", who: "person" }, { event: "drop", from: "draft", to: "done", who: "code-or-person" }, { event: "drop", from: "done", to: "done", who: "person" }],
} };
const entry: CatalogEntry = {
  id: "widget", title: "Widget", description: "One widget.", folder: "support/widgets", data: "transactional", lifecycle: "request",
  standard: "ISO 1", properties: { name: { type: "string" } }, required: ["name"], refs: [{ field: "name", to: "customer" }],
  need_now: { discovery: 0, validation: 0, beachhead: 0.5, scale: 0.5, platform: 0.5 }, why: "Because",
};
const s = schemaOf(entry, shapes) as { required: string[]; properties: Record<string, { enum?: string[] }> };
t("the schema requires the id and the catalog's required fields", s.required.join() === "id,name");
t("the schema's status is the shape's states", JSON.stringify(s.properties.status?.enum) === JSON.stringify(statesOf(shapes.request!)));
t("a dated fact has no status", !("status" in (schemaOf({ ...entry, lifecycle: null }, shapes) as { properties: object }).properties));

const dm = dataModelEntryOf(entry, "customer-service", "operations");
t("the entry routes at its folder and names its catalog", dm.route === "support/widgets" && dm.catalog === "packages/naive/src/functions/customer-service/record-types.json");


const listed = dataModelEntryOf({ ...entry, refs: [{ field: "name", to: "customer", checked_by: "packages/naive/src/checks/check-people.ts" }, { field: "id", to: "customer" }] }, "customer-service", "operations").refs as { checked_by: string | null }[];
t("a reference carries the check its catalog names, and none when it names none", listed[0]?.checked_by === "packages/naive/src/checks/check-people.ts" && listed[1]?.checked_by === null);
const either: CatalogEntry = { ...entry, properties: { ...entry.properties, one: { type: "string" }, two: { type: "string" } }, at_least_one_of: ["one", "two"] };
const takes = (v: Record<string, string>) => new Validator(new Map()).validate(v, schemaOf(either, shapes) as Schema, "widget.schema.json").length === 0;
t("a record with either field, or both, is taken", takes({ id: "a", name: "n", one: "x" }) && takes({ id: "a", name: "n", two: "x" }) && takes({ id: "a", name: "n", one: "x", two: "x" }));
t("a record with neither field is refused", !takes({ id: "a", name: "n" }));
t("a record with one of them still needs the fields always required", !takes({ id: "a", one: "x" }));
t("a schema with no such rule says nothing of it", !("anyOf" in schemaOf(entry, shapes)));

const merged = mergeDataModel([{ id: "a" }, { id: "old", catalog: "x" }, { id: "widget", catalog: "x" }, { id: "b" }], [{ id: "widget", catalog: "y" }, { id: "new", catalog: "y" }]);
t("the merge keeps hand entries in place, replaces, drops the unlisted and appends the new", merged.map((r) => r.id).join() === "a,widget,b,new" && merged[1]?.catalog === "y");

const owner = (f: string) => f.startsWith("support/") ? "customer-service" : null;
const problems = (types: CatalogEntry[], fn = "customer-service") => catalogProblems({ function: fn, types } as Catalog, shapes, new Set(["customer"]), owner);
t("a sound catalog has no problems", problems([entry]).length === 0);
t("a type listed twice is refused", problems([entry, entry]).some((p) => p.includes("listed twice")));
t("an unknown shape is refused", problems([{ ...entry, lifecycle: "nope" }]).some((p) => p.includes("no lifecycle shape")));
t("a folder another function owns is refused", problems([{ ...entry, folder: "finance/widgets" }]).some((p) => p.includes("belongs to")));
t("a ref to no record type is refused", problems([{ ...entry, refs: [{ field: "x", to: "ghost" }] }]).some((p) => p.includes("ghost")));
t("a ref names the check that resolves it, and one no check resolves says null", JSON.stringify(dataModelEntryOf({ ...entry, refs: [{ field: "name", to: "customer", checked_by: "packages/naive/src/checks/check-ventures.ts" }, { field: "name", to: "customer" }] }, "customer-service", "operations").refs)
  === JSON.stringify([{ field: "name", to: "customer", checked_by: "packages/naive/src/checks/check-ventures.ts" }, { field: "name", to: "customer", checked_by: null }]));
t("a required field that is no property is refused", problems([{ ...entry, required: ["missing"] }]).some((p) => p.includes("required missing")));
t("a field of at_least_one_of that is no property is refused", problems([{ ...either, at_least_one_of: ["one", "missing"] }]).some((p) => p.includes("at_least_one_of missing")));
t("a field that is always required is no choice", problems([{ ...either, at_least_one_of: ["one", "name"] }]).some((p) => p.includes("at_least_one_of name")));
t("a sound choice has no problems", problems([either]).length === 0);
t("a common field in the catalog is refused", problems([{ ...entry, properties: { status: {} } }]).some((p) => p.includes("status is a field")));
t("a fact that is not transactional is refused", problems([{ ...entry, lifecycle: null, data: "master" }]).some((p) => p.includes("dated fact")));

const recs = [{ function: "x", layer: "purpose" }, { function: "x", layer: "purpose" }, { function: "x", layer: "operations" }, { function: "x", layer: "governance", catalog: "c" }];
t("a package with no layer takes its function's most common hand-written layer", functionLayer(recs, "x") === "purpose");
t("a function with no hand-written types takes operations", functionLayer(recs, "y") === "operations");
const block = blockOf(entry, shapes.request!) as { default: string; events: Record<string, { by: unknown }>; moves: { from: string; on: string; to: string }[]; states: Record<string, { absorbing?: boolean }> };
t("a block starts a record in the shape's start state", block.default === "draft" && block.moves[0]!.from === "absent" && block.moves[0]!.to === "draft");
t("a person's event stays a person's", block.events.approve!.by === "person");
t("an event code may fire from one state and only a person from another is split", block.events["drop-draft"]!.by === "code-or-person" && block.events.drop!.by === "person");
t("a record is first written by code or a person", block.events.create!.by === "code-or-person");
const mine = blockOf({ ...entry, person_events: ["create", "drop-draft"] }, shapes.request!) as typeof block;
t("a type may keep its drafts for a person alone", mine.events.create!.by === "person" && mine.events["drop-draft"]!.by === "person");
const shipped = (JSON.parse(readFileSync(new URL("./lifecycle-shapes.json", import.meta.url), "utf8")) as { shapes: Shapes }).shapes;
type Events = Record<string, { by: unknown; agent: string; why: string }>;
const eventsOf = (lifecycle: string, person_events: string[] = []): Events => (blockOf({ ...entry, lifecycle, person_events }, shipped[lifecycle]!) as { events: Events }).events;
for (const lifecycle of Object.keys(shipped)) {
  const drafts = Object.entries(eventsOf(lifecycle)).filter(([, v]) => v.by === "code-or-person").map(([k]) => k);
  const wrong = Object.entries(eventsOf(lifecycle, drafts)).filter(([, v]) => v.by === "person" && /Naive's (own )?code/.test(v.why)).map(([k, v]) => `${k}: ${v.why}`);
  t(`${lifecycle}: a refusal of an event kept for a person never says code may fire it: ${wrong.join(" ")}`, wrong.length === 0);
}
t("a draft a person alone may cancel says so, and one code may cancel still says code may",
  eventsOf("request", ["cancel-draft"])["cancel-draft"]!.why === "Only a person cancels {id}." && eventsOf("request")["cancel-draft"]!.why.includes("Naive's code may drop a draft too"));
t("a person event that is no draft of the lifecycle is refused", problems([{ ...entry, person_events: ["approve"] }]).some((p) => p.includes("person_events names approve")));
const opened = blockOf({ ...entry, code_events: ["approve"] }, { ...shapes.request!, why: { approve: "Only a person approves {id}." } }) as { events: Record<string, { by: unknown; agent: string; why: string }> };
t("a type may let Naive's code fire a person's event, and an agent's attempt is still held", opened.events.approve!.by === "code-or-person" && opened.events.approve!.agent === "hold");
t("the reason a refusal prints names code too", opened.events.approve!.why === "Naive's code or a person approves {id}.");
t("a still open field is written on its state", JSON.stringify(blockOf({ ...entry, still_open: { [shapes.request!.start]: ["x"] } }, shapes.request!)).includes('"still_open":["x"]'));
t("a still open state or field the type does not have is refused", problems([{ ...entry, still_open: { nowhere: ["nothing"] } }]).filter((p) => p.includes("still_open names")).length === 2);
t("a code event no person fires on the lifecycle is refused", problems([{ ...entry, code_events: ["drop-draft"] }]).some((p) => p.includes("code_events names drop-draft")));
t("an absorbing state is marked", block.states.done!.absorbing === true);
t("the schema carries the block", Array.isArray(schemaOf(entry, shapes).transitions));
console.log(fails ? `${fails} failed` : "record catalog: all pass");
process.exitCode = fails ? 1 : 0;

