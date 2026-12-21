// Written by packages/naive/importers/record-type-modules.ts from the data model and lint-finding.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LintFinding as Record } from "./records.d.ts";

/** Every finding of every lint run, any severity, one line each (packages/naive/src/engine/lint-findings.ts): the publish lint's (packages/naive/src/engine/publish-lint.ts) and the artifact lint's (packages/naive/src/checks/artifact-lint.ts, EE-231), each naming its rule and, for an artifact, its kind, role and harness when known. naive lint report aggregates it. Not routed: the router never routes .naive/. */
export const LintFinding = recordType<Record>()({
  id: "lint-finding",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/.naive/lint-findings.jsonl"],
  schema: "lint-finding.schema.json",
});
export type LintFinding = Record;
