// Written by packages/naive/importers/record-type-modules.ts from the data model and meeting.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Meeting as Record } from "./records.d.ts";

/** One meeting (EE-200): a goal and the outcome that shows it was reached, stated before it opens; people and agents attending; an agenda worked in order, which may walk a function workflow step by step; minutes; the outcome; and what each attendee takes away. Closed meetings are an app's shared memory for its agents. A meeting spans functions, so the type names none (function null); the gate and the team plan decide who writes it. Route operations/meeting/[id] */
export const Meeting = recordType<Record>()({
  id: "meeting",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/operations/meetings/*.json"],
  schema: "meeting.schema.json",
});
export type Meeting = Record;
