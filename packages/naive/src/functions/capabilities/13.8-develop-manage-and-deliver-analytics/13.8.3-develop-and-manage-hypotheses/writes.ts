// What the silent activities of 13.8.3 "Develop and manage hypotheses" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Bet } from "../../../../records/types/bet.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.3": {
    leaves: "Strategy is asked for the test of each claim the question rests on, and for any claim still missing, put so it could turn out wrong. The test is fixed before anybody looks at the result.",
    writes: [
      asks({
        from: "13.8.3", wants: Bet, subject: "claim-of-study", of: { field: "project.id", id: "why-do-clients-leave" }, only_when: "no claim on record still stands, because there is none or each one was refuted, superseded or withdrawn", due: { in_order: false, by: "rule" }, closes: [1, 7, 8], drawn: ["project.purpose", "project.deliverables", "bet.statement", "bet.status"], basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving"],
        saying: "each claim in one sentence with what would show it wrong, how much of the data had been seen when it was written, and which earlier claim it replaces or drops and why",
        about: "Test value: add the claim that most clients who leave after the first month could not book a time that suited them. It is wrong if fewer than half say so. Nobody has read their answers yet. It replaces the claim on the price, which no longer stands.",
      }),
      asks({
        from: "13.8.3", wants: PreRegistration, subject: "test-of-study", of: { field: "project.id", id: "why-do-clients-leave" }, closes: [2, 4, 5, 6], drawn: ["project.acceptance", "bet.statement", "bet.falsified_by", "pre-registration.exclusions"], basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving", "pre-registration/test-price-plan"],
        saying: "what is measured for each claim, the line it must pass, how the answers become a figure, who is left out and why, and how many cases are enough",
        about: "Test value: count the clients who left and named the price first. The claim holds at half or more. Leave out clients who moved away. Stop at 30 clients. The founder accepts the answer.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the study, which is a project that names the decision its answer is for: the question the claims must answer, and what counts as good enough", needed: true,
        missing: { wait: "A claim with no question behind it is a guess nobody asked for. It opens once a project is there." },
        good: { id: "why-do-clients-leave", status: "active", name: "Test value: why clients leave", purpose: "Test value: to know why clients leave after the first month", sponsor: "test-founder", informs: ["offer-a-second-month-price"], deliverables: ["Test value: a table of reasons"], acceptance: [{ test: "Test value: it covers at least 30 clients who left", accepted_by: "test-founder" }] },
        poor: { when: "it does not say what a good enough answer is", like: { acceptance: [] }, then: { wait: "The line a claim must pass rests on it. It opens once 13.8.2 has set the project's limits." } },
        changed: { propose_again: "Claims are asked for again when the question changes. A claim a person has already fixed is not reworded: a new one is asked for beside it." },
        taken_back: { mark: "The requests are marked, so nobody plans a test for a question that is no longer asked." },
      },
      {
        record: Bet, for: "the claims already held, so none is asked for twice and a weak one is replaced or dropped", needed: false,
        missing: {
          go_on: "Every claim is asked for as a new one, and the request says there were none to compare it with.",
          leaves: [
            { write: 0, is: { about: "Test value: add the claim that most clients who leave after the first month could not book a time that suited them. It is wrong if fewer than half say so. Nobody has read their answers yet. No earlier claim is on record.", basis: ["project/why-do-clients-leave"] } },
            { write: 1, is: { about: "Test value: The claim is new and is asked for beside this. Count the clients who left and gave its reason first. It holds at half or more. Leave out clients who moved away. Stop at 30 clients. The founder accepts the answer.", basis: ["project/why-do-clients-leave", "pre-registration/test-price-plan"] } },
          ],
        },
        good: { id: "test-price-drives-leaving", kind: "empirical", statement: "Test value: most clients who leave do so because of the price", falsified_by: "Test value: fewer than half name the price", status: "proposed" },
        poor: { when: "the claim was withdrawn", like: { status: "withdrawn" }, then: {
          go_on: "It is not tested. It is named in the request, so nobody writes it again without a new reason.",
          leaves: [
            { write: 0, is: {} },
            { write: 1, is: { about: "Test value: The claim is new and is asked for beside this. Count the clients who left and gave its reason first. It holds at half or more. Leave out clients who moved away. Stop at 30 clients. The founder accepts the answer.", basis: ["project/why-do-clients-leave", "pre-registration/test-price-plan"] } },
          ],
        } },
        changed: { propose_again: "The test is asked for again, so that it fits the claim as it now reads." },
        taken_back: { mark: "The test asked for is marked, since the claim it was to test is gone." },
      },
      {
        record: PreRegistration, for: "a plan already written for the same claim, and the rules it set for leaving a case out", needed: false,
        missing: {
          go_on: "The whole plan is asked for as new, and the request says no earlier one was read.",
          leaves: [
            { write: 1, is: { about: "Test value: count the clients who left and named the price first. The claim holds at half or more. No client is left out yet. Stop at 30 clients. The founder accepts the answer. No earlier plan was read.", basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving"] } },
          ],
        },
        good: { id: "test-price-plan", status: "draft", thesis: { statement: "Test value: most clients who leave do so because of the price" }, exclusions: [{ statement: "Test value: clients who moved away", why: "Test value: no price would have kept them" }] },
        poor: { when: "the plan was withdrawn", like: { status: "withdrawn" }, then: {
          go_on: "Nothing is copied from it, and a new plan is asked for.",
          leaves: [
            { write: 1, is: { about: "Test value: count the clients who left and named the price first. The claim holds at half or more. No client is left out yet. Stop at 30 clients. The founder accepts the answer.", basis: ["project/why-do-clients-leave", "bet/test-price-drives-leaving"] } },
          ],
        } },
        changed: { go_on: "Strategy owns the plan and has written what was asked. Asking again would undo its work." },
        taken_back: { propose_again: "A claim with no plan cannot be tested fairly, so a new plan is asked for." },
      },
    ],
    tries: [
      {
        when: "the study, the claim and the plan are other ones",
        reads: { project: { id: "test-other-study" }, bet: { id: "test-other-claim" }, "pre-registration": { id: "test-other-plan" } },
        leaves: [
          { write: 1, is: { id: "wants-pre-registration--pre-registration--test-of-study-test-other-study", basis: ["project/test-other-study", "bet/test-other-claim", "pre-registration/test-other-plan"] } },
        ],
      },
      {
        when: "the claim of another study was withdrawn",
        reads: { project: { id: "test-other-study" }, bet: { status: "withdrawn" } },
        leaves: [
          { write: 0, is: { id: "wants-bet--bet--claim-of-study-test-other-study", basis: ["project/test-other-study", "bet/test-price-drives-leaving"] } },
          { write: 1, is: { about: "Test value: The claim is new and is asked for beside this. Count the clients who left and gave its reason first. It holds at half or more. Leave out clients who moved away. Stop at 30 clients. The founder accepts the answer.", id: "wants-pre-registration--pre-registration--test-of-study-test-other-study", basis: ["project/test-other-study", "pre-registration/test-price-plan"] } },
        ],
      },
    ],
    left: [{ contents: [3], why: "The test plan holds what is judged and has no field for the other facts to collect, such as groups and possible causes." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
