// finance 9.3.1 "Manage financial policies and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
// Three activities ask for what the books cannot do without: a promise from each provider, a right to approve, and the tools (EE-543).

import { e9_3_1 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { askedAndSaid, asksInCode, draft, opensToAsk, redraft, takeBack } from "../../asks-for-records.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { missingForPromises, promisesWanted, unpromisedTools } from "./9.3.1.1-negotiate-service-level-agreements/service-promises.ts";
import { kindsWithoutLimit, missingForLimits, rightsWanted } from "./9.3.1.4-set-and-enforce-approval-limits/approval-limits.ts";
import { financeToolsWanted, kindsWithoutOneSource } from "./9.3.1.5-establish-common-financial-systems/official-sources.ts";

const PROMISE = "The request asks an outside provider for a written promise of how fast and how well its finance tool works. Say which tool needs the promise, by its title. Say what stops in the business when the tool is down. Say what the contract holds today, or that it has no terms about the work. Write plain short sentences a founder can read, and use every text listed under must_say word for word. Never invent a term, a number, a date, a price or a level of service, and never say that a promise was made.";
const TOOLS = "The request asks for finance tools to be connected or mended, so that each kind of money record has one official source. Say which kinds need one, by the names the input gives them. Where a tool is failing or was disconnected, name it by its id, say what goes stale or what it used to hold, and ask for it to be mended or replaced. Where two tools claim one kind, name both and ask which one stays the source. Say what each accounting rule asks of the tool, or that no accounting rules were read. When there is no list of accounts yet, say one is needed before the first entry, and when two accounts share a code, name the code and ask for that to be settled first. Write plain short sentences a founder can read, and use every text listed under must_say word for word. Never recommend a product by name, and never invent a rule, a tool, a price or a date.";
/** What the model is asked. It writes only what a request says. Its id, the record it wants, what it rests on, its day and its state are code's. */
export const prompts = {
  askForPromise: { id: "askForPromise", text: `Read the tool and its contract. Write about, the words of one new request. ${PROMISE}` },
  askForPromiseAgain: { id: "askForPromiseAgain", text: `Read the tool and its contract. One of them changed after the request was raised. Write about anew, from what they say now and from nothing else. ${PROMISE}` },
  askForTools: { id: "askForTools", text: `Read the kinds of money record to ask for, the finance tools, the accounting rules and the account codes. Write about, the words of one new request. ${TOOLS}` },
  askForToolsAgain: { id: "askForToolsAgain", text: `Read the kinds of money record to ask for, the finance tools, the accounting rules and the account codes. One of them changed after the request was raised. Write about anew, from what they say now and from nothing else. ${TOOLS}` },
} as const;

export const program = process(e9_3_1, {
  title: "Manage financial policies and procedures",
  activities: {
    "9.3.1.1": activity({
      title: "Negotiate service-level agreements",
      entry: opensToAsk(promisesWanted),
      exit: askedAndSaid(promisesWanted, unpromisedTools, missingForPromises),
      tasks: {
        "9.3.1.1.N1": draft(promisesWanted, ServiceLevel, "Ask each finance provider for a written promise", prompts.askForPromise),
        "9.3.1.1.N2": redraft(promisesWanted, ServiceLevel, "Bring an open request for the promise up to date", prompts.askForPromiseAgain),
        "9.3.1.1.N3": takeBack(promisesWanted, "Take back a request for the promise that is no longer needed"),
      },
    }),
    "9.3.1.2": activity({
      title: "Establish accounting policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.1.3": activity({
      title: "Publish accounting policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.1.4": activity({
      title: "Set and enforce approval limits",
      entry: opensToAsk(rightsWanted),
      exit: askedAndSaid(rightsWanted, kindsWithoutLimit, missingForLimits),
      tasks: asksInCode(rightsWanted),
    }),
    "9.3.1.5": activity({
      title: "Establish common financial systems",
      entry: opensToAsk(financeToolsWanted),
      exit: askedAndSaid(financeToolsWanted, kindsWithoutOneSource),
      tasks: {
        "9.3.1.5.N1": draft(financeToolsWanted, Connection, "Ask for the tools that settle which source is official", prompts.askForTools),
        "9.3.1.5.N2": redraft(financeToolsWanted, Connection, "Bring an open request for the tools up to date", prompts.askForToolsAgain),
        "9.3.1.5.N3": takeBack(financeToolsWanted, "Take back a request for the tools that is no longer needed"),
      },
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). Weekly: a promise, a limit or a lost tool can wait some days.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
});
