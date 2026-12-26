// The specification of the record types several functions share, held to itself. It asks two things of the repository:
// that each type it specifies is in the data model, and the record types a reference names.
//   node packages/naive/src/checks/needed-record-types-shared-spec-test.ts
//
// The acceptance test beside it (needed-record-types-shared-test.ts) holds the repository to the same specification,
// and is red until the types are built and the registers are on the branch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { dataModelEntryOf, schemaOf, type CatalogEntry, type Shapes } from "../records/record-catalog.ts";
import { registryOf } from "../records/validate.ts";
import {
  exampleProblems, fragmentOf, pathsOf, placesOf, refProblems, refsOf, refusalsOf, requiredProblems, shapeProblems, specProblems, targetProblems, wrongsOf,
  type Ref,
} from "./needed-record-types.ts";
import { ASKED, ELSEWHERE, NEEDED, TO_COME, VENTURE, whole } from "./needed-record-types-shared.ts";

const model = new Set(readDataModel().records.map((t) => t.id));
const known = new Set([...model, ...TO_COME.map((t) => t.id)]);

for (const s of NEEDED) {
  const n = whole(s);
  test(`${s.id}: every content it is specified to hold rests on one of its fields, its right records are right and its wrong ones wrong`, () => assert.deepEqual(specProblems(n), []));
  test(`${s.id}: every reference points at a record type the data model has, or one that is to come`, () => assert.deepEqual(targetProblems(n, known), []));
  test(`${s.id}: it gives wrong records of its own, and one is worked out for every field`, () => {
    assert.ok(s.wrong.length >= 3);
    const worked = wrongsOf(n).map((w) => w.what);
    assert.deepEqual(placesOf(s.fields).filter((p) => !worked.some((w) => w.startsWith(`${p} given as `))), []);
  });
}
for (const s of ASKED) {
  test(`${s.id}: the fields asked of it hold together, and it gives no whole record because ${s.elsewhere} specifies the rest`, () => {
    assert.ok(s.elsewhere);
    assert.deepEqual(specProblems(whole(s)), []);
  });
  test(`${s.id}: every reference asked of it points at a record type the data model has`, () => assert.deepEqual(targetProblems(whole(s), known), []));
}

test("no type is specified twice, and each is in the data model, as Torian agreed", () => {
  assert.equal(new Set(NEEDED.map((s) => s.id)).size, NEEDED.length);
  assert.deepEqual(NEEDED.filter((s) => !model.has(s.id)).map((s) => s.id), []);
});
test("of the record types that come from elsewhere, job-requisition alone is not in the data model yet, so the list of them cannot go stale", () => {
  const elsewhere = TO_COME.filter((t) => !NEEDED.some((s) => s.id === t.id));
  assert.deepEqual(elsewhere.filter((t) => !model.has(t.id)).map((t) => t.id), ["job-requisition"]);
});

// One fact has one specification. A type another pull request specifies is named here only under ASKED.
for (const e of ELSEWHERE) test(`${e.id} is not specified here (${e.where})`, () => assert.equal(NEEDED.some((s) => s.id === e.id), false));

// A ranking keeps no criteria of its own: each score names a criterion of the model the ranking names.
test("ranking: it names its model, and the model's criteria are not among its fields", () => {
  const ranking = NEEDED.find((s) => s.id === "ranking"), asked = ASKED.find((s) => s.id === "prioritization-model");
  assert.ok(ranking && asked);
  assert.deepEqual(refsOf(ranking.fields).find((r) => r.field === "model"), { field: "model", to: "prioritization-model" });
  assert.ok(pathsOf(ranking.fields).includes("items[].scores[].criterion"));
  assert.deepEqual(placesOf(ranking.fields).filter((f) => f.startsWith("criteria")), []);
  assert.ok(pathsOf(asked.fields).includes("criteria[].id") && pathsOf(asked.fields).includes("criteria[].weight"));
});

