// Written by packages/naive/importers/record-type-modules.ts from the data model and signal-library.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SignalLibrary as Record } from "./records.d.ts";

/** library.json at a signal library's root: its id, title, publisher, license and the layout contract naive-signal-library@1. It lists no types. A library is read in place as a source with carries signals; it lives outside the venture, so only the example is in this repository */
export const SignalLibrary = recordType<Record>()({
  id: "signal-library",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "signal-library.schema.json",
});
export type SignalLibrary = Record;
