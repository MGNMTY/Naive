// Written by packages/naive/importers/record-type-modules.ts from the data model and lifecycle-playbook.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LifecyclePlaybook as Record } from "./records.d.ts";

/** A lifecycle playbook: an ordering of the venture development lifecycle, with the gate and the evidence that clears each phase. A venture names one in venture.json lifecycle_playbook (default product-first); packages/naive/src/engine/lifecycle.ts reads its gate evidence */
export const LifecyclePlaybook = recordType<Record>()({
  id: "lifecycle-playbook",
  function: "products",
  data: null,
  route: null,
  paths: [],
  schema: "lifecycle-playbook.schema.json",
});
export type LifecyclePlaybook = Record;