// The field paths the page and the build record name, so a change to a shape that drops one is seen.
const PATHS: Readonly<Record<string, readonly string[]>> = {
  "returned-item": ["checks[].by", "checks[].condition", "checks[].how", "checks[].on", "ended.on", "ended.where", "item", "lot", "received_on", "return", "serial"],
  "consent": ["answer", "answered_on", "loyalty_program", "means", "party", "purpose", "source.way", "told.wording"],
  "people-program": ["cost.currency", "cost.per", "cost.value", "gives[].kind", "gives[].what", "gives[].when", "gives[].worth.currency", "gives[].worth.value", "joining.grounds", "joining.picked_by", "kind", "name", "periods[].found", "purpose", "reaches.whom", "run_by[].part", "run_by[].person"],
  "relationship": ["candidate.applied_on", "candidate.ask_again_for", "candidate.choice", "candidate.reason", "candidate.requisition", "candidate.skills", "candidate.told_on", "candidate.wants", "candidate.worked_here_before", "found.introduced_by", "found.referred_by", "found.way", "found.where", "gains.them", "gains.us", "government_level", "keep_until", "member", "owner", "owner_duties", "owner_since", "party", "reach.area", "reach.audience", "reach.medium", "reach.read_on", "reach.size", "review_due", "role", "speaks_for_them[].checked_on", "speaks_for_them[].part", "speaks_for_them[].person", "standing_wanted", "why_them"],
  "ranking": ["decision", "items[].cost.currency", "items[].cost.value", "items[].id", "items[].moved.by", "items[].moved.place", "items[].moved.why", "items[].name", "items[].ready_by", "items[].record", "items[].scores[].criterion", "items[].scores[].evidence", "items[].scores[].score", "items[].scores[].why", "items[].why", "items[].work_days", "judges[].person", "judges[].role", "means.budget", "means.money.currency", "means.money.value", "means.work_days", "method.technique", "model", "name", "ranks", "replaces", "scored_on"],
  "employee-communication": ["aim", "channels[].id", "channels[].keeper", "channels[].name", "channels[].read_by", "channels[].way", "groups[].id", "groups[].name", "groups[].roles", "groups[].units", "messages[].channel", "messages[].checker", "messages[].groups", "messages[].help", "messages[].id", "messages[].moment", "messages[].reason", "messages[].repeats", "messages[].says", "messages[].send_on", "messages[].speaker", "messages[].writer", "period.ends", "period.starts", "replaces", "serves.change_request", "serves.goals", "serves.project", "serves.services", "title"],
  "service-run": ["case", "confirmed_by", "confirmed_on", "due", "due_end", "ended_at", "parts_used[].item", "parts_used[].quantity", "performers", "shipment", "shortfall.cause", "shortfall.what", "started_at", "status"],
  "prioritization-model": ["criteria[].anchors[].means", "criteria[].anchors[].score", "criteria[].definition", "criteria[].goal", "criteria[].id", "criteria[].scale.highest", "criteria[].scale.lowest", "criteria[].weight", "ranks", "set_by", "set_on"],
};
for (const s of [...NEEDED, ...ASKED]) test(`${s.id}: its field paths are the ones its page names`, () => assert.deepEqual(pathsOf(s.fields).sort(), PATHS[s.id]));

// The specification can be built. Each type is written here as an entry of a catalog, in memory, and the repository's
// own generator (records/record-catalog.ts) makes its schema and its data model entry, with the common fields, a
// lifecycle and the words a schema carries. The four rules that ask what a built type is pass on it.
const { shapes } = JSON.parse(readFileSync(join(ROOT, "packages/naive/src/records/lifecycle-shapes.json"), "utf8")) as { readonly shapes: Shapes };
const others = registryOf();
for (const s of NEEDED) {
  test(`${s.id}: written into a catalog as specified, the generator's schema passes the shape, required, reference and example rules`, () => {
    const n = whole(s);
    const entry: CatalogEntry = {
      id: s.id, title: s.id, description: "A record type built as specified.", folder: `shared/${s.id}`, data: s.data,
      lifecycle: s.data === "transactional" ? null : Object.keys(shapes)[0]!, standard: "none",
      properties: Object.fromEntries(Object.entries(s.fields).map(([name, f]) => [name, { ...fragmentOf(f.shape), description: `The ${name}` }])),
      required: Object.entries(s.fields).filter(([, f]) => f.required).map(([name]) => name),
      refs: refsOf(s.fields),
      need_now: { discovery: 0, validation: 0, beachhead: 0, scale: 0, platform: 0 }, why: "The registers need it",
    };
    const schema = schemaOf(entry, shapes), refs = dataModelEntryOf(entry, s.owner === VENTURE ? null : s.owner, "operations")["refs"] as readonly Ref[];
    assert.deepEqual([
      ...shapeProblems(n, () => schema), ...requiredProblems(n, () => schema), ...refProblems(n, () => refs),
      ...exampleProblems(n, (_type, record) => refusalsOf(schema, record, others)),
    ], []);
  });
}
