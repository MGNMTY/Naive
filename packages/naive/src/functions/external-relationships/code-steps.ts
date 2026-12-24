// Every hand-written rule of external relationships, each from the folder of the element it serves, so check-programs can hold
// that each one is attached to exactly one program.

import type { CodeStep } from "../../engine/program/code.ts";
import { draftTheReportRule } from "./12.3-manage-relations-with-board-of-directors/12.3.2-report-audit-findings/reads-the-findings.ts";
import { checkThePublicClaimsRule } from "./12.4-manage-legal-and-ethical-issues/12.4.3-develop-and-perform-preventive-law-programs/has-public-words.ts";
import { checkHoldersRule } from "./check-holders.ts";
import { draftFirstUpdateRule } from "./owes-an-update.ts";

export const CODE_STEPS: readonly CodeStep[] = [
  draftTheReportRule,
  checkThePublicClaimsRule,
  draftFirstUpdateRule,
  checkHoldersRule,
];
