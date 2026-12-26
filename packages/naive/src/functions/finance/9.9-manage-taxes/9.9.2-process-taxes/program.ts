// finance 9.9.2 "Process taxes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// Code works out every amount and every date and words each return (./tax-returns.ts). A model words the questions a
// person answers (./tax-questions.ts) and the answer to a letter (./tax-watch.ts). Nothing is sent from here: whoever
// files is asked to. Activities 9.9.2.4 and 9.9.2.5 are not built.

import { e9_9_2 } from "./element.ts";
import { monitorTaxComplianceRule } from "./9.9.2.6-monitor-tax-compliance/monitor-tax-compliance.ts";
import { taxQuestions } from "./tax-questions.ts";
import { returnsAbroad, returnsAtHome } from "./tax-returns.ts";
import { lettersToAnswer, taxWatch } from "./tax-watch.ts";
import { chosen } from "../tax-decisions.ts";
import { draft, raise, redraft, update } from "../../asks-for-records.ts";
import { entry, said, settled } from "../../findings.ts";
import { ask, askAgain } from "../../open-questions.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";

const question = "The inputs hold one entry in the books that says nothing on tax, the taxes that could fall on it, the law behind each duty and the strategy a person agreed. Write `question`: one sentence that asks whether the tax falls on it, with the name of the tax and what the entry was for. Write `candidates`, one for each entry of `options` with the same id: a label of a few words, and in `why` one sentence on what it costs and what it risks. Set `proposed_by` to kind agent and id finance-agent. Write `reasons`, two to six of them: each makes one claim, says whether it is for, against or context, and cites in `citations` the `ref` it was read from, taken from `may_cite`. Give the facts of the entry, the law and the answer of the strategy one reason each. Say everything listed in `must_say` word for word somewhere in these fields. Never add an option, never say which one to take, and never invent a law, a ruling, a rate, an amount or a date that the inputs do not hold.";
const letter = "The inputs hold one letter from a tax authority, the return it asks about and the entries in the books behind that return. Write `about`: ask for the letter to be answered, name the authority, the reference, the subject and the day to answer by, and then give the proposed answer in one to three sentences. The answer says what the return shows, what the books show and why, from the explanation of the entries and from nothing else. If the return and the books differ, say both amounts and do not explain the difference away. If the return was withdrawn or the books hold nothing, say that plainly. End by asking for what was sent, by whom and when to be kept on the letter. If `asked_before` is there, an answer was approved already: say that this one goes out beside it and what is new. Say everything listed in `must_say` word for word. Never admit a fault, never promise a payment, and never invent an amount, a date, a law or a reason that the inputs do not hold.";
const again = "`standing` is what is written now, and nobody has answered it. The records it rests on have changed. Write it again and keep what is still true.";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  askTaxQuestion: { id: "askTaxQuestion", text: question },
  askTaxQuestionAgain: { id: "askTaxQuestionAgain", text: `${question} ${again}` },
  answerLetter: { id: "answerLetter", text: letter },
  answerLetterAgain: { id: "answerLetterAgain", text: `${letter} ${again}` },
} as const;

export const program = process(e9_9_2, {
  title: "Process taxes",
  // One try, because a draft is already asked for again when it is refused, and what is missing after that is a person's.
  maxTries: 1,
  activities: {
    "9.9.2.1": activity({
      title: "Perform tax planning/strategy",
      entry: entry(taxQuestions, "a tax strategy is agreed, a registration gives a rate, and the entries say what they were for"),
      exit: chosen(taxQuestions, "a person is asked about each entry the books leave a tax question on"),
      tasks: {
        "9.9.2.1.N1": ask(taxQuestions, "Ask whether tax falls on each entry that does not say", prompts.askTaxQuestion),
        "9.9.2.1.N2": askAgain(taxQuestions, "Bring each open question up to date", prompts.askTaxQuestionAgain),
      },
    }),
    "9.9.2.2": activity({
      title: "Prepare tax returns",
      entry: entry(returnsAtHome, "the registrations at home say how often a return is due, and the bills, the books and the payments of the period say what each was for"),
      exit: settled(returnsAtHome, "the return of each period at home is asked for, with the tax it shows"),
      tasks: {
        "9.9.2.2.N1": raise(returnsAtHome, "Ask for each return at home to be signed and filed"),
        "9.9.2.2.N2": update(returnsAtHome, "Bring each return nobody has agreed up to date"),
      },
    }),
    "9.9.2.3": activity({
      title: "Prepare foreign taxes",
      entry: entry(returnsAbroad, "the registrations abroad give a rate and a day, and the bills, the books and the exchange rate of the period can be worked from"),
      exit: settled(returnsAbroad, "the return of each period abroad is asked for, with the tax it shows"),
      tasks: {
        "9.9.2.3.N1": raise(returnsAbroad, "Ask for each return abroad to be signed and filed"),
        "9.9.2.3.N2": update(returnsAbroad, "Bring each return nobody has agreed up to date"),
      },
    }),
    "9.9.2.4": activity({
      title: "Calculate deferred taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.5": activity({
      title: "Account for taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.6": activity({
      title: "Monitor tax compliance",
      entry: entry(taxWatch, "the returns filed, the registrations and the tax payments can be checked against each other"),
      exit: said(taxWatch, "each return is said to be on time, late or still open, with the gaps and the differences"),
      tasks: {
        "9.9.2.6.N1": task.code.rule("monitor tax compliance", monitorTaxComplianceRule),
      },
    }),
    "9.9.2.7": activity({
      title: "Address tax inquiries",
      entry: entry(lettersToAnswer, "each letter about tax gives a day to answer by, and the return and the books behind it can be shown"),
      exit: settled(lettersToAnswer, "an answer to each open letter about tax is put forward"),
      tasks: {
        "9.9.2.7.N1": draft(lettersToAnswer, AuthorityNotice, "Put forward an answer to each letter about tax", prompts.answerLetter),
        "9.9.2.7.N2": redraft(lettersToAnswer, AuthorityNotice, "Bring each answer nobody has approved up to date", prompts.answerLetterAgain),
      },
    }),
  },
  // A schedule and no record trigger: this program reads and writes decisions and requests, so one that starts on a
  // record would start itself again. Every day, because a letter can give ten days to answer.
  triggers: [{ kind: "schedule", every: "daily" }],
  requires: { meetings: [E9_1_1] },
  writes: [Budget],
});
