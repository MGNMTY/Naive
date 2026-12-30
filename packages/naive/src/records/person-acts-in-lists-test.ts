// A claim that sits in a list inside a list, such as a client's review of one deliverable: it belongs to the outermost
// entry, so neither a copy on another entry nor a rewritten entry keeps the person's word.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readSchema } from "./index.ts";
import { claimsPersonAct } from "./person-acts.ts";

const engagement = readSchema("service-engagement");
const review = { by: "Dana", on: "2026-12-01" };
const was = { deliverables: [{ id: "a", what: "The report", reviews: [review] }, { id: "b", what: "The training" }] };

test("the same deliverables in another order claim nothing new", () => {
  assert.equal(claimsPersonAct(engagement, was, { deliverables: was.deliverables.toReversed() }), null);
});

test("a review copied to another deliverable is a claim", () => {
  const next = { deliverables: [was.deliverables[0], { id: "b", what: "The training", reviews: [review] }] };
  assert.equal(claimsPersonAct(engagement, was, next), "deliverables.reviews.by");
});

test("a deliverable rewritten under its review is a claim", () => {
  const next = { deliverables: [{ id: "a", what: "Half the report", reviews: [review] }, was.deliverables[1]] };
  assert.equal(claimsPersonAct(engagement, was, next), "deliverables.reviews.by");
});
