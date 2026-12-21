// Written by packages/naive/importers/record-type-modules.ts from the data model and lifecycle-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LifecycleCatalog as Record } from "./records.d.ts";

/** The shared lifecycles a record schema's transitions block extends (EE-300, EE-305): document, case, request, transaction, plan and register entry. Its schema also holds $defs.block, the shape of one transitions block, which packages/naive/src/engine/kinds/record-kind.ts turns into a node kind on the venture graph's one machine */
export const LifecycleCatalog = recordType<Record>()({
  id: "lifecycle-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "lifecycle-catalog.schema.json",
});
export type LifecycleCatalog = Record;
