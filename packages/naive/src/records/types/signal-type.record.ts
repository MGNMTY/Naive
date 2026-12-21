// Written by packages/naive/importers/record-type-modules.ts from the data model and signal-type.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SignalType as Record } from "./records.d.ts";

/** One kind of signal, the component of a signal library: props, the parts it composes, how it folds into records (projects, from six fixed reducers), a default age bound and worked cases. A library ships it at types/<id>/<version>.signal.json; a Naive package ships open types under signals/types/, as the implicit library naive */
export const SignalType = recordType<Record>()({
  id: "signal-type",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "signal-type.schema.json",
});
export type SignalType = Record;
