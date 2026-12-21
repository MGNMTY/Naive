// Written by packages/naive/importers/record-type-modules.ts from the data model and control-test.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ControlTest as Record } from "./records.d.ts";

/** One dated test of one control: how it was tested, how much was examined, what failed and what the test read. It is appended once and never moved, so the history of a control is the tests under it. */
export const ControlTest = recordType<Record>()({
  id: "control-test",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/control-tests",
  paths: ["instance/**/legal/control-tests/*.json"],
  schema: "control-test.schema.json",
});
export type ControlTest = Record;
