// risk-and-compliance 11.1.2 "Oversee and coordinate enterprise risk management activities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_1_2 } from "./element.ts";
import { coordinateFunctionRiskRule } from "./11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/risk-to-coordinate.ts";
import { followTheRiskProcessTestRule } from "./11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-outside-the-register.ts";
import { followTheRiskProcessRule } from "./11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-process-followed.ts";
import { findLateTreatments, LATE, UNDATED } from "./11.1.2.4-verify-business-unit-and-functional-risk-mitigation-plans-are-implemented/what-it-writes.ts";
import { findMissedReviews, MISSED } from "./11.1.2.5-ensure-risks-and-risk-mitigation-actions-are-monitored/what-it-writes.ts";
import { askEachFunctionForItsRisks } from "./11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/what-it-writes.ts";
import { findRisksOutsideTheProcess, OFF_REGISTER, UNFOUNDED } from "./11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/what-it-writes.ts";
import { findReportsThatNeverCame, UNANSWERED, UNDATED as REQUEST_UNDATED } from "./11.1.2.9-ensure-that-each-business-unit-function-follows-the-enterprise-risk-reporting-process/what-it-writes.ts";
import { findingsSay } from "./what-the-findings-share.ts";
import { Effect } from "effect";
import { create, placeOf, ownRaised } from "../../../../engine/program/acts.ts";
import { activity, allOf, asWhen, both, every, has, process, task, unchecked, unwritten, type Check, type Facts, type Guard, ofOwn } from "../../../../engine/program/program.ts";
import type { WhatItWrites } from "../../what-an-activity-writes.ts";
import { E11_1_2_7 } from "../../handles.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const RISKS = placeOf(Risk), POLICIES = placeOf(Policy), DECISIONS = placeOf(DecisionRecord), REQUESTS = placeOf(Request);

/** The records an activity's rule works out, which are all of the one type the activity writes. */
const recordsFrom = (a: WhatItWrites) => (f: Facts) => a.work(f).pipe(Effect.map((o) => o.records));

/**
 * A risk is written down somewhere: on the register, or in an open decision, which is the case 11.1.2.8 has to find. The
 * runner asks a person for each empty type that `reads` names. Nobody should be asked to keep a risk as a decision, so
 * `reads` leaves decisions out, and the run has them because the task reads them.
 */
const aRiskIsWritten: Guard = {
  says: "a risk is on the register or in an open decision",
  reads: [RISKS],
  holds: (f) => !!f.records.get(RISKS)?.length || !!f.records.get(DECISIONS)?.some((r) => { const d = r.value as DecisionRecord; return d.status === "open" && d.decides?.record === Risk.id; }),
};
/** A request of 11.1.2.7 is what a late answer is held against. A request any other element raised is not one. */
const aFunctionWasAsked: Guard = {
  says: "11.1.2.7 has asked a function to look at its risks",
  reads: [REQUESTS],
  holds: (f) => !!f.records.get(REQUESTS)?.some((r) => r.value["from"] === E11_1_2_7),
};
/** Nobody is held to a process that no approved policy states. */
const thePolicyIsApproved: Check = {
  says: "an approved policy on risk says what the process is",
  reads: [POLICIES],
  check: (f) => {
    const p = f.records.get(POLICIES)?.find((r) => r.value["topic"] === "risk" && r.value["status"] === "approved");
    return p ? { ok: true, why: `${p.id} says what the process is` } : { ok: false, why: "it waits on an approved policy on risk, which says what the process is" };
  },
};

export const program = process(e11_1_2, {
  title: "Oversee and coordinate enterprise risk management activities",
  activities: {
    "11.1.2.1": activity({
      title: "Identify enterprise level risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.2": activity({
      title: "Assess risks to determine which to mitigate",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.3": activity({
      title: "Develop risk mitigation and management strategy and integrate with existing performance management processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.4": activity({
      title: "Verify business unit and functional risk mitigation plans are implemented",
      entry: has(RISKS),
      exit: findingsSay([LATE, UNDATED], "names its risk and who answers for it, when 11.1.2.4 raised it", "risk", "criterion", "owner"),
      tasks: {
        "11.1.2.4.N1": task.code.compute({
          title: "Record a finding for each late treatment and each one with no day",
          act: create(AuditFinding), reads: [], mayRead: [Risk, Control, CorrectiveAction, AuditFinding],
          compute: recordsFrom(findLateTreatments),
        }),
      },
    }),
    "11.1.2.5": activity({
      title: "Ensure risks and risk mitigation actions are monitored",
      entry: has(RISKS),
      exit: findingsSay([MISSED], "names its risk and who answers for it, when 11.1.2.5 raised it", "risk", "criterion", "owner"),
      tasks: {
        "11.1.2.5.N1": task.code.compute({
          title: "Record a finding for each missed review",
          act: create(AuditFinding), reads: [], mayRead: [Risk, AuditFinding],
          compute: recordsFrom(findMissedReviews),
        }),
      },
    }),
    "11.1.2.6": activity({
      title: "Report on enterprise risk activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.7": activity({
      title: "Coordinate business unit and functional risk management activities",
      entry: has(RISKS),
      exit: every(REQUESTS, "names the risks to look at, when 11.1.2.7 raised it", (r) => r.value["from"] !== E11_1_2_7 || (Array.isArray(r.value["basis"]) && r.value["basis"].length > 0) ? null : "it names no risk to look at", 0),
      when: [asWhen(coordinateFunctionRiskRule)],
      tasks: {
        "11.1.2.7.N1": task.code.compute({
          title: "Ask each function to look at its live risks again",
          act: create(Request, "id", { ids: ["wants-risk-"] }), reads: [], mayRead: [Risk, ownRaised(Request)],
          compute: recordsFrom(askEachFunctionForItsRisks),
        }),
      },
    }),
    "11.1.2.8": activity({
      title: "Ensure that each business unit/function follows the enterprise risk management process",
      entry: both(aRiskIsWritten, has(POLICIES)),
      exit: allOf(thePolicyIsApproved, findingsSay([UNFOUNDED, OFF_REGISTER], "names the policy it is held against, when 11.1.2.8 raised it", "criterion")),
      when: [asWhen(followTheRiskProcessTestRule)],
      tasks: {
        "11.1.2.8.N1": task.code.rule("follow the risk process", followTheRiskProcessRule),
        "11.1.2.8.N2": task.code.compute({
          title: "Record a finding for each risk outside the process",
          act: create(AuditFinding), reads: [Policy], mayRead: [Risk, DecisionRecord, AuditFinding],
          compute: recordsFrom(findRisksOutsideTheProcess),
        }),
      },
    }),
    "11.1.2.9": activity({
      title: "Ensure that each business unit/function follows the enterprise risk reporting process",
      entry: ofOwn("11.1.2", aFunctionWasAsked, ownRaised(Request)),
      exit: findingsSay([UNANSWERED, REQUEST_UNDATED], "names the request nobody answered, when 11.1.2.9 raised it", "criterion"),
      tasks: {
        "11.1.2.9.N1": task.code.compute({
          title: "Record a finding for each request no function answered",
          act: create(AuditFinding), reads: [ownRaised(Request)], mayRead: [AuditFinding],
          compute: recordsFrom(findReportsThatNeverCame),
        }),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "quarterly" }, { kind: "request" }],
});
