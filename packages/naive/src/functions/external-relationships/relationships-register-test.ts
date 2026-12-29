// The Relationships register shows who looks after each relationship (EE-708), read from the partner records.
//   node packages/naive/src/functions/external-relationships/relationships-register-test.ts
//
// The records are test values held in memory, so nothing touches a business.

import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, renderSections, type Read, type RenderedSection } from "../../engine/documents.ts";

const PARTNERS = "relationships/partners/*.json";

const owners = (partners: readonly object[]): RenderedSection => {
  const read: Read = (path) => (path === PARTNERS ? partners.map((body, i) => ({ path: `relationships/partners/test-${i}.json`, body })) : []);
  const found = renderSections(catalog(), "relationships-register", read).find((s) => s.id === "owners");
  assert.ok(found, "the register has no section for who looks after each relationship");
  return found;
};

test("each relationship is shown with who looks after it, since when, and when it is next reviewed", () => {
  const text = JSON.stringify(owners([
    { id: "test-0", party: "test-trade-group", kind: "trade-group", owner: "test-founder", owner_since: "2026-03-01", review_due: "2027-03-01" },
    { id: "test-1", party: "test-reseller", kind: "reseller", owner: "test-colleague", owner_since: "2026-05-04", review_due: "2027-05-04" },
  ]));
  for (const shown of ["test-trade-group", "trade-group", "test-founder", "2026-03-01", "2027-03-01", "test-reseller", "test-colleague", "2026-05-04", "2027-05-04"]) {
    assert.ok(text.includes(shown), `the section does not show ${shown}: ${text}`);
  }
});

test("a relationship nobody looks after yet is still listed", () => {
  const text = JSON.stringify(owners([{ id: "test-0", party: "test-newcomer", kind: "trade-group" }]));
  assert.ok(text.includes("test-newcomer"), text);
});

test("with no relationship on record, the section still reads the records and is no gap in the design", () => {
  assert.notEqual(owners([]).kind, "hole");
});
