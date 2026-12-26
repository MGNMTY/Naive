// finance 9.7.1 "Manage treasury policies and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_1 } from "./element.ts";
import { create, modifyRaised, placeOf } from "../../../../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { linkEntry, linkExit, refuseRules, toAsk, toReword } from "./9.7.1.8-define-treasury-security-requirements/bank-link-rules.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  askForSafeLink: {
    id: "askForSafeLink",
    text: "Read the account, the risks to it and the most that may leave in one payment. Write the field about of one request to IT: how the link to this account has to be set up so that it is safe. Say that nobody signs in with a password alone and that nobody releases a payment they prepared. Name the account as it is written. Name each risk to this account by its title, word for word, and say what the link has to do about it. When a most in one payment is given, say it as it is written and that nothing above it may leave. When no risk to this account is given, say that these are the usual rules, and name any risk that names no account. Never make up a risk, an amount, a tool or a person, and never write an account number, a balance or a password. Write short plain sentences.",
  },
  correctSafeLink: {
    id: "correctSafeLink",
    text: "A request to IT for a safe link to this account waits for an answer, and the account, a risk or the most in one payment has changed since. Write the field about again, whole, from what is shown now, and leave out anything that is no longer there. Say that nobody signs in with a password alone and that nobody releases a payment they prepared. Name the account as it is written, each risk to it by its title, word for word, and any most in one payment as it is written. When no risk to this account is given, say that these are the usual rules, and name any risk that names no account. Never make up a risk, an amount, a tool or a person, and never write an account number, a balance or a password.",
  },
} as const;

export const program = process(e9_7_1, {
  title: "Manage treasury policies and procedures",
  activities: {
    "9.7.1.1": activity({
      title: "Establish scope and governance of treasury operations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.2": activity({
      title: "Establish and publish treasury policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.3": activity({
      title: "Develop treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.4": activity({
      title: "Monitor treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.5": activity({
      title: "Audit treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.6": activity({
      title: "Revise treasury procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.7": activity({
      title: "Develop and confirm internal controls for treasury",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.1.8": activity({
      title: "Define treasury security requirements",
      entry: linkEntry,
      exit: { says: "every account whose bank is known has a request for a safe link that says what the records say", reads: [MoneyAccount, Risk, People, Policy, Request].map(placeOf), check: linkExit },
      tasks: {
        "9.7.1.8.N1": task.worker.generate({ title: "Ask IT for a safe link to each account", act: create(Request), reads: [MoneyAccount], mayRead: [Risk, Policy], fills: ["about"], prompt: prompts.askForSafeLink, each: toAsk, refuse: refuseRules }),
        "9.7.1.8.N2": task.worker.generate({ title: "Bring a request nobody answered up to date", act: modifyRaised(Request, ["about", "basis"]), reads: [MoneyAccount], mayRead: [Risk, Policy], fills: ["about"], prompt: prompts.correctSafeLink, each: toReword, refuse: refuseRules }),
      },
    }),
  },
  // One try, because the model already gets three drafts in a pass and a second pass would ask it the same thing.
  maxTries: 1,
  // A schedule and no record trigger: what it reads is written all over the business, so a start on a record would put it
  // beside other writers of one record type with no order between them (check-programs.ts, AE-3).
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
