// Written by packages/naive/importers/record-type-modules.ts from the data model and naive-config.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { NaiveConfig as Record } from "./records.d.ts";

/** The venture's overrides to Naive's defaults (P-2, like next.config.js): the gate's static rules, function owners, check settings, thresholds, which System 1 questions run, pinned package versions and how strictly the acting role is checked. An agent's write of it is a draft, since it can loosen the gate */
export const NaiveConfig = recordType<Record>()({
  id: "naive-config",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/naive.config.json"],
  schema: "naive-config.schema.json",
});
export type NaiveConfig = Record;
