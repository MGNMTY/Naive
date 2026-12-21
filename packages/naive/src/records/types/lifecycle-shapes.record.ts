// Written by packages/naive/importers/record-type-modules.ts from the data model and lifecycle-shapes.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LifecycleShapes as Record } from "./records.d.ts";

/** The lifecycle shapes catalog record types share, each model-checked once under TLC (F-record-types) */
export const LifecycleShapes = recordType<Record>()({
  id: "lifecycle-shapes",
  function: null,
  data: "reference",
  route: null,
  paths: [],
  schema: "lifecycle-shapes.schema.json",
});
export type LifecycleShapes = Record;
