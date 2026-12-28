// Written by packages/naive/importers/record-type-modules.ts from the data model and research-program.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ResearchProgram as Record } from "./records.d.ts";

/** A function's research program, programs/<function>.md: the person-edited instructions its researcher (the <function>-researcher role) reads, one section per pattern it works. Prose a person owns, written whole: only a person writes it (writer person), and the router refuses every agent, a researcher included. A venture has a program only once a person writes one (packages/naive/src/engine/research-programs.ts) */
export const ResearchProgram = recordType<Record>()({
  id: "research-program",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/programs/*.md"],
  schema: "research-program.schema.json",
});
export type ResearchProgram = Record;
