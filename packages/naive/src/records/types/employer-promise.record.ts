// Written by packages/naive/importers/record-type-modules.ts from the data model and employer-promise.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EmployerPromise as Record } from "./records.d.ts";

/** What the business promises those who work here: which people it wants to draw and keep, the promise in plain words, the proof that it is true today, what its own people say is not true of it yet, and who answers for it. A person approves it before it is told to anyone, and a changed promise is a new version that replaces the old one, so what people were promised when they joined stays readable. */
export const EmployerPromise = recordType<Record>()({
  id: "employer-promise",
  function: "human-capital",
  data: "master",
  route: "people/employer-promises",
  paths: ["instance/**/people/employer-promises/*.json"],
  schema: "employer-promise.schema.json",
  sourceRole: "of-record",
});
export type EmployerPromise = Record;
