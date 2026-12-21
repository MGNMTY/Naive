// Written by packages/naive/importers/record-type-modules.ts from the data model and lean-canvas.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LeanCanvas as Record } from "./records.d.ts";

/** The Lean Canvas (Maurya 2012) as the venture's shared kernel: nine boxes, each a reference to a record attribute its owning function writes (EE-155) */
export const LeanCanvas = recordType<Record>()({
  id: "lean-canvas",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "lean-canvas.schema.json",
});
export type LeanCanvas = Record;
