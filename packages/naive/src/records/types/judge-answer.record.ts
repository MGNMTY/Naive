// Written by packages/naive/importers/record-type-modules.ts from the data model and judge-answer.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { JudgeAnswer as Record } from "./records.d.ts";

/** One line per judgment request the judgment cache answered (packages/naive/src/engine/caching.ts, EE-252), cached or not: the site that asked, the question ids, the versioned model and the input tokens the judge reported, and the answers unless the request was private. The cache is its one writer (packages/naive/src/engine/judge-answers.ts). Not routed: the router never routes .naive/. */
export const JudgeAnswer = recordType<Record>()({
  id: "judge-answer",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/.naive/judge-answers.jsonl"],
  schema: "judge-answer.schema.json",
});
export type JudgeAnswer = Record;
