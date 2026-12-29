// A record as our rules read it (./what-a-run-reads.ts): each field when it is asked for, and otherwise as the plain
// record it stands for.
//   node packages/naive/src/functions/marketing-and-sales/what-a-run-reads-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import { checkedIn } from "../../engine/program/looked-at.ts";
import { lackOf, type Facts, type Rec } from "../../engine/program/program.ts";
import { Product } from "../../records/types/product.record.ts";
import { programs } from "./programs.ts";
import { linesProblem } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.10-develop-promotional-and-category-management-calendars-trade-marketing-calendars/trade-schedule.ts";
import { asKept } from "./run-one-activity-for-tests.ts";
import { SPECIFIED } from "./silent-activities.ts";
import { all, drafted, needs } from "./what-a-run-reads.ts";

const VALUE = { id: "test-bread", name: "Test bread", description: "TEST loaf", status: "live" } as const;
/** The record with a list of the fields somebody looked at. */
const watched = (value: Readonly<Record<string, unknown>>) => {
  const looked: PropertyKey[] = [];
  return { looked, rec: { id: "test-bread", value: new Proxy(value, { get: (v, k) => { looked.push(k); return Reflect.get(v, k) as unknown; } }) } };
};

void test("only the field that is asked for is looked at, one that is not there included", () => {
  const { looked, rec } = watched({ name: "Test bread" }), p = drafted(Product, rec);
  assert.deepEqual(looked, []);
  assert.equal(p.name, "Test bread");
  assert.equal(p.status, undefined);
  assert.deepEqual(looked, ["name", "status"]);
});

void test("a spread, the rest of a record, its keys and its JSON are those of the plain record", () => {
  const p = drafted(Product, { id: VALUE.id, value: VALUE }), { status, ...rest } = p;
  assert.deepEqual({ ...p, name: "Test rye" }, { ...VALUE, name: "Test rye" });
  assert.deepEqual([status, rest], ["live", { id: VALUE.id, name: VALUE.name, description: VALUE.description }]);
  assert.deepEqual(Object.keys(p), Object.keys(VALUE));
  assert.equal(JSON.stringify(p), JSON.stringify(VALUE));
  assert.deepEqual(["status" in p, "price" in p], [true, false]);
});

void test("the id a record is known by stands in it, whatever its value says or leaves out", () => {
  assert.equal(JSON.stringify(drafted(Product, { id: "test-bread", value: { name: "Test bread" } })), JSON.stringify({ name: "Test bread", id: "test-bread" }));
  assert.equal(drafted(Product, { id: "test-bread", value: { ...VALUE, id: "test-other" } }).id, "test-bread");
});

void test("nobody changes a record through it", () => {
  assert.throws(() => Object.assign(drafted(Product, { id: VALUE.id, value: VALUE }), { status: "retired" }), TypeError);
});

void test("a question about a missing record names the field our guard checks", () => {
  const place = placeOf(Product), onSale = needs("a product is on sale", [Product], (f) => all(f, Product).some((p) => p.status === "live"));
  const facts: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
  const asks = checkedIn([onSale], facts, place, [], {}, ["name", "description"], { name: { type: "string" }, description: { type: "string" }, status: { type: "string", enum: ["idea", "building", "live", "retired"] } });
  assert.deepEqual(asks, { checks: [{ field: "status", has: ["live"] }], until: ["a product is on sale"] });
});

void test("work that waits always says what it waits for, whichever of its records are there and wherever they stand", () => {
  const factsOf = (now: string, on: readonly { readonly place: string; readonly rec: Rec }[]): Facts => ({ today: now.slice(0, 10), records: new Map([...new Set(on.map((r) => r.place))].map((place) => [place, on.filter((r) => r.place === place).map((r) => r.rec)])), met: new Set(), verdicts: new Map() });
  const silent = SPECIFIED.flatMap(({ activity, example }) => {
    const whole = example.business.map((r) => ({ place: placeOf(r.record), rec: { id: r.id, value: asKept(r.value) } })), places = [...new Set(whole.map((r) => r.place))];
    // The business as the example has it, without each type of record in turn, with each type alone, and with every order accepted.
    const accepted = whole.map((r) => (r.rec.value["status"] === "draft" ? { ...r, rec: { ...r.rec, value: { ...r.rec.value, status: "issued" } } } : r));
    const states = [[], whole, accepted, ...places.flatMap((p) => [whole.filter((r) => r.place !== p), whole.filter((r) => r.place === p)])].map((on) => factsOf(example.now ?? "2026-03-02T09:00:00Z", on));
    return programs.filter((p) => activity.startsWith(p.id)).flatMap((p) => Object.entries(p.activities)).filter(([, a]) => states.some((f) => !a.entry.holds(f) && lackOf(a.entry, f).trim() === "")).map(([id]) => id);
  });
  assert.deepEqual([...new Set(silent)], []);
});

void test("a trade program with no last day is told so when its line gives one, not that the line for its first day is missing", () => {
  const lines = (until?: string) => linesProblem({ id: "test-shelf", value: { id: "test-shelf", name: "Test shelf", kind: "trade-program", starts: "2026-09-21", schedule: [{ id: "test-opens", kind: "activity", on: "2026-09-21", ...(until ? { until } : {}), what: "The shelf is up", occasion: "The test fair", owner: "test-founder" }] } });
  assert.equal(lines("2026-10-18"), "the line test-opens gives a last day, and no last day of the program is on record");
  assert.equal(lines(), null);
});
