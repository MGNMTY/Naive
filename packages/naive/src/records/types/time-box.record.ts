// Written by packages/naive/importers/record-type-modules.ts from the data model and time-box.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TimeBox as Record } from "./records.d.ts";

/** One campaign or sprint (EE-186): a stretch of time a person sets for some of the business's work, with a goal, a start, an end and the functions or workflows it covers. While it is open, a workflow whose trigger says during its kind is due (packages/naive/src/engine/due.ts) and the loop takes its loop_mode (packages/naive/src/engine/loop.ts). Its exit_criteria say what must be true for it to close (EE-264): a record route that must be live, a goal measure against a threshold, or a person's confirmation, judged fail closed by packages/naive/src/engine/time-box-exit.ts, and one whose criteria are all met covers no workflow from then on. A time box spans functions, so the type names none (function null). Only a person writes it (writer person), so only a person closes one, which closed_by records. Route operations/time-box/[id] */
export const TimeBox = recordType<Record>()({
  id: "time-box",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/operations/time-boxes/*.json"],
  schema: "time-box.schema.json",
});
export type TimeBox = Record;
