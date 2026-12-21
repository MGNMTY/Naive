// Written by packages/naive/importers/record-type-modules.ts from the data model and signal-log.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SignalLog as Record } from "./records.d.ts";

/** A signal library's append-only day index, log/<type>/<yyyy-mm-dd>.jsonl: one line per signal published that day, so a pull reads only the days after its cursor */
export const SignalLog = recordType<Record>()({
  id: "signal-log",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/signals/log/*/*.jsonl"],
  schema: "signal-log.schema.json",
});
export type SignalLog = Record;
