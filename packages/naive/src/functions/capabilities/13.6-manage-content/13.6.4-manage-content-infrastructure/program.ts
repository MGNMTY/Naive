// capabilities 13.6.4 "Manage content infrastructure". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.6.4.3 to 13.6.4.6 do what ./writes.ts says of them, and each stands in a file of its own, named by its id. What more than one of
// them works out is in ./parts.ts. 13.6.4.1 and 13.6.4.2 are not written yet.

import { e13_6_4 } from "./element.ts";
import { checkTheContent, prompts as p3 } from "./13.6.4.3.ts";
import { planTheCheck, prompts as p4 } from "./13.6.4.4.ts";
import { prompts as p5, readTheContent } from "./13.6.4.5.ts";
import { followUpEachBreach, prompts as p6 } from "./13.6.4.6.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

/** The prompts this program sends (B15 rule 8), each written beside the task that sends it. */
export const prompts = { ...p3, ...p4, ...p5, ...p6 } as const;

export const program = process(e13_6_4, {
  title: "Manage content infrastructure",
  activities: {
    "13.6.4.1": activity({ title: "Set up and maintain systems of record and storage locations", entry: unwritten, exit: unchecked, tasks: {} }),
    "13.6.4.2": activity({ title: "Implement and execute content administration responsibilities", entry: unwritten, exit: unchecked, tasks: {} }),
    "13.6.4.3": checkTheContent,
    "13.6.4.4": planTheCheck,
    "13.6.4.5": readTheContent,
    "13.6.4.6": followUpEachBreach,
  },
  triggers: [
    { kind: "request" }, changed(DecisionRecord, ["answer"]), changed(Audit, ["scope"]), changed(Obligation, ["recurrence", "status"]),
    changed(KnowledgeSources, ["rules"]), changed(KnowledgeArticle, ["issue", "resolution"]), changed(AuditFinding, ["condition", "cause"]),
  ],
  writes: [Process, DecisionRecord, Handoff],
});
