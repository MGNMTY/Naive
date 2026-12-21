// Written by packages/naive/importers/record-type-modules.ts from the data model and pre-registration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PreRegistration as Record } from "./records.d.ts";

/** The plan for one test, fixed before the test runs (EE-220): a thesis written so it can fail, the assumptions under it, the method, the measures with their thresholds and the dates they are judged by, what does not count as evidence, and the action on a pass and on a fail. The first durable object of the strategy function: the mission, vision and other strategy documents come after it. Once a person registers it those fields never change; a deviation is appended and a real change is a new version that supersedes it. Route strategy/pre-registration/[id] */
export const PreRegistration = recordType<Record>()({
  id: "pre-registration",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/pre-registration/*.json"],
  schema: "pre-registration.schema.json",
});
export type PreRegistration = Record;
