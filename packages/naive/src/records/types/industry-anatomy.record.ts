// Written by packages/naive/importers/record-type-modules.ts from the data model and industry-anatomy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IndustryAnatomy as Record } from "./records.d.ts";

/** The Venture Anatomy Matrix's industry sub-matrix (EE-157): the industry a market sits in, on Porter's five forces, regulation, cost of error, capital intensity and clockspeed, each cell known, estimated or unknown with its evidence and application time. Kept per venture for now. Init writes industries/primary.json with every cell unknown */
export const IndustryAnatomy = recordType<Record>()({
  id: "industry-anatomy",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/industries/*.json"],
  schema: "industry-anatomy.schema.json",
});
export type IndustryAnatomy = Record;
