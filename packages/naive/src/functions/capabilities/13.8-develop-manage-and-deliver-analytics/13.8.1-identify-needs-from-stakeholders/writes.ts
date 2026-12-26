// What the silent activities of 13.8.1 "Identify needs from stakeholders" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Bet } from "../../../../records/types/bet.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { Specifications, Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.8.1": {
    leaves: "The question stands in the words of whoever asked it, with the choice it is for, the people who will use the answer, and one proposed project a person can accept or turn down.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one open decision",
        only_when: "a person says that the choice is not already waiting as an open decision", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "the choice in a few words" },
          question: { asked: "What will you decide or do once you have the answer? Put it as a question." },
          status: { set: "open" },
        },
        example: { id: "offer-a-second-month-price", question: "Test value: do we offer a lower price for the second month?", status: "open" },
        closes: [2],
      },
      {
        record: Project, act: "create", one: "one proposed project for each question worth answering. It holds the question itself, in the words of whoever asked",
        fields: {
          id: { set: "the question in a few words" },
          status: { set: "proposed" },
          name: { asked: "What shall we call this piece of work?" },
          purpose: { written: ["goal.statement", "strategic-initiative.why"], saying: "what the business gets from knowing the answer, tied to the aim it belongs to" },
          problem: { asked: "What do you want to know? Say it in your own words." },
          sponsor: { asked: "Who wants this answered enough to back the work?" },
          deliverables: { asked: "What should the answer look like: one figure, a table, a page?" },
          serves: { copied: "goal.id" },
          informs: { set: "the id of the open decision, whether written beside it or already waiting" },
        },
        example: {
          id: "why-do-clients-leave", status: "proposed", name: "Test value: why clients leave", purpose: "Test value: to have nine in ten clients book again, and to make the second month worth paying for", problem: "Test value: why do some clients not book again after the first month?",
          sponsor: "test-founder", deliverables: ["Test value: one page with a table"], serves: ["test-keep-clients"], informs: ["offer-a-second-month-price"],
        },
        closes: [3, 6],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each person who asks or will use the answer, apart from the sponsor. One person who does both has one entry",
        only_when: "a person names somebody other than the sponsor who asks or will use the answer", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "the person and the project" },
          name: { asked: "Who is asking, and who else will use the answer?" },
          role: { asked: "Do they ask, use the answer, or both?" },
          interest: { asked: "What do they stand to gain or lose by the answer?" },
          needs: { asked: "What must the answer tell them before they can act?" },
          project: { set: "the id of the proposed project written beside it" },
        },
        example: {
          id: "test-operations-why-do-clients-leave", name: "Test operations lead", role: "Test value: uses the answer", interest: "Test value: fewer empty hours in the week",
          needs: "Test value: the one reason most clients give", project: "why-do-clients-leave",
        },
        closes: [4],
      },
    ],
    reads: [
      {
        record: Goal, for: "the aim the question belongs to", needed: false,
        missing: { go_on: "The project is proposed serving no aim, and the result says so. A person can weigh that when they accept it or turn it down.", leaves: [{ write: 1, is: { purpose: "Test value: to make the second month worth paying for" }, without: ["serves"] }] },
        good: { id: "test-keep-clients", statement: "Test value: nine in ten clients book again", kind: "venture", status: "active" },
        poor: { when: "the aim was dropped", like: { status: "dropped" }, then: { go_on: "A dropped aim is not named. The project is proposed as if there were none.", leaves: [{ write: 1, is: { purpose: "Test value: to make the second month worth paying for" }, without: ["serves"] }] } },
        changed: { mark: "The proposed project is marked, so its sponsor can say whether the question still matters under the new aim." },
        taken_back: { mark: "The proposed project is marked as serving an aim that no longer stands. The question itself is kept." },
      },
      {
        record: StrategicInitiative, for: "work already under way that the answer would help, and what it changes", needed: false,
        missing: { go_on: "The purpose is written from the aim alone, and the result says no initiative was read.", leaves: [{ write: 1, is: { purpose: "Test value: to have nine in ten clients book again" } }] },
        good: { id: "test-second-month", name: "Test second month", why: "Test value: makes the second month worth paying for", serves: ["test-keep-clients"], status: "active" },
        poor: { when: "the initiative was dropped", like: { status: "dropped" }, then: { go_on: "It is not used to give the question weight.", leaves: [{ write: 1, is: { purpose: "Test value: to have nine in ten clients book again" } }] } },
        changed: { go_on: "The question came from a person and not from the initiative, so what they asked still stands." },
        taken_back: { mark: "The project's purpose is marked when it was written from this initiative." },
      },
      {
        record: Bet, for: "whether the business already holds a claim that answers the question", needed: false,
        missing: { go_on: "The question is taken as new, and the result says no claim was found to compare it with.", leaves: [] },
        good: { id: "test-price-drives-leaving", kind: "empirical", statement: "Test value: most clients who leave do so because of the price", status: "proposed" },
        poor: { when: "the claim was withdrawn", like: { status: "withdrawn" }, then: { go_on: "A withdrawn claim answers nothing, so the question is still open.", leaves: [] } },
        changed: { go_on: "The claim only helped to see whether the question was new. The next stage reads it afresh." },
        taken_back: { go_on: "The question stands on its own, and no longer has a claim that might answer it." },
      },
    ],
    tries: [
      {
        when: "the aim is another one", reads: { goal: { id: "test-full-weeks", statement: "Test value: every week is fully booked" }, "strategic-initiative": { serves: ["test-full-weeks"] } },
        leaves: [{ write: 1, is: { purpose: "Test value: to have every week fully booked, and to make the second month worth paying for", serves: ["test-full-weeks"] } }],
      },
    ],
    left: [
      { contents: [1], why: "The register looks for the question in a request. This function writes projects itself, so a request for one would only be a second copy. The proposed project holds the question word for word as its problem." },
      { contents: [5], why: "It waits for project-plan, which would hold the people, the period and the breakdown the answer must cover." },
      { contents: [7], why: "No request is written, and one would have no field for the day the answer is needed. 13.8.2 asks for that day and sets it as the end of the project." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
