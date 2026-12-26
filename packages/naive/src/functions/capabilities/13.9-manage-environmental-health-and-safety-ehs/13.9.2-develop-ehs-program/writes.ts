// What the silent activities of 13.9.2 "Develop EHS program" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

// Test values that more than one activity reads.
const clearExits = {
  id: "test-clear-exits", title: "Test value: keep the ways out clear", kind: "other", authority: "Test fire office", basis: "Test fire act, section 3", recurrence: "annual",
  due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
} as const;
const cleaner = {
  id: "test-cleaner", name: "Test cleaning fluid", status: "active", hazard_classes: ["Flammable liquid category 2"], protection: "Gloves and an open window", quantity: { amount: 5, unit: "l" },
  location: "test workshop", controls_held: ["labelling", "storage"],
} as const;
const pouring = {
  id: "test-pouring", name: "Test pouring", purpose: "Test value: make candles", trigger: "An order comes in", owner: "test-operations", status: "active",
  steps: [{ id: "melt", do: "Melt the wax on the heater", by: "test-operations", caution: "Hot wax burns" }],
} as const;
const burns = {
  id: "test-burns", title: "Test value: someone is burned by hot wax", cause: "Wax is carried by hand across the room", consequence: "A person is hurt and work stops for a day", category: "operational", owner: "test-operations",
  likelihood: { low: 0.05, high: 0.2 }, impact: { low: 100, high: 2000, currency: "USD", estimate: { basis: "Test value", by: "test-founder" } }, treatment: "reduce", status: "open", review_date: "2026-06-30",
} as const;

