// What the silent activities of 13.10.1 "Develop sustainability capability" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Contract } from "../../../../records/types/contract.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** A duty the law sets, as test values. Each activity below reads it for a different reason. */
const testDuty = {
  id: "test-duty", title: "Test duty: report packaging used each year", kind: "report", authority: "Test authority", basis: "Test rule 2",
  recurrence: "annual", due_date: "2026-03-31", prep_days: 10, owner: "test-founder", status: "upcoming",
};
/** The decision 13.10.1.3 writes, as test values. */
const testPromises = {
  id: "what-we-promise-about-people-and-the-environment", question: "What do we promise about people and the environment?",
  answer: "Test value: we use no packaging that cannot be recycled, and we pay everyone a fair wage", decided_by: "test-founder", decided_at: "2025-12-15T10:00:00Z", status: "decided",
};

export const writes: Specifications = {
  "13.10.1.1": {
    leaves: "Each law, contract or standard on people and the environment that binds the business is asked for as a duty with its source and its proof, each subject such a duty falls under is on record, and when somebody asks for more than that, one decision says which of those requests will be met too.",
    writes: [
      asks({
        from: "13.10.1.1", wants: Obligation, subject: "people-and-the-environment", closes: [1, 6],
        drawn: ["obligation.title", "contract.terms[].text", "contract.counterparty", "process.name", "process.purpose", "supplier.supplies"], basis: ["obligation/test-duty", "contract/test-supply-agreement", "process/test-packing", "supplier/test-box-maker"],
        saying: "each requirement not yet on record: its name, the law, contract or standard it comes from, who sets it, and the licence or record that would prove it is met. When none is missing, the request says so and asks for that to be confirmed",
        about: "Test value: the test customer's contract asks for packaging that can be recycled. The proof is the test box maker's data sheet. Please also check which packaging law covers a business that packs its own goods. The duty to report packaging is on record already.",
      }),
      {
        record: DecisionRecord, act: "create", one: "one decision on the requests that bind nobody by law or contract. It closes no content, because the register lists none for it. It is written all the same: the element says this activity records a decision, and a small business cannot meet every request it gets",
        only_when: "a person says somebody asked for something that no law or contract requires", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "which-requests-we-meet-by-choice" }, question: { set: "Which requests about people and the environment do we meet, though no law or contract makes us?" },
          options: { written: ["contract.counterparty", "contract.terms[].text", "supplier.name", "process.name"], saying: "each such request, who makes it and which work it would change" },
          answer: { asked: "Has a customer, lender or neighbour asked for something no contract holds you to? Which of these will you meet?" },
          reasons: { asked: "Why these, and why not the others?" },
          decided_by: { asked: "Who made this decision?" }, decided_at: { set: "the day the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "which-requests-we-meet-by-choice", question: "Which requests about people and the environment do we meet, though no law or contract makes us?",
          options: ["Test value: answer the test customer's yearly questions on energy use, on top of what the contract asks", "Test value: follow a published standard on waste, which changes test packing", "Test value: ask the test box maker for proof on every order of packaging", "None for now"],
          answer: "Test value: follow a published standard on waste, which changes test packing", reasons: [{ claim: "Test value: neighbours asked for it and it takes two hours a month", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: MaterialTopic, act: "create", one: "one subject for each that a duty on record falls under",
        only_when: "a duty on record that applies to the business bears on people or the environment", due: { in_order: true, by: "rule" },
        fields: {
          id: { written: ["obligation.title"], saying: "which of a fixed list of subjects it is, such as energy, water, waste, materials or pay" },
          name: { written: ["obligation.title"], saying: "the subject, in a word or two" },
          effect: { written: ["process.name", "process.purpose"], saying: "what the work of the business does to people or the environment on this subject" },
          pillar: { computed: ["obligation.title"], by: "whether the subject it falls under is about the environment, people or how the business is run" },
          value_chain: { written: ["obligation.title", "process.purpose"], saying: "whether it happens at suppliers, in the business's own work, or with customers and after" },
          reason: { asked: "Why is it large enough to manage and tell others about, or why is it not?" },
          obligations: { written: ["obligation.id", "obligation.title"], saying: "the ids of the duties on record that fall under it, each under one subject" },
          status: { asked: "Is what we do here large enough that we must manage it and tell others about it?" },
        },
        example: {
          id: "materials", name: "Materials", effect: "Test value: packing goods uses material that is thrown away once the goods arrive", pillar: "environmental", value_chain: ["own-operations", "downstream"],
          reason: "Test value: we send out packaging with every order", obligations: ["test-duty"], status: "active",
        },
        closes: [5],
      },
    ],
    reads: [
      {
        record: Process, for: "what the business does, which decides which laws reach it", needed: true,
        missing: { wait: "Which laws bind a business depends on what it does. It opens once one process is on record." },
        good: { id: "test-packing", name: "Test packing", purpose: "Test value: goods reach the customer whole", trigger: "An order is paid", owner: "test-founder", status: "active" },
        poor: { when: "every process is retired", like: { status: "retired" }, then: { wait: "It opens once the business has one process in use." } },
        changed: { propose_again: "A process that brings new work, such as handling food or goods from abroad, is checked for new duties. A reworded step is not." },
        taken_back: { mark: "The duties asked for because of that work are marked. The function that keeps them says whether they still bind." },
      },
      {
        record: Contract, for: "what customers, lenders and partners have written into their contracts", needed: false,
        missing: {
          go_on: "Only the law is searched, and the request says that no contract was read.",
          leaves: [
            { write: 0, is: { about: "Test value: no contract was read, so only the law was searched. Please also check which packaging law covers a business that packs its own goods. The duty to report packaging is on record already.", basis: ["obligation/test-duty", "process/test-packing", "supplier/test-box-maker"] } },
            { write: 1, is: { options: ["Test value: follow a published standard on waste, which changes test packing", "Test value: ask the test box maker for proof on every order of packaging", "None for now"] } },
          ],
        },
        good: {
          id: "test-supply-agreement", title: "Test supply agreement", counterparty: "test-customer", contract_type: "supply", status: "issued",
          terms: [{ id: "packaging", kind: "obligation", text: "All packaging can be recycled", on: "us" }],
        },
        poor: { when: "the contract is not signed yet", like: { status: "draft" }, then: {
          go_on: "Its terms are left out, because they bind nobody until it is signed.",
          leaves: [
            { write: 0, is: { about: "Test value: the test customer's contract is not signed yet, so its terms bind nobody and are left out. Please also check which packaging law covers a business that packs its own goods. The duty to report packaging is on record already.", basis: ["obligation/test-duty", "process/test-packing", "supplier/test-box-maker"] } },
            { write: 1, is: { options: ["Test value: answer the test customer's yearly questions on energy use", "Test value: follow a published standard on waste, which changes test packing", "Test value: ask the test box maker for proof on every order of packaging", "None for now"] } },
          ],
        } },
        changed: { propose_again: "A new or changed term on people or the environment is asked for as a duty of its own." },
        taken_back: { mark: "A duty that came only from that contract is marked, and may end with it." },
      },
      {
        record: Obligation, for: "the duties already on record, so none is asked for twice", needed: false,
        missing: {
          go_on: "Every requirement found is asked for, since none is on record yet.",
          leaves: [
            { write: 0, is: { about: "Test value: the test customer's contract asks for packaging that can be recycled. The proof is the test box maker's data sheet. Please also check which packaging law covers a business that packs its own goods. No duty is on record yet.", basis: ["contract/test-supply-agreement", "process/test-packing", "supplier/test-box-maker"] } },
            { write: 2, not_written: true },
          ],
        },
        good: testDuty,
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: {
          go_on: "It is not asked for again, unless what the business does has changed since.",
          leaves: [
            { write: 0, is: { about: "Test value: the test customer's contract asks for packaging that can be recycled. The proof is the test box maker's data sheet. Please also check which packaging law covers a business that packs its own goods. The duty to report packaging was judged not to apply, and is not asked for again.", basis: ["obligation/test-duty", "contract/test-supply-agreement", "process/test-packing", "supplier/test-box-maker"] } },
            { write: 2, not_written: true },
          ],
        } },
        changed: { go_on: "The function that keeps the duty changed it, and there is nothing to ask for." },
        taken_back: { propose_again: "The requirement is checked at its source once more, and asked for again only if it still binds." },
      },
      {
        record: Supplier, for: "what is bought in, since some duties fall on the business for its suppliers' work", needed: false,
        missing: {
          go_on: "Only the business's own work is checked, and the request says so.",
          leaves: [
            { write: 0, is: { about: "Test value: the test customer's contract asks for packaging that can be recycled. Please also check which packaging law covers a business that packs its own goods. No supplier was read, so only the business's own work was checked. The duty to report packaging is on record already.", basis: ["obligation/test-duty", "contract/test-supply-agreement", "process/test-packing"] } },
            { write: 1, is: { options: ["Test value: answer the test customer's yearly questions on energy use, on top of what the contract asks", "Test value: follow a published standard on waste, which changes test packing", "None for now"] } },
          ],
        },
        good: { id: "test-box-maker", name: "Test box maker", supplies: ["packaging"], status: "approved" },
        poor: { when: "nothing is bought from them any more", like: { status: "retired" }, then: {
          go_on: "What they supplied is left out.",
          leaves: [
            { write: 0, is: { about: "Test value: the test customer's contract asks for packaging that can be recycled. Please also check which packaging law covers a business that packs its own goods. The duty to report packaging is on record already.", basis: ["obligation/test-duty", "contract/test-supply-agreement", "process/test-packing"] } },
            { write: 1, is: { options: ["Test value: answer the test customer's yearly questions on energy use, on top of what the contract asks", "Test value: follow a published standard on waste, which changes test packing", "None for now"] } },
          ],
        } },
        changed: { propose_again: "When they start to supply something new, the duties on that thing are looked for." },
        taken_back: { mark: "A duty asked for because of that supplier is marked." },
      },
    ],
    tries: [
      {
        when: "the work, the contract, the supplier and the duty are other ones",
        reads: { process: { id: "test-cooking" }, contract: { id: "test-shop-agreement" }, supplier: { id: "test-farm" }, obligation: { id: "test-other-duty" } },
        leaves: [
          { write: 0, is: { basis: ["obligation/test-other-duty", "contract/test-shop-agreement", "process/test-cooking", "supplier/test-farm"] } },
          { write: 2, is: { id: "pay-and-hours", name: "Pay and hours", pillar: "social", obligations: ["test-other-duty"] } },
        ],
      },
    ],
    left: [
      { contents: [2, 3, 4, 7], why: "A duty has no field yet for what it asks in plain words, how strongly it binds, whom and what it covers, or when it was last checked against its source. The request says the first three in words." },
    ],
  },
  "13.10.1.2": {
    leaves: "For each promise on people and the environment, a goal with a figure, a date, yearly steps and one owner is asked of the strategy function.",
    writes: [
      asks({
        from: "13.10.1.2", wants: Goal, subject: "promises-about-people-and-the-environment", closes: [1, 2, 4, 5, 6, 7], drawn: ["decision-record.answer", "decision-record.id", "obligation.title", "obligation.due_date", "goal.statement"],
        basis: ["decision-record/what-we-promise-about-people-and-the-environment", "obligation/test-duty", "goal/test-main-goal"],
        saying: "for each promise: what will be true, the figure or finished work that shows it, the day it is due, one smaller goal for each year when it takes several, who answers for it, the promise or duty it answers, and the larger goal it serves",
        about: "Test value: all packaging can be recycled by December 31, 2027, and half of it by weight by the end of 2026. Everyone is paid a fair wage by June 30, 2026. The founder answers for both. They answer what we promised about people and the environment, and the first one helps to report packaging by March 31 each year. Both serve the goal to sell to 100 shops.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "what the business has promised, which 13.10.1.3 records", needed: true,
        missing: { wait: "It opens once 13.10.1.3 has recorded what the business promises. A goal with no promise behind it serves nobody." },
        good: testPromises,
        poor: { when: "nobody has answered it yet", like: { status: "open" }, then: { wait: "It opens on the day a person settles the promises." } },
        changed: { propose_again: "A new or reworded promise brings a new request for its own goal. Goals on the other promises are left alone." },
        taken_back: { mark: "The request for the goal of that promise is marked. A person says whether the goal is dropped." },
      },
      {
        record: Obligation, for: "the duties a goal helps to meet, and the dates they fix", needed: false,
        missing: {
          go_on: "Dates come from what the business can do, and the request says that no duty sets one.",
          leaves: [
            { write: 0, is: { about: "Test value: all packaging can be recycled by December 31, 2027, and half of it by weight by the end of 2026. Everyone is paid a fair wage by June 30, 2026. The founder answers for both. They answer what we promised about people and the environment. No duty sets a date, so the dates are what we can do. Both serve the goal to sell to 100 shops.", basis: ["decision-record/what-we-promise-about-people-and-the-environment", "goal/test-main-goal"] } },
          ],
        },
        good: testDuty,
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: {
          go_on: "No goal is tied to it.",
          leaves: [
            { write: 0, is: { about: "Test value: all packaging can be recycled by December 31, 2027, and half of it by weight by the end of 2026. Everyone is paid a fair wage by June 30, 2026. The founder answers for both. They answer what we promised about people and the environment. Both serve the goal to sell to 100 shops.", basis: ["decision-record/what-we-promise-about-people-and-the-environment", "goal/test-main-goal"] } },
          ],
        } },
        changed: { mark: "A goal that is due after the duty's new date is marked, because it would come too late." },
        taken_back: { mark: "A goal that named only that duty is marked. It may still be worth reaching." },
      },
      {
        record: Goal, for: "the larger goals of the business, so each new one serves one of them and none stands twice", needed: false,
        missing: {
          go_on: "The goals are asked for with no larger goal above them, and the request says so.",
          leaves: [
            { write: 0, is: { about: "Test value: all packaging can be recycled by December 31, 2027, and half of it by weight by the end of 2026. Everyone is paid a fair wage by June 30, 2026. The founder answers for both. They answer what we promised about people and the environment, and the first one helps to report packaging by March 31 each year. No larger goal is on record for them to serve.", basis: ["decision-record/what-we-promise-about-people-and-the-environment", "obligation/test-duty"] } },
          ],
        },
        good: { id: "test-main-goal", statement: "Test value: sell to 100 shops by the end of 2027", kind: "venture", status: "active" },
        poor: { when: "the larger goal was dropped", like: { status: "dropped" }, then: {
          go_on: "Nothing new is placed under it.",
          leaves: [
            { write: 0, is: { about: "Test value: all packaging can be recycled by December 31, 2027, and half of it by weight by the end of 2026. Everyone is paid a fair wage by June 30, 2026. The founder answers for both. They answer what we promised about people and the environment, and the first one helps to report packaging by March 31 each year. The one larger goal on record was dropped, so they stand under none.", basis: ["decision-record/what-we-promise-about-people-and-the-environment", "obligation/test-duty"] } },
          ],
        } },
        changed: { go_on: "A new figure in the larger goal does not change what was promised about people and the environment." },
        taken_back: { mark: "The goals under it are marked, since they need another one to serve." },
      },
    ],
    tries: [
      {
        when: "the promises, the duty and the larger goal are other ones",
        reads: { "decision-record": { id: "what-we-promise-from-now-on" }, obligation: { id: "test-other-duty" }, goal: { id: "test-other-goal" } },
        leaves: [
          { write: 0, is: { basis: ["decision-record/what-we-promise-from-now-on", "obligation/test-other-duty", "goal/test-other-goal"] } },
        ],
      },
    ],
    left: [{ contents: [3], why: "The measure does not exist yet. 13.10.1.4 defines it, and it can do so only once these goals are asked for. 13.10.1.5 then takes the first reading and names it on the measure as the starting point. This function owns measures, so it asks nobody for one." }],
  },
  "13.10.1.3": {
    leaves: "One signed decision says what the business promises about people and the environment, the policy that holds it is asked of risk and compliance, and where people must work differently or a promise could be broken unseen, a short process and a check follow.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision, signed by the person who may bind the business",
        fields: {
          id: { set: "what-we-promise-about-people-and-the-environment" }, question: { set: "What do we promise about people and the environment?" },
          options: { written: ["obligation.title", "obligation.authority", "goal.statement"], saying: "the promises the business could make, first what the law asks anyway, then what goes further" },
          answer: { asked: "Which promises do you make? Choose only what you can keep and show." },
          reasons: { asked: "Why these? What did you leave out, and why?" },
          decided_by: { asked: "What is your name?" }, decision_maker: { asked: "In what position do you approve this?" },
          decided_at: { set: "the day the person answered" }, status: { set: "decided" },
        },
        example: { ...testPromises, options: ["Test value: only what the test authority asks: report packaging used each year", "Test value: that, no packaging that cannot be recycled, and a fair wage for everyone", "Test value: all of that, and show it to each of the 100 shops we want to sell to"], decided_at: "2026-01-02", decision_maker: "founder", reasons: [{ claim: "Test value: customers ask about packaging every week", kind: "for" }] },
        closes: [8],
      },
      {
        record: Process, act: "create", one: "one process for keeping the promises, added to the work people already do",
        only_when: "a person says that a promise is kept only if people work differently from today", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "keep-our-promises" }, name: { set: "Keep our promises on people and the environment" },
          purpose: { set: "What we promise is what we do" },
          trigger: { asked: "When does this come up: with every order, every new supplier, or once a month?" },
          steps: { asked: "What will people do differently to keep these promises, and who does each thing?" },
          owner: { asked: "Who sees to it that this is done?" }, status: { set: "draft" },
        },
        example: {
          id: "keep-our-promises", name: "Keep our promises on people and the environment", purpose: "What we promise is what we do", trigger: "Test value: before any new packaging is ordered",
          steps: [{ id: "check-label", do: "Test value: check that the packaging can be recycled", by: "test-operations" }, { id: "keep-proof", do: "Test value: keep the maker's data sheet", by: "test-operations" }], owner: "test-founder", status: "draft",
        },
        closes: [4],
      },
      asks({
        from: "13.10.1.3", wants: Policy, subject: "people-and-the-environment", closes: [1, 2, 3, 7], drawn: ["obligation.title", "obligation.basis", "policy.title", "policy.rules[].text"], basis: ["obligation/test-duty", "policy/test-safety-policy"],
        saying: "a policy of one page that holds the promises just signed: what it is for, whom it covers and whether subcontractors are among them, one rule for each promise with the law behind it, and the day it is read again. When a policy already covers the subject, it asks for a new version of that one",
        about: "Test value: a one page policy on people and the environment for staff and subcontractors, which holds the promises signed today. Rule 1: no packaging that cannot be recycled, and what is used is reported each year under test rule 2. Rule 2: a fair wage for everyone. The test safety policy already lets anyone stop unsafe work, so this one does not say it again. To be read again in a year.",
      }),
      asks({
        from: "13.10.1.3", wants: Control, subject: "promises-about-people-and-the-environment", only_when: "a person says that a promise could be broken without anyone noticing", due: { in_order: true, by: "person" }, closes: [6], drawn: ["obligation.title", "obligation.evidence"], basis: ["obligation/test-duty"],
        asked: "Which promise could be broken without anyone noticing? What should be looked at, how often and by whom, and what does it leave behind? This is the proof the law asks for already.",
        saying: "one check for each promise that could be broken without anyone noticing: what is looked at, how often, by whom and what it leaves behind",
        about: "Test value: once a quarter, someone other than the buyer checks that a data sheet is kept for every kind of packaging on the shelf.",
      }),
    ],
    reads: [
      {
        record: Obligation, for: "what the law asks anyway, so no promise falls short of it", needed: false,
        missing: {
          go_on: "The founder may promise more than the law asks at any time. The policy request says that no duty was read, and asks for the law to be checked before anyone signs.",
          leaves: [
            { write: 0, is: { options: ["Test value: nothing until the law has been checked", "Test value: no packaging that cannot be recycled, and a fair wage for everyone", "Test value: all of that, and show it to each of the 100 shops we want to sell to"] } },
            { write: 2, is: { about: "Test value: a one page policy on people and the environment for staff and subcontractors, which holds the promises signed today. Rule 1: no packaging that cannot be recycled. Rule 2: a fair wage for everyone. The test safety policy already lets anyone stop unsafe work, so this one does not say it again. To be read again in a year. No duty was read, so please check the law before anyone signs.", basis: ["policy/test-safety-policy"] } },
            { write: 3, is: { basis: [] } },
          ],
        },
        good: { ...testDuty, evidence: "Test value: the receipt for last year's report" },
        poor: { when: "the duty does not apply to the business", like: { status: "not-applicable" }, then: {
          go_on: "It is not put forward as something the law asks.",
          leaves: [
            { write: 0, is: { options: ["Test value: no packaging that cannot be recycled, and a fair wage for everyone", "Test value: all of that, and show it to each of the 100 shops we want to sell to"] } },
            { write: 2, is: { about: "Test value: a one page policy on people and the environment for staff and subcontractors, which holds the promises signed today. Rule 1: no packaging that cannot be recycled. Rule 2: a fair wage for everyone. The test safety policy already lets anyone stop unsafe work, so this one does not say it again. To be read again in a year.", basis: ["policy/test-safety-policy"] } },
            { write: 3, is: { basis: [] } },
          ],
        } },
        changed: { mark: "The decision is marked when the law now asks for more than was promised." },
        taken_back: { go_on: "The promise was the business's own as well, and it stands until a person withdraws it." },
      },
      {
        record: Goal, for: "what the business means to become, so its promises do not pull against it", needed: false,
        missing: {
          go_on: "The promises rest on the law and on what the founder holds to be right, and the result says that no goal was read.",
          leaves: [
            { write: 0, is: { options: ["Test value: only what the test authority asks: report packaging used each year", "Test value: that, no packaging that cannot be recycled, and a fair wage for everyone"] } },
          ],
        },
        good: { id: "test-main-goal", statement: "Test value: sell to 100 shops by the end of 2027", kind: "venture", status: "active" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: {
          go_on: "No promise is drawn from it.",
          leaves: [
            { write: 0, is: { options: ["Test value: only what the test authority asks: report packaging used each year", "Test value: that, no packaging that cannot be recycled, and a fair wage for everyone"] } },
          ],
        } },
        changed: { mark: "The decision is marked when the new goal could not be reached without breaking a promise. A person chooses between them." },
        taken_back: { go_on: "A promise to people outside does not end because a goal inside did." },
      },
      {
        record: Policy, for: "the rules already in force, such as those on safety, so two policies never say different things", needed: false,
        missing: {
          go_on: "A first policy is asked for.",
          leaves: [
            { write: 2, is: { about: "Test value: a one page policy on people and the environment for staff and subcontractors, which holds the promises signed today. Rule 1: no packaging that cannot be recycled, and what is used is reported each year under test rule 2. Rule 2: a fair wage for everyone. It is the first policy of the business. To be read again in a year.", basis: ["obligation/test-duty"] } },
          ],
        },
        good: {
          id: "test-safety-policy", title: "Test safety policy", topic: "other", purpose: "Test value: nobody is hurt at work", scope: "Test value: everyone who works on site", owner: "test-founder",
          rules: [{ id: "stop-work", text: "Anyone may stop work that looks unsafe" }], effective_from: "2026-01-01", review_date: "2027-01-01", status: "approved",
        },
        poor: { when: "the policy is no longer in force", like: { status: "retired" }, then: {
          go_on: "Its rules are not counted, and a new policy is asked for.",
          leaves: [
            { write: 2, is: { about: "Test value: a one page policy on people and the environment for staff and subcontractors, which holds the promises signed today. Rule 1: no packaging that cannot be recycled, and what is used is reported each year under test rule 2. Rule 2: a fair wage for everyone. To be read again in a year.", basis: ["obligation/test-duty"] } },
          ],
        } },
        changed: { mark: "The decision is marked when a changed rule now says something else than a promise does." },
        taken_back: { mark: "The promises that leaned on that rule are marked, because nothing written holds staff to them now." },
      },
    ],
    tries: [
      {
        when: "the duty and the policy are other ones",
        reads: { obligation: { id: "test-other-duty" }, policy: { id: "test-other-policy" } },
        leaves: [
          { write: 2, is: { basis: ["obligation/test-other-duty", "policy/test-other-policy"] } },
          { write: 3, is: { basis: ["obligation/test-other-duty"] } },
        ],
      },
    ],
    left: [{ contents: [5], why: "Each rule of a policy can say who carries it out. This activity asks for the policy and does not write it, and a process written here names who does each step." }],
  },
  "13.10.1.5": {
    leaves: "Each goal on people and the environment has a reading of where the business stands today, and when the goal is not reached yet, a proposed project with its cost, what it should bring and its first steps, each with a person and a day, and an entry for each supplier it touches.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each goal, taken before the work starts",
        fields: {
          id: { set: "the measure and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day the person answers" }, unit: { copied: "metric.unit" },
          value: { asked: "Where do you stand on this today, as a figure?" }, source: { asked: "What does that figure come from? Say so if it is a guess." },
        },
        example: { id: "packaging-recycled-2026-01-02", metric: "packaging-recycled", as_of: "2026-01-02", unit: "percent", value: 30, source: "Test value: weighed over one week in December" },
        closes: [2],
      },
      {
        record: Metric, act: "modify", one: "the measure 13.10.1.4 defined for the goal, now naming the reading written above as its starting point. It closes no content here: it holds the starting figure that 13.10.1.2 could not give, because the measure did not exist yet",
        only_when: "the measure names no starting point yet", due: { in_order: true, by: "rule" },
        fields: { baseline: { set: "the id of the reading written above, and as the reason: It is the last figure from before the work starts" } },
        example: { baseline: { reading: "packaging-recycled-2026-01-02", why: "It is the last figure from before the work starts" } },
        closes: [],
      },
      {
        record: Project, act: "create", one: "one project for each goal that needs one",
        only_when: "the figure the person gave above is below the target of the goal's measure, or above it when the measure is meant to go down", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["goal.id"], by: "reach, and the id of the goal" }, name: { written: ["goal.statement"], saying: "the goal in a few words" },
          purpose: { written: ["goal.statement", "decision-record.answer"], saying: "what the business gets from reaching the goal, and which promise it keeps" },
          serves: { computed: ["goal.id", "goal.sources"], by: "the id of the goal, and the id of each policy or duty the goal names as its source" },
          sponsor: { copied: "goal.owner" }, ends: { copied: "goal.due" },
          budget: { asked: "How much money may this take? This is what the business has now, and what is left over each month." },
          benefits: { computed: ["goal.measures", "goal.due", "metric.id"], by: "one line for each measure of the goal, with its statement, its target, the day the goal is due and the metric that shows it" },
          status: { set: "proposed" },
        },
        example: {
          id: "reach-test-packaging-goal", name: "Packaging that can be recycled", purpose: "Test value: half of our packaging can be recycled, which is a step to keep the promise to use none that cannot be",
          serves: ["test-packaging-goal", "test-people-and-environment-policy"], sponsor: "test-founder", ends: "2026-12-31", budget: { value: 1500, currency: "USD" },
          benefits: [{ what: "Share of packaging that can be recycled", metric: "packaging-recycled", target: 50, due: "2026-12-31" }], status: "proposed",
        },
        closes: [1, 6, 7],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each supplier the project touches",
        only_when: "a project is written above, and a supplier the business still orders from is on record", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["goal.id", "supplier.id"], by: "the id of the project written above, and the id of the supplier" }, name: { copied: "supplier.name" },
          project: { computed: ["goal.id"], by: "the id of the project written above" },
          role: { written: ["supplier.supplies"], saying: "what they are to this work" },
          interest: { asked: "What do they stand to gain or lose by it, as they would say it?" },
          needs: { asked: "What must they know or be able to do before it starts?" },
          engagement: { asked: "Do you tell them, ask them, or work on it with them?" }, frequency: { asked: "How often will they hear from you?" },
          owner: { asked: "Who talks to them?" }, status: { set: "proposed" },
        },
        example: {
          id: "reach-test-packaging-goal-test-box-maker", name: "Test box maker", project: "reach-test-packaging-goal", role: "Supplies the packaging", interest: "Test value: they may lose the order or sell us a better box",
          needs: "Test value: the weight and the material we want", engagement: "involve", frequency: "once a month", owner: "test-founder", status: "proposed",
        },
        closes: [8],
      },
      {
        record: ProjectStep, act: "create", one: "one step for each thing to do before the goal is reached, in order",
        only_when: "a project is written above", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["goal.id"], by: "the id of the project written above, the word step, and its place in the order" },
          project: { computed: ["goal.id"], by: "the id of the project written above" },
          what: { written: ["goal.statement"], saying: "what is done, as something a person can start" },
          by: { asked: "Who does this?" }, due: { asked: "By which day?" }, status: { set: "proposed" },
        },
        example: { id: "reach-test-packaging-goal-step-1", project: "reach-test-packaging-goal", what: "Test value: ask for a sample of a box that can be recycled", by: "test-operations", due: "2026-02-15", status: "proposed" },
        closes: [4, 5],
      },
    ],
    reads: [
      {
        record: Goal, for: "the goal to reach, its figure, its day and who answers for it", needed: true,
        missing: { wait: "It opens once a goal asked for by 13.10.1.2 stands. A plan with no goal is only a list of things to do." },
        good: {
          id: "test-packaging-goal", statement: "Test value: half of our packaging can be recycled", kind: "function", status: "active", due: "2026-12-31", owner: "test-founder",
          measures: [{ id: "share", statement: "Share of packaging that can be recycled", target: 50, unit: "percent" }], sources: ["policy/test-people-and-environment-policy"],
        },
        poor: { when: "no person has taken the goal on yet", like: { status: "proposed" }, then: { wait: "It opens when a person makes the goal active, so no work is planned for a goal nobody chose." } },
        changed: { mark: "The project is marked when the figure or the day moved. A person says whether the plan can still reach it." },
        taken_back: { mark: "The project is marked before more is spent on it, because its reason is gone." },
      },
      {
        record: Metric, for: "how the goal is measured, which 13.10.1.4 defines", needed: true,
        missing: { wait: "It opens once 13.10.1.4 has defined the measure. Without it nobody can say where the business stands." },
        good: { id: "packaging-recycled", name: "Packaging that can be recycled", information_need: "Test value: how much of our packaging can be recycled?", kind: "derived", attribute: "share by weight", unit: "percent", goal: "test-packaging-goal", status: "active" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: { ask: "Which measure takes its place for this goal?" } },
        changed: { propose_again: "Where the business stands is read again by the new definition. The old reading is kept and not compared with it." },
        taken_back: { mark: "The first reading and the project's targets are marked, since nothing measures them now." },
      },
      {
        record: DecisionRecord, for: "the promise that the goal keeps", needed: false,
        missing: {
          go_on: "The purpose rests on the goal alone, and the result says that no promise was read.",
          leaves: [
            { write: 2, is: { purpose: "Test value: half of our packaging can be recycled" } },
          ],
        },
        good: testPromises,
        poor: { when: "nobody has settled it yet", like: { status: "open" }, then: {
          go_on: "The purpose does not call it a promise.",
          leaves: [
            { write: 2, is: { purpose: "Test value: half of our packaging can be recycled" } },
          ],
        } },
        changed: { mark: "The purpose is marked when the promise it names was reworded. The work may go on." },
        taken_back: { mark: "The project is marked, so a person says whether the goal is still worth its cost." },
      },
      {
        record: MoneySummary, for: "what the business can pay, shown beside the question on cost", needed: false,
        missing: { go_on: "The cost is asked for without it, and the result says that nobody checked whether the business can pay.", leaves: [] },
        good: { source: "records", as_of: "2025-12-31T00:00:00Z", cash: { amount: 2000000, currency: "USD" }, runway_months: 9 },
        poor: { when: "the money runs out within three months", like: { runway_months: 2 }, then: { go_on: "The project is still written, and the question on cost says how few months of money are left.", leaves: [] } },
        changed: { go_on: "The money allowed was a person's choice. When it runs short, finance raises it, not this plan." },
        taken_back: { go_on: "The person chose the amount, and it does not rest on that summary alone." },
      },
      {
        record: Supplier, for: "whose goods or work the project would change", needed: false,
        missing: {
          go_on: "No entry is written, and the result says that no supplier was read.",
          leaves: [
            { write: 3, not_written: true },
          ],
        },
        good: { id: "test-box-maker", name: "Test box maker", supplies: ["packaging"], status: "approved" },
        poor: { when: "the business has stopped ordering from them", like: { status: "suspended" }, then: {
          go_on: "No entry is written for them while orders are stopped.",
          leaves: [
            { write: 3, not_written: true },
          ],
        } },
        changed: { mark: "Their entry is marked when they no longer supply what the project changes." },
        taken_back: { mark: "Their entry is marked, and the project is too when it depends on them." },
      },
    ],
    tries: [
      {
        when: "another goal, with its own measure and supplier",
        reads: {
          goal: { id: "test-water-goal", statement: "Test value: we collect 400 litres of rain water a month", due: "2027-06-30", owner: "test-operations", measures: [{ id: "litres", statement: "Rain water collected each month", target: 400, unit: "litres" }], sources: ["obligation/test-duty"] },
          metric: { id: "rain-water-collected", unit: "litres", goal: "test-water-goal" }, supplier: { id: "test-tank-maker", name: "Test tank maker", supplies: ["water tanks"] },
        },
        leaves: [
          { write: 0, is: { id: "rain-water-collected-2026-01-02", metric: "rain-water-collected", unit: "litres", source: "Test value: read from one barrel in December" } },
          { write: 1, is: { baseline: { reading: "rain-water-collected-2026-01-02", why: "It is the last figure from before the work starts" } } },
          {
            write: 2,
            is: {
              id: "reach-test-water-goal", name: "Rain water collected", purpose: "Test value: 400 litres of rain water a month, which is not among our promises", serves: ["test-water-goal", "test-duty"], sponsor: "test-operations", ends: "2027-06-30",
              benefits: [{ what: "Rain water collected each month", metric: "rain-water-collected", target: 400, due: "2027-06-30" }],
            },
          },
          {
            write: 3,
            is: {
              id: "reach-test-water-goal-test-tank-maker", name: "Test tank maker", project: "reach-test-water-goal", role: "Supplies the water tanks",
              interest: "Test value: they may sell us a larger tank", needs: "Test value: how much water we want to keep",
            },
          },
          { write: 4, is: { id: "reach-test-water-goal-step-1", project: "reach-test-water-goal", what: "Test value: measure how much rain falls on the roof in a month" } },
        ],
      },
      {
        when: "the measure has a starting point already",
        reads: { metric: { baseline: { reading: "packaging-recycled-2025-06-30" } } },
        leaves: [
          { write: 1, not_written: true },
        ],
      },
      {
        when: "the goal asks for no more than there is today",
        reads: { goal: { statement: "Test value: a fifth of our packaging can be recycled", measures: [{ id: "share", statement: "Share of packaging that can be recycled", target: 20, unit: "percent" }] } },
        leaves: [
          { write: 2, not_written: true },
          { write: 3, not_written: true },
          { write: 4, not_written: true },
        ],
      },
      {
        when: "the figure is meant to go down, and is still too high",
        reads: { metric: { target: { value: 20, direction: "down" } }, goal: { statement: "Test value: no more than a fifth of our packaging is thrown away", measures: [{ id: "share", statement: "Share of packaging thrown away", target: 20, unit: "percent" }] } },
        leaves: [
          { write: 2, is: { name: "Less packaging thrown away", purpose: "Test value: no more than a fifth of our packaging is thrown away, which is a step to keep our promise on packaging", benefits: [{ what: "Share of packaging thrown away", metric: "packaging-recycled", target: 20, due: "2026-12-31" }] } },
        ],
      },
    ],
    left: [
      { contents: [3], why: "The goal already holds its target and its day, asked for by 13.10.1.2. The project points at the goal, and asking for it twice would make two." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
