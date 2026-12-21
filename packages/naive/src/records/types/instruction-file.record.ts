// Written by packages/naive/importers/record-type-modules.ts from the data model and instruction-file.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InstructionFile as Record } from "./records.d.ts";

/** One file of instructions agents read in the business (an AGENTS.md, a CLAUDE.md, a SKILL.md or a harness rule file): where it is, whether Naive generates it, who keeps it, and when the instruction steward last checked it against the code. Only a person activates one or retires an active one, so an agent can propose a stale instruction for deletion and never delete one. */
export const InstructionFile = recordType<Record>()({
  id: "instruction-file",
  function: "it",
  data: "master",
  route: "it/instruction-files",
  paths: ["instance/**/it/instruction-files/*.json"],
  schema: "instruction-file.schema.json",
});
export type InstructionFile = Record;
