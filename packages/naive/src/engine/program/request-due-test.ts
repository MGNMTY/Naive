// The name of a request for something that falls due again: it carries its due day (the inputs view, section 4.3), so
// each time is a request of its own and one time stays one request.
//   node packages/naive/src/engine/program/request-due-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Contract } from "../../records/types/contract.record.ts";
import { IpAsset } from "../../records/types/ip-asset.record.ts";
import { isAnsweredBy, requestIdFor, wantIn } from "./request-id.ts";

const mark = { type: IpAsset, id: "test-mark" };

test("what falls due again carries its due day: each time has a name of its own, and one time keeps one name", () => {
  const first = requestIdFor(IpAsset, mark, "2027-03-31");
  assert.equal(first, "wants-ip-asset--2027-03-31--ip-asset--test-mark");
  assert.equal(requestIdFor(IpAsset, mark, "2027-03-31"), first);
  assert.notEqual(requestIdFor(IpAsset, mark, "2028-03-31"), first);
  assert.notEqual(requestIdFor(IpAsset, mark), first);
});

test("a due day the record does not hold leaves the name as it was", () => {
  for (const due of [null, undefined, ""]) assert.equal(requestIdFor(IpAsset, mark, due), "wants-ip-asset--ip-asset--test-mark");
});

test("a due day that is no day is refused", () => {
  for (const due of ["soon", "2027-3-1", "2027-03-31T09:00:00Z", "2027-02-30"]) assert.throws(() => requestIdFor(IpAsset, mark, due), /is not a day/, due);
});

test("a name says its due day, and no record's id can be read as one", () => {
  assert.deepEqual(wantIn(requestIdFor(Contract, { type: Contract, id: "a" }, "2027-03-31")), { wants: "contract", about: { type: "contract", id: "a" }, due: "2027-03-31" });
  for (const id of ["a--2027-03-31", "2027-03-31--a", "2027-03-31"]) {
    assert.deepEqual(wantIn(requestIdFor(Contract, { type: Contract, id })), { wants: "contract", about: { type: "contract", id } });
    assert.notEqual(requestIdFor(Contract, { type: Contract, id }), requestIdFor(Contract, { type: Contract, id: "a" }, "2027-03-31"));
  }
});

test("a record a person states does not answer a request that falls due again, because it does not say the thing was done", () => {
  const stated = { id: "test-mark", value: { id: "test-mark" } };
  assert.equal(isAnsweredBy(requestIdFor(IpAsset, mark), IpAsset, stated), true);
  assert.equal(isAnsweredBy(requestIdFor(IpAsset, mark, "2027-03-31"), IpAsset, stated), false);
});
