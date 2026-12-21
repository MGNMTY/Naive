// Written by packages/naive/importers/record-type-modules.ts from the data model and kit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Kit as Record } from "./records.d.ts";

/** A Mentura kit (EE-071): an enhanced package or command, with its automations (triggers that need a complete package, M-12) or its agent workflow (the agent-run upgrade, U-3). Kits live in the app that installs them, which points the framework at them with NAIVE_KITS; this repository has none. The framework reads a kit as data and never imports its code (packages/naive/src/engine/kits.ts) */
export const Kit = recordType<Record>()({
  id: "kit",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "kit.schema.json",
});
export type Kit = Record;
