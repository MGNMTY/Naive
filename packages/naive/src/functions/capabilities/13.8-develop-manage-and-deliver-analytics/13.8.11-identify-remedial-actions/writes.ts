// What the silent activities of 13.8.11 "Identify remedial actions" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.11": {
    leaves: "A person has chosen one remedy from those weighed, and its steps, owner, dates and check are asked of the function that keeps corrective actions, unless the choice is to leave it as it is. A shortcoming that has already hurt someone is asked to be put on the register of risks.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each shortcoming a study shows",
        fields: {
          id: { set: "the shortcoming in a few words" },
          question: { written: ["research-synthesis.findings"], saying: "what to do about the shortcoming, as a question" },
          options: { written: ["research-synthesis.findings", "postmortem.contributing_causes", "process.steps"], saying: "each remedy that would remove a cause, and last of all, in these very words, \"Leave it as it is\"" },
          answer: { asked: "Which of these do you want to do?" },
          reasons: { asked: "Why this one, and why not the others?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "clients-not-told-the-price", question: "Test value: what do we do about clients who learn the second month's price too late?",
          options: ["Say the price at the first meeting", "Send the price a week before the month ends", "Leave it as it is"], answer: "Say the price at the first meeting",
          reasons: [{ claim: "Test value: it costs nothing, and most who left were surprised by the price", kind: "for" }, { claim: "Test value: a message a week before is often not read", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [3],
      },
      asks({
        from: "13.8.11", wants: CorrectiveAction, only_when: "the answer the person gives is another one than \"Leave it as it is\"", due: { in_order: true, by: "rule" }, closes: [2, 4, 5, 8], drawn: ["research-synthesis.findings", "research-synthesis.conclusion", "postmortem.contributing_causes", "process.owner", "process.steps"],
        basis: ["research-synthesis/test-why-clients-leave", "postmortem/test-late-price", "process/test-onboarding"],
        saying: "the condition that causes it and never a person, each step of the chosen remedy with one owner and a date, who answers for the whole and by when, and who will check that it worked. The checker is not the one who did the work",
        about: "Test value: no step says the price. Test operations adds it to the first meeting by January 9 and answers for the plan, which ends January 31. The founder checks on March 1 whether new clients knew the price.",
      }),
      asks({
        from: "13.8.11", wants: Risk, only_when: "a look back on the same thing says who or what it has already hurt", due: { in_order: true, by: "rule" }, closes: [6], drawn: ["research-synthesis.findings", "postmortem.impact", "process.name"], basis: ["research-synthesis/test-why-clients-leave", "postmortem/test-late-price", "process/test-onboarding"],
        saying: "what happens if nothing is done and whom it has hurt already, and that a person has still to judge how likely it is and what it would cost, so that this remedy can be ranked beside the others",
        about: "Test value: clients go on leaving after the first month because the price surprises them. One client is lost already. How likely is another, and what would it cost?",
      }),
    ],
    reads: [
      {
        record: ResearchSynthesis, for: "the finding that shows the shortcoming, and how strongly it is held", needed: true,
        missing: { wait: "A remedy for something nobody has shown is a guess. It opens once the report 13.8.10 asked for is written." },
        good: { id: "test-why-clients-leave", status: "approved", question: "Test value: why do clients leave after the first month?", findings: [{ id: "price-surprise", statement: "Test value: most clients who left did not know the price of the second month", confidence: "moderate" }], conclusion: "Test value: clients learn the price too late" },
        poor: { when: "every finding in it is very weakly held", like: { findings: [{ id: "price-surprise", statement: "Test value: most clients who left did not know the price of the second month", confidence: "very-low" }] }, then: { ask: "This is only a weak sign. Do you want to act on it now, or find out more first?" } },
        changed: { mark: "The decision is marked when the finding it rests on was weakened or turned round. Steps already taken are not undone." },
        taken_back: { mark: "The decision and the plan are marked at once, so a person can stop steps not yet taken." },
      },
      {
        record: Process, for: "the work that falls short, who owns it and where a step could change", needed: false,
        missing: { go_on: "The remedy may be about something other than a process. The founder answers for it, and the request says that no process is on record.", leaves: [
          { write: 0, is: {
            options: ["Write the price in the first message a client gets", "Send the price a week before the month ends", "Leave it as it is"], answer: "Write the price in the first message a client gets",
          } },
          { write: 1, is: { about: "Test value: clients learn the price too late, and no process is on record for it. The founder writes it in the first message by January 9 and answers for the plan, which ends January 31. Test operations checks on March 1 whether new clients knew the price.", basis: ["research-synthesis/test-why-clients-leave", "postmortem/test-late-price"] } },
          { write: 2, is: { basis: ["research-synthesis/test-why-clients-leave", "postmortem/test-late-price"] } },
        ] },
        good: { id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-operations", status: "active", steps: [{ id: "first-meeting", do: "Test value: meet the client" }] },
        poor: { when: "the process is retired", like: { status: "retired" }, then: { go_on: "No remedy is offered in work no longer done, and the person says whether the shortcoming went with it. The request about the risk does not rest on that work.", leaves: [
          { write: 0, is: {
            options: ["Send the price a week before the month ends", "Leave it as it is"], answer: "Leave it as it is",
            reasons: [{ claim: "Test value: new clients are no longer taken on this way, so the shortcoming went with it", kind: "for" }],
          } },
          { write: 1, not_written: true }, { write: 2, is: { basis: ["research-synthesis/test-why-clients-leave", "postmortem/test-late-price"] } },
        ] } },
        changed: { mark: "The plan is marked, because the step it was to change may read differently now or have a new owner." },
        taken_back: { mark: "The plan is marked, since the work it was to put right is gone." },
      },
      {
        record: Postmortem, for: "causes already found when the same thing went wrong before", needed: false,
        missing: { go_on: "The cause is taken from the study alone, and the request says so. With no look back, no risk is asked for.", leaves: [{ write: 1, is: { about: "Test value: the study alone shows the cause, which is that clients learn the price too late. It has to be said. Test operations adds it to the first meeting by January 9 and answers for the plan, which ends January 31. The founder checks on March 1 whether new clients knew the price.", basis: ["research-synthesis/test-why-clients-leave", "process/test-onboarding"] } }, { write: 2, not_written: true }] },
        good: { id: "test-late-price", title: "Test value: a client left over the price", date: "2025-12-01", trigger: "requested", summary: "Test value", impact: "Test value: one client lost", contributing_causes: ["Test value: no step says the price"], actions: [], status: "reviewed" },
        poor: { when: "no person has read it through", like: { status: "draft" }, then: { go_on: "Its causes are offered as possible and not as found.", leaves: [{ write: 1, is: { about: "Test value: it may be that no step says the price, which no person has confirmed. Test operations adds it to the first meeting by January 9 and answers for the plan, which ends January 31. The founder checks on March 1 whether new clients knew the price." } }] } },
        changed: { mark: "The decision is marked when a cause the remedy removes is no longer thought to be one." },
        taken_back: { mark: "The decision is marked when its remedy came from this look back and not from the study." },
      },
    ],
    tries: [
      {
        when: "the study, the process and the look back have other names",
        reads: { "research-synthesis": { id: "test-other-study" }, process: { id: "test-first-month" }, postmortem: { id: "test-other-look-back" } },
        leaves: [
          { write: 1, is: { basis: ["research-synthesis/test-other-study", "postmortem/test-other-look-back", "process/test-first-month"] } },
          { write: 2, is: { basis: ["research-synthesis/test-other-study", "postmortem/test-other-look-back", "process/test-first-month"] } },
        ],
      },
      {
        when: "the finding is held less strongly, and the person leaves things as they are",
        reads: { "research-synthesis": { findings: [{ id: "price-surprise", statement: "Test value: most clients who left did not know the price of the second month", confidence: "low" }] } },
        leaves: [
          { write: 0, is: { answer: "Leave it as it is", reasons: [{ claim: "Test value: the sign is still weak, and we look again in spring", kind: "for" }] } },
          { write: 1, not_written: true },
        ],
      },
    ],
    left: [{ contents: [1, 7], why: "They wait for process-improvement, which would hold the shortcoming with the result that shows it, and the measure that proves the remedy worked. It would fit a shortcoming in a process and no other." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