export const writes: Specifications = {
  "13.9.2.1": {
    leaves: "Every health, safety and environmental duty the register lacks is asked for by name, with who sets it, who must meet it and what will prove it was met.",
    writes: [
      asks({
        from: "13.9.2.1", wants: Obligation, closes: [1, 5, 6],
        drawn: ["team-plan.roles", "lease.kind", "lease.counterparty", "lease.insurance_required", "hazardous-substance.name", "hazardous-substance.hazard_classes", "obligation.title"],
        basis: ["team-plan/test-plan", "lease/test-workshop", "hazardous-substance/test-cleaner"],
        saying: "one duty the business has because of the people who work in it, the place it uses or the substances it holds: who sets it, the law or contract it comes from, who must meet it, and the paper that proves it was met. When the register lacks nothing, the request says so and asks for that to be confirmed",
        about: "Test value: the lease with the test landlord asks for a yearly check of the fire extinguisher. Operations sees to it. The dated tag from the inspector proves it.",
      }),
    ],
    reads: [
      {
        record: TeamPlan, for: "whether anyone works here besides the founder, since most safety duties begin with the first worker", needed: true,
        missing: { ask: "Who works in the business, is anyone paid, and where do they work?" },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: {
          when: "every role is still only planned", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "planned" }] },
          then: { ask: "Does anybody work here today, helpers without pay included?" },
        },
        changed: { propose_again: "The first employee, or the first person in a new country, brings duties of its own, so those are looked for before that person starts." },
        taken_back: { mark: "Duties asked for because of staff are marked, and a person says whether anybody works here." },
      },
      {
        record: Lease, for: "what the landlord asks for, and that there are premises with safety duties at all", needed: false,
        missing: { go_on: "Only duties to people and on substances are looked for, and the result says no premises were on file.", leaves: [] },
        good: {
          id: "test-workshop", kind: "premises", counterparty: "Test landlord", start: "2026-01-01", end: "2027-12-31", rent: { amount: 900, currency: "USD", cadence: "monthly" },
          auto_renews: false, notice_days: 60, personal_guarantee: false, insurance_required: "Fire cover", status: "active",
        },
        poor: { when: "it has ended", like: { status: "ended" }, then: { go_on: "Its duties are over, apart from any on how the place was to be left.", leaves: [] } },
        changed: { propose_again: "New terms are read for duties the old ones did not have. The rest are left alone." },
        taken_back: { mark: "Duties that came from its terms are marked. Those a law sets for the place stay until somebody confirms that it is not used." },
      },
      {
        record: HazardousSubstance, for: "substances that bring rules on keeping, sending and throwing away", needed: false,
        missing: { go_on: "No duty is looked for on substances, and the result says the register of them was empty.", leaves: [] },
        good: cleaner,
        poor: { when: "how dangerous it is was never written down", like: { hazard_classes: [] }, then: { go_on: "The duty asked for is a first one: get the maker's safety sheet and read how dangerous it is.", leaves: [] } },
        changed: { propose_again: "More of it, or a new class of danger, can pass a line the law draws, so its duties are looked for again." },
        taken_back: { mark: "Duties on it are marked until the last of it has been thrown away as the law asks." },
      },
      {
        record: Obligation, for: "the duties already on the register, so that none is asked for twice", needed: false,
        missing: { go_on: "Every duty found is asked for, since none is on file.", leaves: [] },
        good: clearExits,
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: { go_on: "It is asked for again only when the people, the place or the substances have changed since.", leaves: [] } },
        changed: { go_on: "The register's own keeper has looked after it. There is nothing more to ask." },
        taken_back: { propose_again: "If the reason for the duty is still there, it is asked for again, with that reason." },
      },
    ],
    tries: [],
    left: [
      { contents: [2, 4, 7], why: "A duty has no field yet for what it applies to here, for holding at all times, or for the day the entry is next checked against the law." },
      { contents: [3], why: "The subject, such as noise or waste, waits for a type called sustainability-topic, which does not exist yet." },
    ],
  },
  "13.9.2.2": {
    leaves: "Each way the work could hurt someone or harm the world around it, now or later, is asked to be put on the register with what holds it back, and a chance to work more safely or cleanly that is worth keeping is a proposed project.",
    writes: [
      {
        record: Project, act: "create", one: "one proposed project for each chance worth keeping",
        only_when: "somebody thinks a chance to work more safely or cleanly is worth keeping",
        fields: {
          id: { set: "the chance in a few words" },
          name: { written: ["process.steps", "hazardous-substance.name", "risk.title"], saying: "the change, in a few words" },
          purpose: { written: ["process.steps", "hazardous-substance.protection", "risk.consequence"], saying: "who would be safer or what would be cleaner, and how" },
          sponsor: { asked: "Who would answer for this if we did it?" },
          benefits: { asked: "What would it be worth: fewer injuries, less waste, less money spent? How much, and to whom?" },
          status: { set: "proposed" },
        },
        example: {
          id: "test-water-based-cleaner", name: "Test value: change to a water-based cleaner", purpose: "Nobody has to handle something that burns, and the rags can go in the normal waste", sponsor: "test-founder",
          benefits: [{ what: "Liters of burning fluid held, down from five", target: 0, for: "business" }], status: "proposed",
        },
        closes: [6],
      },
      asks({
        from: "13.9.2.2", wants: Risk, closes: [1],
        drawn: ["process.steps", "hazardous-substance.name", "hazardous-substance.hazard_classes", "postmortem.contributing_causes", "risk.title"], basis: ["process/test-pouring", "hazardous-substance/test-cleaner"],
        saying: "one thing that could hurt a person or harm the world around the business, what would make it happen, and whether it is there today or comes with something planned. When no new one was found, the request asks for those on file to be confirmed",
        about: "Test value: the cleaning fluid could catch fire beside the heater, because both are in one room. That is so today, and gets worse if we double what we make.",
      }),
      asks({
        from: "13.9.2.2", wants: Control, only_when: "something people already do holds a danger back and is not on record", closes: [3], drawn: ["process.steps", "hazardous-substance.controls_held", "risk.title"], basis: ["process/test-pouring", "hazardous-substance/test-cleaner"],
        saying: "what people already do or have that holds each danger back, and who sees to it",
        about: "Test value: the fluid is kept in a metal cupboard away from the heater. Operations locks it each evening.",
      }),
      asks({
        from: "13.9.2.2", wants: CorrectiveAction, only_when: "what is done today is not enough", closes: [5], drawn: ["process.owner", "hazardous-substance.protection", "hazardous-substance.controls_held", "risk.treatment_plan", "risk.review_date"], basis: ["risk/test-burns"],
        saying: "where what is done today is not enough: the next step, who takes it, by when, and what shows it was taken",
        about: "Test value: the maker asks for gloves and there are none. Operations buys two pairs by January 15 and keeps the receipt.",
      }),
    ],
    reads: [
      {
        record: Process, for: "the work people really do, step by step, because that is where harm happens", needed: true,
        missing: { ask: "Walk through a normal day: what is lifted, heated, driven, cut or sat at for hours, and by whom?" },
        good: pouring,
        poor: { when: "it lists no steps", like: { steps: [] }, then: { ask: "What are the steps of this work, and at which one has somebody nearly been hurt?" } },
        changed: { propose_again: "A step added or done with other tools is judged again on its own. Steps that stayed as they were are not." },
        taken_back: { mark: "Dangers that came only from that work are marked, so that a person can say whether anybody still does it." },
      },
      {
        record: Risk, for: "dangers already on the register, and what was planned about them", needed: false,
        missing: { go_on: "All dangers found are new, and the result says there was no earlier judgment to start from.", leaves: [] },
        good: burns,
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "It is looked at once more only if the work that caused it has come back.", leaves: [] } },
        changed: { go_on: "The register's owner has judged it afresh. This picks up the new judgment at its next round." },
        taken_back: { propose_again: "If the work that caused the danger is still done, the danger is asked for again." },
      },
      {
        record: HazardousSubstance, for: "substances that burn, poison or spill, and the safeguards missing around them", needed: false,
        missing: { go_on: "Dangers are judged from the work alone, and the result says no substance was on file.", leaves: [] },
        good: cleaner,
        poor: { when: "it has left the business", like: { status: "retired" }, then: { go_on: "It counts as no danger now, and as a sign that the same change can be made elsewhere.", leaves: [] } },
        changed: { propose_again: "The danger it brings is judged again for the new amount and the new place." },
        taken_back: { mark: "Dangers and projects that rested on it are marked, since there may be nothing left to make safer." },
      },
      {
        record: Postmortem, for: "what has already gone wrong or nearly did, the best sign of what will happen again", needed: false,
        missing: { go_on: "How likely each danger is rests on judgment alone, and the result says so.", leaves: [] },
        good: {
          id: "test-wax-spill", title: "Test value: wax spilled on the floor", date: "2026-01-02", trigger: "requested", summary: "A pan tipped over", contributing_causes: ["The pan is carried across the room"],
          actions: [{ action: "Move the heater next to the molds", kind: "preventive", owner: "test-operations", status: "open" }], status: "reviewed",
        },
        poor: { when: "nobody has reviewed it yet", like: { status: "draft" }, then: { go_on: "What happened is counted. Why it happened is not, until a person has looked.", leaves: [] } },
        changed: { propose_again: "A new cause found for what happened can point to a danger that was missed, so dangers with that cause are judged again." },
        taken_back: { mark: "Dangers judged likely because of it are marked, for a person to say how likely they are without it." },
      },
    ],
    tries: [],
    left: [{ contents: [2, 4, 7], why: "A risk has no field yet for who might be hurt and how, for what the likelihood rests on, or for who judged it and when." }],
  },
  "13.9.2.3": {
    leaves: "The person in charge has signed what the business promises about safe work and the environment, the policy that states it is asked for, and what to do when someone is hurt is written down as steps if it was not yet.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one signed decision on what the business promises",
        fields: {
          id: { set: "our-promise-on-safe-work" },
          question: { set: "What do we promise about safe work and the environment, and what is the least everyone must do?" },
          options: { written: ["obligation.title", "obligation.basis", "risk.title", "risk.treatment"], saying: "ways of putting the promise, from meeting the law and no more to going further where people or nature could be hurt, each with what it would ask of the team" },
          answer: { asked: "Which of these will you put your name to?" },
          reasons: { asked: "Why this much, and not more or less?" },
          decided_by: { asked: "Who signs it for the business?" },
          decided_at: { set: "the day the person signed" },
          provenance: { asked: "Do you agree to these words as they stand, and may we put your name and today's date under them?" },
          status: { set: "decided" },
        },
        example: {
          id: "our-promise-on-safe-work", question: "What do we promise about safe work and the environment, and what is the least everyone must do?",
          options: ["Meet the law", "Meet the law, and stop any work that somebody thinks is unsafe"],
          answer: "Meet the law, and stop any work that somebody thinks is unsafe",
          reasons: [{ claim: "Test value: with three people, one injury stops the whole business", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02",
          provenance: { drafted_by: { kind: "agent", id: "test-agent" }, approved_by: "test-founder", approved_at: "2026-01-02T09:00:00Z", phase: "validation" }, status: "decided",
        },
        closes: [6],
      },
      {
        record: Process, act: "create", one: "one written procedure for each rule people must be able to follow without thinking, starting with what to do when someone is hurt",
        only_when: "people must be able to follow a rule without thinking, and its steps are not written down yet",
        fields: {
          id: { set: "what the procedure is for, in a few words" },
          name: { written: ["risk.title", "obligation.title"], saying: "what the procedure is for" },
          purpose: { written: ["risk.consequence", "obligation.title"], saying: "whom or what it protects" },
          trigger: { written: ["risk.title", "risk.cause"], saying: "what has happened when someone should start on it" },
          owner: { asked: "Who makes sure everyone knows these steps?" },
          steps: { written: ["risk.cause", "risk.treatment_plan", "obligation.basis"], saying: "what to do in order and who does it, short enough to put on a wall" },
          status: { set: "draft" },
        },
        example: {
          id: "test-when-someone-is-hurt", name: "Test value: when someone is hurt", purpose: "The person gets help fast and nobody else is hurt", trigger: "Someone is hurt at work", owner: "test-operations",
          steps: [
            { id: "make-safe", do: "Turn off the heater and keep others away", by: "whoever is nearest" }, { id: "get-help", do: "Call for medical help", by: "whoever is nearest" },
            { id: "tell", do: "Tell the founder the same day", by: "test-operations" },
          ],
          status: "draft",
        },
        closes: [5],
      },
      asks({
        from: "13.9.2.3", wants: Policy, closes: [1, 2, 4, 7], drawn: ["obligation.title", "obligation.basis", "risk.title", "risk.treatment_plan"],
        basis: ["obligation/test-clear-exits", "risk/test-burns"],
        saying: "the promise as signed, who and what it binds, the least that is done on judging dangers, teaching people, asking them and getting out, each with the law behind it, and the day it is read again",
        about: "Test value: nobody has to do unsafe work. It binds all three people and any helper, in the workshop and at home. Dangers are looked at once a year, new people are shown the way out on their first day, and everyone is asked before a change. It is read again in a year.",
      }),
    ],
    reads: [
      {
        record: Obligation, for: "the least the law and contracts demand, which the promise may not fall below", needed: true,
        missing: { wait: "A promise made before the duties are known could fall short of the law. It opens once 13.9.2.1 has found the first duty and it is on the register." },
        good: clearExits,
        poor: { when: "none of them applies to the business", like: { status: "not-applicable" }, then: { ask: "No safety law seems to apply to you. Do you still want to write down what you promise, and to whom?" } },
        changed: { propose_again: "If the law now asks for more than the promise does, new words are proposed. The signed ones stay in force until the person in charge signs again." },
        taken_back: { go_on: "The promise still stands. It was made to people and not to the law, and only the person who signed it takes it back." },
      },
      {
        record: Risk, for: "what could really go wrong here, so that the rules and steps fit this business and not any other", needed: false,
        missing: { go_on: "The promise covers what the law asks and one procedure, for when someone is hurt. The result says that no danger of this business's own was read.", leaves: [] },
        good: { ...burns, treatment_plan: "Pour next to the heater" },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "No rule or procedure is written for a danger that has gone.", leaves: [] } },
        changed: { mark: "The procedure for that danger is marked, because its steps may no longer be the right ones." },
        taken_back: { mark: "The procedure written for it is marked. It stays on the wall until a person takes it down." },
      },
    ],
    tries: [],
    left: [{ contents: [3], why: "A policy has no field yet for what each role must do under it." }],
  },
  "13.9.2.4": {
    leaves: "Every time someone was hurt or nearly hurt, or something spilled, there is an account of why it happened, starting from what the people there say, because no type can hold the event itself yet, and when something has to change, the steps against a repeat are asked for.",
    writes: [
      {
        record: Postmortem, act: "create", one: "one for each injury, near miss or spill, however small",
        fields: {
          id: { set: "what happened, in a few words, and the day" },
          title: { asked: "What happened, in one line, with no names?" },
          date: { asked: "On which day did it happen?" },
          trigger: { set: "requested" },
          summary: { asked: "Tell it from just before to just after: what was being done, where, and what went wrong?" },
          contributing_causes: { asked: "What about the place, the tools or the way of working let it happen? Name things, and not people." },
          actions: { asked: "What would have stopped it, who will do that, and by when?" },
          status: { set: "draft" },
        },
        example: {
          id: "test-wax-spill-2026-01-02", title: "Test value: hot wax spilled, nobody hurt", date: "2026-01-02", trigger: "requested", summary: "A full pan was carried from the heater to the molds and tipped on the way",
          contributing_causes: ["The heater stands on the far side of the room from the molds"],
          actions: [{ action: "Move the heater next to the molds", kind: "preventive", owner: "test-operations", due: "2026-01-09", status: "open" }], status: "draft",
        },
        closes: [4],
      },
      asks({
        from: "13.9.2.4", wants: CorrectiveAction, only_when: "something has to change so that it does not happen again", closes: [3, 5],
        drawn: ["process.name", "process.steps", "hazardous-substance.name", "hazardous-substance.protection", "hazardous-substance.controls_held", "obligation.title"], basis: ["process/test-pouring"],
        saying: "what happened before, during and after, with whose word each part rests on and gaps left as gaps, then each step against a repeat, with its owner, its day, what proves it was done and who checks later that it worked",
        about: "Test value: at ten the pan was filled, says the one who poured. At five past it tipped. Nobody saw the moment itself. Operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9.",
      }),
    ],
    reads: [
      {
        record: Process, for: "how the work was meant to be done, to set beside what was done that day", needed: false,
        missing: { go_on: "The account rests on what people say. That the work had no written steps goes down as something that may have let it happen.", leaves: [] },
        good: pouring,
        poor: { when: "it warns of no danger at any step", like: { steps: [{ id: "melt", do: "Melt the wax on the heater", by: "test-operations" }] }, then: { go_on: "The missing warning is offered to the people there as one possible cause.", leaves: [] } },
        changed: { go_on: "The account is set beside the steps as they stood on the day. New steps are usually the repair and not the cause." },
        taken_back: { go_on: "It still happened. The account says which steps were in use that day." },
      },
      {
        record: HazardousSubstance, for: "what a spill or a burn involved, and which safeguard was missing", needed: false,
        missing: { go_on: "The people there are asked what it was, and the account says it was not on the register.", leaves: [] },
        good: cleaner,
        poor: { when: "the safeguards the maker asks for are not on the shelf", like: { controls_held: [] }, then: { go_on: "That goes down as a cause, and getting them is the first step asked for.", leaves: [] } },
        changed: { go_on: "The account keeps what was on the shelf that day." },
        taken_back: { mark: "Steps to guard it better are marked, since taking it away may have been the better step." },
      },
      {
        record: Obligation, for: "whether the law wants to be told, and how fast", needed: false,
        missing: { go_on: "The result says that no reporting duty was on file, and tells the founder to ask the safety authority the same day if anyone was hurt.", leaves: [] },
        good: { ...clearExits, id: "test-report-injuries", title: "Test value: report a serious injury within a day", kind: "notice", authority: "Test safety office", basis: "Test safety act, section 5" },
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: { go_on: "A person looks at that judgment again whenever someone was hurt, because an injury can make it apply.", leaves: [] } },
        changed: { mark: "Events not yet reported are marked at once, because the time allowed may now be shorter." },
        taken_back: { go_on: "The account of why it happened does not rest on having to report it." },
      },
    ],
    tries: [],
    left: [
      { contents: [1, 2, 6], why: "The event, who was hurt and the report to an authority wait for a type called ehs-event, which does not exist yet." },
      { contents: [7], why: "The calendar of safety duties waits for a type called ehs-activity, which does not exist yet." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
