// risk-and-compliance 11.1.1 "Establish the enterprise risk framework and policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { Effect } from "effect";
import { e11_1_1 } from "./element.ts";
import { isApprovedRiskPolicy, tellTheRiskPolicy } from "./11.1.1.4-coordinate-the-sharing-of-risk-knowledge-across-the-organization/what-it-writes.ts";
import { reportEnterpriseRiskRule } from "./11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/report-enterprise-risk.ts";
import { hasBoard, putRiskBeforeTheBoard } from "./11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/what-it-writes.ts";
import { eachRequestNames } from "../each-request-names-its-records.ts";
import { reportEnterpriseRiskCheckCitationsRule } from "./owes-a-risk-report.ts";
import { create, placeOf, ownRaised } from "../../../../engine/program/acts.ts";
import { activity, asWhen, process, task, reaches, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { E11_1_1_4, E11_1_1_5 } from "../../handles.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { BoardMeeting } from "../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";

const live = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];

/** Opens 11.1.1.4 on the policy that makes it owed. A policy in draft, or on another topic, does not open it. */
const riskPolicyApproved: Guard = {
  says: "an approved policy on risk exists",
  reads: [placeOf(Policy)],
  holds: (f) => live(f, Policy).some((r) => isApprovedRiskPolicy(r.value)),
};

/** Opens 11.1.1.5 unless a board is owed the report and no risk is on the register yet. With no board it holds, and whether the activity opens is then up to its `when` rule. */
const riskToReport: Guard = {
  says: "a risk is on the register, or the business has no board to report it to",
  reads: [placeOf(Board), placeOf(Risk)],
  holds: (f) => live(f, Risk).length > 0 || !live(f, Board).some((r) => hasBoard(r.value)),
};

export const program = process(e11_1_1, {
  title: "Establish the enterprise risk framework and policies",
  activities: {
    "11.1.1.1": activity({
      title: "Determine risk tolerance for organization",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "11.1.1.1.N1": task.hole("Learn the venture's legal duties and risks", "intake carried from risk-and-compliance/intake; tasks not written yet"),
      },
    }),
    "11.1.1.2": activity({
      title: "Develop and maintain enterprise risk policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.1.3": activity({
      title: "Identify and implement enterprise risk management tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.1.4": activity({
      title: "Coordinate the sharing of risk knowledge across the organization",
      entry: riskPolicyApproved,
      exit: eachRequestNames(E11_1_1_4, TrainingRecord, Policy),
      tasks: {
        "11.1.1.4.N1": task.code.compute({
          title: "Ask for everybody the approved risk policy binds to be told it",
          act: create(Request, "id", { ids: ["wants-training-record-"] }), reads: [Policy], mayRead: [ownRaised(Request)],
          compute: (f) => Effect.map(tellTheRiskPolicy.work(f), (o) => o.records),
        }),
      },
    }),
    "11.1.1.5": activity({
      title: "Prepare and report enterprise risk to executive management and board",
      entry: riskToReport,
      exit: eachRequestNames(E11_1_1_5, BoardMeeting, Risk),
      when: [asWhen(reportEnterpriseRiskRule)],
      tasks: {
        "11.1.1.5.N1": task.code.compute({
          title: "Ask once a quarter for the risks to go on the board's agenda",
          act: create(Request, "id", { ids: ["wants-board-meeting-"] }), reads: [], mayRead: [Board, Risk, ownRaised(Request)],
          compute: (f) => Effect.map(putRiskBeforeTheBoard.work(f), (o) => o.records),
        }),
      },
    }),
  },
  unplaced: [reportEnterpriseRiskCheckCitationsRule],
  triggers: [{ kind: "schedule", every: "once" }, { kind: "schedule", every: "quarterly" }, reaches(Policy, "approved", { topic: ["risk"] }), { kind: "request" }],
});
