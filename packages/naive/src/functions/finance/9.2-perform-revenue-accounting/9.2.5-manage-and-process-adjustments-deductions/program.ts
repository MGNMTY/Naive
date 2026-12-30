// finance 9.2.5 "Manage and process adjustments/deductions" (B15, EE-340). packages/naive/importers/generate-programs.ts
// wrote its skeleton from the element tree; its guards, checks, tasks and prompts are written here by pull request, as
// Strategy 1.1.1 does.
//
// A person decides whether a bill changes, and customer service tells the customer. Naive sets out each way to settle the
// bill with its amount, calls the talk over it and asks for the answer to be passed on. The bill itself is changed by 9.2.5.5
// and the books by 9.2.5.6, which are not built, and neither is 9.2.5.1.

import { e9_2_5 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, changed, process, reaches, type Check, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { answer, workable } from "../business.ts";
import { notAsked, overtaken, raise, takeBack, update, type Asking } from "../../asks-for-records.ts";
import { ask, askAgain, notPut, type Inquiry } from "../../open-questions.ts";
import { agendaTask, callTask, heldTask, unheld, type Calling } from "../meetings.ts";
import { judgeable, QUESTIONS } from "./disputes.ts";
import * as change from "./9.2.5.2-analyze-adjustments/bill-change.ts";
import * as reply from "./9.2.5.3-correspond-negotiate-with-customer/answer-to-customer.ts";
import * as meeting from "./9.2.5.4-discuss-resolution-with-internal-parties/bill-meeting.ts";

/** What every prompt about a disputed bill says, so that the reasons can be held against the records. */
const FACTS = "Write each amount with its currency, as digits with no separators, such as 1500 USD. Never invent what the customer or anybody here said, never state a number the records do not hold, and never say what the answer should be.";
/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  reasonsForChange: {
    id: "reasonsForChange",
    text: `A customer says a bill is wrong, and a person will choose whether to leave it or take a line off it. Read the bill, what the customer said, the cause customer service found and what the policy says. Write the reasons that person should weigh, each one sentence with kind for, against or context. Quote the cause word for word, and say that customer service found it. Quote the rule of the policy that fits this case, or give no rule when none fits. Say how much the policy lets the business give back without asking, as context, when it names an amount. ${FACTS}`,
  },
  reasonsAfterMeeting: {
    id: "reasonsAfterMeeting",
    text: `Sales, delivery and finance talked about this disputed bill, and the question about it is still open. Read the reasons so far, what was said in the meeting and the cause customer service found. Answer with all the reasons: each earlier one word for word, one more for each thing said, quoted word for word with who said it, and the cause customer service found, quoted word for word. Leave out an earlier reason that gives another cause than the one customer service names now. ${FACTS}`,
  },
  sayWhatWasSaid: { id: "sayWhatWasSaid", text: "What did sales, delivery and finance say about this disputed bill? Write down each thing said, with when it was said, who said it and the bill it was about. End with the next step, said by whoever takes it." },
} as const;

const SETTLES = ["question", "options", "due", "decides", "candidates"] as const;
const asking: Inquiry = { questions: change.questions, ids: QUESTIONS, reads: [Invoice, SupportCase], mayRead: [Policy, Payment, JournalEntry], words: ["reasons"], settles: SETTLES };
const wanting: Asking = { from: reply.FROM, wants: reply.wants, types: [SupportCase], reads: [DecisionRecord, SupportCase, Invoice], mayRead: [], over: reply.isWithdrawn };
const talkReads = [Invoice, SupportCase, DecisionRecord] as const;
const calling: Calling = { plans: meeting.plans, ids: meeting.IDS, things: "bills", asks: prompts.sayWhatWasSaid, reads: talkReads, mayRead: [] };
const hearing: Inquiry = { questions: meeting.heard, ids: [QUESTIONS], reads: talkReads, mayRead: [Meeting], words: ["reasons"] };

const places = (...types: readonly Parameters<typeof placeOf>[0][]): readonly string[] => types.map(placeOf);
const changeAsked: Check = {
  says: "every bill a customer says is wrong has the question what to do open or answered, with each way to settle it",
  reads: places(Invoice, SupportCase, Policy, DecisionRecord),
  check: (f) => answer(change.figures(f), { leftOut: judgeable(f).blocked, toDo: notPut(f, asking) }),
};
const customerAnswered: Check = {
  says: "customer service is asked to tell each customer what was settled about their bill",
  reads: places(DecisionRecord, SupportCase, Invoice, Request),
  check: (f) => answer({}, { leftOut: [...reply.answers(f).blocked, ...overtaken(f, wanting)], toDo: notAsked(f, wanting) }),
};
const billDiscussed: Check = {
  says: "every disputed bill with an open question was talked over, and the question says what was said",
  reads: places(...talkReads, Meeting),
  check: (f) => answer(meeting.figures(f), { leftOut: meeting.talks(f).blocked, toDo: [...unheld(calling, f), ...notPut(f, hearing)] }),
};

export const program = process(e9_2_5, {
  title: "Manage and process adjustments/deductions",
  // One try, because what is missing after a pass is a person's: a cause, a choice, or what was said.
  maxTries: 1,
  activities: {
    "9.2.5.1": activity({
      title: "Establish policies/procedures for adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.2": activity({
      title: "Analyze adjustments",
      entry: workable("the disputed bill adds up, and customer service found why the customer is right or wrong", [Invoice, SupportCase], judgeable),
      exit: changeAsked,
      tasks: {
        "9.2.5.2.N1": ask(asking, "Open the question what to do about a disputed bill", prompts.reasonsForChange),
        "9.2.5.2.N2": askAgain(asking, "Bring an open question about a disputed bill up to date", prompts.reasonsForChange),
      },
    }),
    "9.2.5.3": activity({
      title: "Correspond/Negotiate with customer",
      entry: workable("a person settled what the customer gets, or the bill was cancelled, and the customer waits for an answer", [DecisionRecord, SupportCase, Invoice], reply.answers),
      exit: customerAnswered,
      tasks: {
        "9.2.5.3.N1": raise(wanting, "Ask customer service to answer the customer"),
        "9.2.5.3.N2": update(wanting, "Bring the request for an answer up to date"),
        "9.2.5.3.N3": takeBack(wanting, "Withdraw the request once the customer lets the complaint go"),
      },
    }),
    "9.2.5.4": activity({
      title: "Discuss resolution with internal parties",
      entry: workable("a question about a disputed bill is open and says how it could be settled", talkReads, meeting.talks),
      exit: billDiscussed,
      tasks: {
        "9.2.5.4.N1": callTask(calling, "Call the meeting on a disputed bill"),
        "9.2.5.4.N2": agendaTask(calling, "Keep the agenda in step with what the customer said"),
        "9.2.5.4.N3": heldTask(calling, "Say what was said in the meeting"),
        "9.2.5.4.N4": askAgain(hearing, "Put what was said into the reasons of the open question", prompts.reasonsAfterMeeting),
      },
    }),
    "9.2.5.5": activity({
      title: "Prepare chargeback invoices",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.5.6": activity({
      title: "Process related entries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A customer who disputes a bill waits, and so does the answer once a person has decided. The clock takes up what changed besides.
  triggers: [{ kind: "schedule", every: "daily" }, changed(DecisionRecord, ["answer"], { ids: ["adjust-"] }), reaches(SupportCase, "created", {})],
  writes: [],
});
