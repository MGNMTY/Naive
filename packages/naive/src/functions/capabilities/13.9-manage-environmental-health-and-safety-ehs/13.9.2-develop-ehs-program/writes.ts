// What the silent activities of 13.9.2 "Develop EHS program" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { EhsEvent } from "../../../../records/types/ehs-event.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { asks, type Specifications, type Unspecified, type Write } from "../../specified.ts";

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

/** A request raised once for each day something went wrong, because the repair of one event is not the repair of the next. */
const eachDay = (r: Parameters<typeof asks>[0]): Write => {
  const w = asks(r), id = String(w.example["id"]);
  return { ...w, fields: { ...w.fields, id: { set: `${id}, then the day it is written down, and a number when it is not the first that day` } }, example: { ...w.example, id: `${id}-2026-01-02` } };
};
/** Where the fields of an entry for one subject come from. */
const subject = (id: string, name: string, pillar: "environmental" | "social", effect: readonly string[], saying: string) => ({
  id: { set: id }, name: { set: name }, pillar: { set: pillar }, value_chain: { set: ["own-operations"] },
  effect: { written: effect, saying },
  obligations: { written: ["obligation.title", "obligation.basis", "hazardous-substance.name"], saying: "the duties on the register that fall under this subject, by id, or none" },
  reason: { asked: "Why is it large enough to manage and tell others about, or why not?" },
  status: { asked: "Is this large enough here that you must manage it and tell others about it?" },
}) as const;

export const writes: Specifications = {
  "13.9.2.1": {
    leaves: "Every health, safety and environmental duty the register lacks is asked for by name, with who sets it, who must meet it and what will prove it was met. The duties on the register stand under two subjects, safe work and care for the environment, and a person has said whether each matters enough to manage.",
    writes: [
      asks({
        from: "13.9.2.1", wants: Obligation, subject: "safe-and-clean-work", closes: [1, 5, 6],
        drawn: ["team-plan.roles", "lease.kind", "lease.counterparty", "lease.insurance_required", "hazardous-substance.name", "hazardous-substance.hazard_classes", "obligation.title"],
        basis: ["team-plan/team-plan", "lease/test-workshop", "hazardous-substance/test-cleaner", "obligation/test-clear-exits"],
        saying: "each duty the register lacks that the business has because of the people who work in it, the place it uses or the substances it holds: who sets it, the law or contract it comes from, who must meet it, and the paper that proves it was met. When the register lacks nothing, the request says so and asks for that to be confirmed",
        about: "Test value: two duties are missing. The lease with the test landlord asks for fire cover. Test operations takes it out, and the paper from the insurer proves it. The test cleaning fluid can burn, so the law on such liquids says how it is kept. Test operations sees to it, and a dated photo of the cupboard proves it.",
      }),
      {
        record: MaterialTopic, act: "create", one: "the one entry for safe work, with the duties that fall under it",
        fields: subject("health-and-safety-at-work", "Health and safety at work", "social", ["team-plan.roles", "hazardous-substance.name"], "how the work here can hurt people or keep them well"),
        example: {
          id: "health-and-safety-at-work", name: "Health and safety at work", effect: "Test value: test operations works with a fluid that can burn", obligations: ["test-clear-exits"],
          pillar: "social", value_chain: ["own-operations"], reason: "Test value: one accident would stop the work", status: "active",
        },
        closes: [3],
      },
      {
        record: MaterialTopic, act: "create", one: "the one entry for the environment, with the duties that fall under it, such as those on air, noise, waste or water",
        fields: subject("care-for-the-environment", "Care for the environment", "environmental", ["lease.kind", "hazardous-substance.name"], "what the places and the substances of the business do to the world around it"),
        example: {
          id: "care-for-the-environment", name: "Care for the environment", effect: "Test value: the workshop uses electricity, and rags with cleaning fluid are thrown away", obligations: [],
          pillar: "environmental", value_chain: ["own-operations"], reason: "Test value: a few rags a month", status: "retired",
        },
        closes: [],
      },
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
        missing: { go_on: "Only duties to people and on substances are looked for, and the request says no premises were on file.", leaves: [{ write: 0, is: { about: "Test value: one duty is missing, and no premises were on file. The test cleaning fluid can burn, so the law on such liquids says how it is kept. Test operations sees to it, and a dated photo of the cupboard proves it.", basis: ["team-plan/team-plan", "hazardous-substance/test-cleaner", "obligation/test-clear-exits"] } }, { write: 2, is: { effect: "Test value: rags with cleaning fluid are thrown away" } }] },
        good: {
          id: "test-workshop", kind: "premises", counterparty: "Test landlord", start: "2026-01-01", end: "2027-12-31", rent: { amount: 900, currency: "USD", cadence: "monthly" },
          auto_renews: false, notice_days: 60, personal_guarantee: false, insurance_required: "Fire cover", status: "active",
        },
        poor: { when: "it has ended", like: { status: "ended" }, then: { go_on: "Its duties are over, apart from any on how the place was to be left.", leaves: [{ write: 0, is: { about: "Test value: one duty is missing. The lease with the test landlord has ended and asks for nothing more. The test cleaning fluid can burn, so the law on such liquids says how it is kept. Test operations sees to it, and a dated photo of the cupboard proves it." } }] } },
        changed: { propose_again: "New terms are read for duties the old ones did not have. The rest are left alone." },
        taken_back: { mark: "Duties that came from its terms are marked. Those a law sets for the place stay until somebody confirms that it is not used." },
      },
      {
        record: HazardousSubstance, for: "substances that bring rules on keeping, sending and throwing away", needed: false,
        missing: { go_on: "No duty is looked for on substances, and the request says the register of them was empty.", leaves: [{ write: 0, is: { about: "Test value: one duty is missing, and the register of substances is empty. The lease with the test landlord asks for fire cover. Test operations takes it out, and the paper from the insurer proves it.", basis: ["team-plan/team-plan", "lease/test-workshop", "obligation/test-clear-exits"] } }, { write: 1, is: { effect: "Test value: test operations works alone in the workshop" } }, { write: 2, is: { effect: "Test value: the workshop uses electricity" } }] },
        good: cleaner,
        poor: { when: "how dangerous it is was never written down", like: { hazard_classes: [] }, then: { go_on: "The duty asked for on it is a first one: get the maker's safety sheet and read how dangerous it is.", leaves: [{ write: 0, is: { about: "Test value: two duties are missing. The lease with the test landlord asks for fire cover. Test operations takes it out, and the paper from the insurer proves it. How dangerous the test cleaning fluid is was never written down, so test operations gets the safety sheet from its maker and reads it. The dated sheet proves it." } }] } },
        changed: { propose_again: "More of it, or a new class of danger, can pass a line the law draws, so its duties are looked for again." },
        taken_back: { mark: "Duties on it are marked until the last of it has been thrown away as the law asks." },
      },
      {
        record: Obligation, for: "the duties already on the register, so that none is asked for twice", needed: false,
        missing: { go_on: "Every duty found is asked for, since none is on file.", leaves: [{ write: 0, is: { basis: ["team-plan/team-plan", "lease/test-workshop", "hazardous-substance/test-cleaner"] } }, { write: 1, is: { obligations: [] } }] },
        good: clearExits,
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: { go_on: "It is asked for again only when the people, the place or the substances have changed since. No subject names it, because it is no duty of the business.", leaves: [{ write: 1, is: { obligations: [] } }] } },
        changed: { go_on: "The register's own keeper has looked after it. There is nothing more to ask." },
        taken_back: { propose_again: "If the reason for the duty is still there, it is asked for again, with that reason." },
      },
    ],
    tries: [
      {
        when: "the lease and the substance have other names, and fire cover is on the register already",
        reads: { lease: { id: "test-other-room" }, "hazardous-substance": { id: "test-other-cleaner" }, obligation: { id: "test-fire-cover", title: "Test value: hold fire cover for the workshop" } },
        leaves: [{ write: 0, is: { about: "Test value: one duty is missing. The test cleaning fluid can burn, so the law on such liquids says how it is kept. Test operations sees to it, and a dated photo of the cupboard proves it.", basis: ["team-plan/team-plan", "lease/test-other-room", "hazardous-substance/test-other-cleaner", "obligation/test-fire-cover"] } }, { write: 1, is: { obligations: ["test-fire-cover"] } }],
      },
    ],
    left: [
      { contents: [2, 4, 7], why: "A duty has no field yet for what it applies to here, for holding at all times, or for the day the entry is next checked against the law." },
    ],
  },
  "13.9.2.2": {
    leaves: "Each way the work could hurt someone or harm the world around it, now or later, is asked to be put on the register with what holds it back, and a chance to work more safely or cleanly that a person finds worth keeping is a proposed project.",
    writes: [
      {
        record: Project, act: "create", one: "one proposed project for each chance worth keeping",
        only_when: "a person says that a chance to work more safely or cleanly is worth keeping", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that the work gets safer or cleaner, and the day it was proposed" },
          name: { written: ["process.steps", "hazardous-substance.name", "risk.title"], saying: "the change, in a few words" },
          purpose: { written: ["process.steps", "hazardous-substance.protection", "risk.consequence"], saying: "who would be safer or what would be cleaner, and how" },
          sponsor: { asked: "Who would answer for this if we did it?" },
          benefits: { asked: "What would it be worth: fewer injuries, less waste, less money spent? How much, and to whom?" },
          portfolio: { set: "safety-and-environment, so that 13.9.3.1 knows it for safety or environment work" },
          status: { set: "proposed" },
        },
        example: {
          id: "safer-or-cleaner-work-2026-01-02", name: "Test value: change to a water-based cleaner", purpose: "Nobody has to handle something that burns, and the rags can go in the normal waste", sponsor: "test-founder",
          benefits: [{ what: "Liters of burning fluid held, down from five", target: 0, for: "business" }], portfolio: "safety-and-environment", status: "proposed",
        },
        closes: [6],
      },
      asks({
        from: "13.9.2.2", wants: Risk, subject: "harm-from-our-work", closes: [1],
        drawn: ["process.steps", "hazardous-substance.name", "hazardous-substance.hazard_classes", "postmortem.summary", "postmortem.contributing_causes", "risk.title"],
        basis: ["process/test-pouring", "hazardous-substance/test-cleaner", "postmortem/test-wax-spill", "risk/test-burns"],
        saying: "each thing not on the register yet that could hurt a person or harm the world around the business, what would make it happen, and whether it is there today or comes with something planned. When no new one was found, the request asks for those on file to be confirmed",
        about: "Test value: the test cleaning fluid burns, and wax is melted on a heater. The pan is carried across the room, so hot wax could set the fluid alight. That is so today.",
      }),
      asks({
        from: "13.9.2.2", wants: Control, subject: "harm-from-our-work", only_when: "a substance in use has a safeguard on the shelf", due: { in_order: true, by: "rule" }, closes: [3],
        drawn: ["process.steps", "hazardous-substance.name", "hazardous-substance.controls_held", "risk.title"], basis: ["process/test-pouring", "hazardous-substance/test-cleaner", "risk/test-burns"],
        saying: "what people already do or have that holds each danger back, and who sees to it",
        about: "Test value: the test cleaning fluid is labelled and stored apart, and the step that melts the wax warns of burns. Test operations sees to both.",
      }),
      asks({
        from: "13.9.2.2", wants: CorrectiveAction, subject: "harm-from-our-work", only_when: "the maker of a substance in use asks for protection, and no protective equipment is on the shelf", due: { in_order: true, by: "rule" }, closes: [5],
        drawn: ["process.owner", "hazardous-substance.name", "hazardous-substance.protection", "hazardous-substance.controls_held"], basis: ["process/test-pouring", "hazardous-substance/test-cleaner"],
        saying: "where what is done today is not enough: the next step, who takes it, by when, and what shows it was taken",
        about: "Test value: the maker of the test cleaning fluid asks for gloves and there are none. Test operations buys two pairs by January 15 and keeps the receipt.",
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
        missing: { go_on: "All dangers found are new, and the request says there was no earlier judgment to start from.", leaves: [
          { write: 1, is: { about: "Test value: two dangers, and no earlier judgment to start from. Someone could be burned when the pan of hot wax is carried across the room. The test cleaning fluid burns, and hot wax could set it alight. Both are so today.", basis: ["process/test-pouring", "hazardous-substance/test-cleaner", "postmortem/test-wax-spill"] } },
          { write: 2, is: { basis: ["process/test-pouring", "hazardous-substance/test-cleaner"] } },
        ] },
        good: burns,
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "It is not asked for again as long as the work it came from has not come back. What else is found stands as it is.", leaves: [] } },
        changed: { go_on: "The register's owner has judged it afresh. This picks up the new judgment at its next round." },
        taken_back: { propose_again: "If the work that caused the danger is still done, the danger is asked for again." },
      },
      {
        record: HazardousSubstance, for: "substances that burn, poison or spill, and the safeguards missing around them", needed: false,
        missing: { go_on: "Dangers and chances are judged from the work alone, and the request says no substance was on file.", leaves: [
          { write: 0, is: { name: "Test value: put the heater next to the molds", purpose: "Nobody has to carry hot wax across the room", benefits: [{ what: "Burns in a year", target: 0, for: "business" }] } },
          { write: 1, is: { about: "Test value: no new danger was found, and no substance was on file. Is it still true that someone could be burned by hot wax, and that nothing else in this work could hurt anyone?", basis: ["process/test-pouring", "postmortem/test-wax-spill", "risk/test-burns"] } },
          { write: 2, not_written: true }, { write: 3, not_written: true },
        ] },
        good: cleaner,
        poor: { when: "it has left the business", like: { status: "retired" }, then: { go_on: "It counts as no danger now, it needs no safeguard, and the request says that it has left.", leaves: [
          { write: 0, is: { name: "Test value: put the heater next to the molds", purpose: "Nobody has to carry hot wax across the room", benefits: [{ what: "Burns in a year", target: 0, for: "business" }] } },
          { write: 1, is: { about: "Test value: no new danger was found, and the test cleaning fluid has left the business. Is it still true that someone could be burned by hot wax, and that nothing else in this work could hurt anyone?" } },
          { write: 2, not_written: true }, { write: 3, not_written: true },
        ] } },
        changed: { propose_again: "The danger it brings is judged again for the new amount and the new place." },
        taken_back: { mark: "Dangers and projects that rested on it are marked, since there may be nothing left to make safer." },
      },
      {
        record: Postmortem, for: "what has already gone wrong or nearly did, the best sign of what will happen again", needed: false,
        missing: { go_on: "How likely each danger is rests on judgment alone, and the request says so.", leaves: [{ write: 1, is: { about: "Test value: the test cleaning fluid burns, and wax is melted on a heater, so the fluid could catch fire. That is so today. Nothing that went wrong is on file, so how likely it is rests on judgment alone.", basis: ["process/test-pouring", "hazardous-substance/test-cleaner", "risk/test-burns"] } }] },
        good: {
          id: "test-wax-spill", title: "Test value: wax spilled on the floor", date: "2026-01-02", trigger: "requested", summary: "A pan tipped over", contributing_causes: ["The pan is carried across the room"],
          actions: [{ action: "Move the heater next to the molds", kind: "preventive", owner: "test-operations", status: "open" }], status: "reviewed",
        },
        poor: { when: "nobody has reviewed it yet", like: { status: "draft" }, then: { go_on: "What happened is counted. Why it happened is not, until a person has looked.", leaves: [{ write: 1, is: { about: "Test value: the test cleaning fluid burns, and wax is melted on a heater, so the fluid could catch fire. That is so today. A pan has tipped over before, and nobody has looked yet at why." } }] } },
        changed: { propose_again: "A new cause found for what happened can point to a danger that was missed, so dangers with that cause are judged again." },
        taken_back: { mark: "Dangers judged likely because of it are marked, for a person to say how likely they are without it." },
      },
    ],
    tries: [
      {
        when: "the work, the substance, the look back and the danger on file have other names",
        reads: { process: { id: "test-filling" }, "hazardous-substance": { id: "test-other-cleaner" }, postmortem: { id: "test-other-spill" }, risk: { id: "test-scalds" } },
        leaves: [
          { write: 1, is: { basis: ["process/test-filling", "hazardous-substance/test-other-cleaner", "postmortem/test-other-spill", "risk/test-scalds"] } },
          { write: 2, is: { basis: ["process/test-filling", "hazardous-substance/test-other-cleaner", "risk/test-scalds"] } },
          { write: 3, is: { basis: ["process/test-filling", "hazardous-substance/test-other-cleaner"] } },
        ],
      },
      { when: "no safeguard is on the shelf", reads: { "hazardous-substance": { controls_held: [] } }, leaves: [{ write: 2, not_written: true }] },
      {
        when: "the gloves are on the shelf too", reads: { "hazardous-substance": { controls_held: ["labelling", "storage", "protective-equipment"] } },
        leaves: [
          { write: 2, is: { about: "Test value: the test cleaning fluid is labelled and stored apart, gloves for it are on the shelf, and the step that melts the wax warns of burns. Test operations sees to all three." } },
          { write: 3, not_written: true },
        ],
      },
    ],
    left: [{ contents: [2, 4, 7], why: "A risk says how it could hurt someone, what its likelihood rests on and who judged that. This activity asks for the risk and does not write it. A risk has no field yet for the day it was judged." }],
  },
  "13.9.2.3": {
    leaves: "The person in charge has signed what the business promises about safe work and the environment, the policy that states it is asked for, and what to do when someone is hurt is written down as steps unless a person says it was already.",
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
        record: Process, act: "create", one: "the one written procedure people must be able to follow without thinking: what to do when someone is hurt, written for the dangers on record",
        only_when: "a person does not say that these steps are written down already", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "what-to-do-when-someone-is-hurt" },
          name: { written: ["risk.title", "obligation.title"], saying: "what the procedure is for" },
          purpose: { written: ["risk.consequence", "obligation.title"], saying: "whom or what it protects" },
          trigger: { written: ["risk.title", "risk.cause", "obligation.title"], saying: "what has happened when someone should start on it" },
          owner: { asked: "Are these steps written down already? If not, who makes sure everyone knows them?" },
          steps: { written: ["risk.cause", "risk.treatment_plan", "obligation.basis"], saying: "what to do in order and who does it, short enough to put on a wall" },
          status: { set: "draft" },
        },
        example: {
          id: "what-to-do-when-someone-is-hurt", name: "Test value: when someone is burned by hot wax", purpose: "The person gets help fast and nobody else is hurt", trigger: "Hot wax has burned someone", owner: "test-operations",
          steps: [
            { id: "make-safe", do: "Turn off the heater and keep others away", by: "whoever is nearest" }, { id: "get-help", do: "Hold the burn under cool water and call for medical help", by: "whoever is nearest" },
            { id: "tell", do: "Tell the founder the same day", by: "test-operations" },
          ],
          status: "draft",
        },
        closes: [5],
      },
      asks({
        from: "13.9.2.3", wants: Policy, subject: "safe-work-and-the-environment", closes: [1, 2, 4, 7], drawn: ["obligation.title", "obligation.basis", "risk.title", "risk.treatment_plan"],
        basis: ["obligation/test-clear-exits", "risk/test-burns"],
        saying: "the promise as signed, who and what it binds, the least that is done on judging dangers, teaching people, asking them and getting out, each with the law behind it, and the day it is read again",
        about: "Test value: nobody has to do unsafe work. It binds everyone who works here and any helper, in the workshop and at home. The ways out are kept clear, as the test fire act asks. Wax is poured next to the heater, so that nobody is burned. Dangers are looked at once a year, new people are shown the way out on their first day, and everyone is asked before a change. It is read again in a year.",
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
        missing: { go_on: "One procedure is still written, for when anyone is hurt in any way. The request for the policy says that no danger of this business's own was on file.", leaves: [
          { write: 1, is: {
            name: "Test value: when someone is hurt", trigger: "Someone is hurt at work",
            steps: [
              { id: "make-safe", do: "Stop the work and keep others away", by: "whoever is nearest" }, { id: "get-help", do: "Call for medical help", by: "whoever is nearest" },
              { id: "tell", do: "Tell the founder the same day", by: "test-operations" },
            ],
          } },
          { write: 2, is: { about: "Test value: nobody has to do unsafe work. It binds everyone who works here and any helper, in the workshop and at home. The ways out are kept clear, as the test fire act asks. No danger of this business's own was on file. Dangers are looked at once a year, new people are shown the way out on their first day, and everyone is asked before a change. It is read again in a year.", basis: ["obligation/test-clear-exits"] } },
        ] },
        good: { ...burns, treatment_plan: "Pour next to the heater" },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "No rule or procedure is written for a danger that has gone. The one procedure is for when anyone is hurt in any way.", leaves: [
          { write: 1, is: {
            name: "Test value: when someone is hurt", trigger: "Someone is hurt at work",
            steps: [
              { id: "make-safe", do: "Stop the work and keep others away", by: "whoever is nearest" }, { id: "get-help", do: "Call for medical help", by: "whoever is nearest" },
              { id: "tell", do: "Tell the founder the same day", by: "test-operations" },
            ],
          } },
          { write: 2, is: { about: "Test value: nobody has to do unsafe work. It binds everyone who works here and any helper, in the workshop and at home. The ways out are kept clear, as the test fire act asks. Dangers are looked at once a year, new people are shown the way out on their first day, and everyone is asked before a change. It is read again in a year.", basis: ["obligation/test-clear-exits"] } },
        ] } },
        changed: { mark: "The procedure for that danger is marked, because its steps may no longer be the right ones." },
        taken_back: { mark: "The procedure written for it is marked. It stays on the wall until a person takes it down." },
      },
    ],
    tries: [
      {
        when: "the duty and the danger have other names", reads: { obligation: { id: "test-ways-out" }, risk: { id: "test-scalds" } },
        leaves: [{ write: 2, is: { basis: ["obligation/test-ways-out", "risk/test-scalds"] } }],
      },
    ],
    left: [{ contents: [3], why: "Each rule of a policy can say who carries it out. This activity asks for the policy and does not write it." }],
  },
  "13.9.2.4": {
    leaves: "Every time someone was hurt or nearly hurt, or something spilled, the event is on record with what, when and where, and whether the law wants to hear of it. There is an account of why it happened, starting from what the people there say, and when a step against a repeat is still to be done, it is asked for.",
    writes: [
      {
        record: EhsEvent, act: "create", one: "one for each injury, near miss or spill, however small. The person may also say who was there, how many were hurt and how badly, and those are left out when nobody was",
        fields: {
          id: { set: "that something went wrong at work, the day it is written down, and a number when it is not the first that day" },
          kind: { asked: "Was it an injury, an illness, a spill, a near miss, something unsafe that was seen, or damage?" },
          happened_on: { asked: "On which day did it happen?" },
          place: { asked: "Where did it happen?" },
          what_happened: { asked: "Tell it from just before to just after: what was being done, and what went wrong? Name nobody, and give no medical detail." },
          recordable: { asked: "Does the law want it in an injury log?" },
          report: { asked: "Must an authority be told? If so, under which duty, by when, and has it been done?" },
          postmortem: { set: "the account written beside it, which has the same id" },
          status: { set: "open" },
        },
        example: {
          id: "what-went-wrong-at-work-2026-01-02", kind: "spill-or-release", happened_on: "2025-12-30", place: "test workshop", what_happened: "Test value: a full pan was carried from the heater to the molds and tipped on the way. Nobody was hurt",
          recordable: false, report: { required: false }, postmortem: "what-went-wrong-at-work-2026-01-02", status: "open",
        },
        closes: [1, 6],
      },
      {
        record: Postmortem, act: "create", one: "one account for each event",
        fields: {
          id: { set: "that something went wrong at work, the day it is written down, and a number when it is not the first that day" },
          title: { asked: "What happened, in one line, with no names?" },
          date: { set: "the day the person gave for the event" },
          trigger: { set: "requested" },
          summary: { set: "what the person told of the event, in their words" },
          contributing_causes: { asked: "What about the place, the tools or the way of working let it happen? Name things, and not people." },
          actions: { asked: "What would have stopped it, who will do that, by when, and is it done already?" },
          status: { set: "draft" },
        },
        example: {
          id: "what-went-wrong-at-work-2026-01-02", title: "Test value: hot wax spilled, nobody hurt", date: "2025-12-30", trigger: "requested", summary: "Test value: a full pan was carried from the heater to the molds and tipped on the way. Nobody was hurt",
          contributing_causes: ["The heater stands on the far side of the room from the molds"],
          actions: [{ action: "Move the heater next to the molds", kind: "preventive", owner: "test-operations", due: "2026-01-09", status: "open" }], status: "draft",
        },
        closes: [4],
      },
      eachDay({
        from: "13.9.2.4", wants: CorrectiveAction, subject: "what-went-wrong-at-work", only_when: "a step the person names against a repeat is not done yet", due: { in_order: true, by: "rule" }, closes: [3, 5],
        drawn: ["process.name", "process.steps", "hazardous-substance.name", "hazardous-substance.protection", "hazardous-substance.controls_held", "obligation.title"], basis: ["process/test-pouring", "hazardous-substance/test-cleaner", "obligation/test-report-injuries"],
        saying: "what happened before, during and after, with whose word each part rests on and gaps left as gaps, then each step against a repeat, with its owner, its day, what proves it was done and who checks later that it worked",
        about: "Test value: wax was melted on the heater, as test pouring says. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. A serious injury has to be reported within a day, and nobody was hurt.",
      }),
    ],
    reads: [
      {
        record: Process, for: "how the work was meant to be done, to set beside what was done that day", needed: false,
        missing: { go_on: "The account rests on what people say. That the work had no written steps goes down as something that may have let it happen.", leaves: [
          { write: 1, is: { contributing_causes: ["The heater stands on the far side of the room from the molds", "The work had no written steps"] } },
          { write: 2, is: { about: "Test value: the work had no written steps. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. A serious injury has to be reported within a day, and nobody was hurt.", basis: ["hazardous-substance/test-cleaner", "obligation/test-report-injuries"] } },
        ] },
        good: pouring,
        poor: { when: "it warns of no danger at any step", like: { steps: [{ id: "melt", do: "Melt the wax on the heater", by: "test-operations" }] }, then: { go_on: "The missing warning is offered to the people there as one possible cause.", leaves: [
          { write: 1, is: { contributing_causes: ["The heater stands on the far side of the room from the molds", "The written steps warn of no danger"] } },
          { write: 2, is: { about: "Test value: wax was melted on the heater, as test pouring says. Those steps warn of no danger. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. A serious injury has to be reported within a day, and nobody was hurt." } },
        ] } },
        changed: { go_on: "The account is set beside the steps as they stood on the day. New steps are usually the repair and not the cause." },
        taken_back: { go_on: "It still happened. The account says which steps were in use that day." },
      },
      {
        record: HazardousSubstance, for: "what a spill or a burn involved, and which safeguard was missing", needed: false,
        missing: { go_on: "The people there are asked what it was, and the request says that no substance was on the register.", leaves: [{ write: 2, is: { about: "Test value: wax was melted on the heater, as test pouring says. No substance was on the register, so the people there were asked what it was. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. A serious injury has to be reported within a day, and nobody was hurt.", basis: ["process/test-pouring", "obligation/test-report-injuries"] } }] },
        good: cleaner,
        poor: { when: "the safeguards the maker asks for are not on the shelf", like: { controls_held: [] }, then: { go_on: "That goes down as a cause, and getting them is the first step asked for.", leaves: [
          { write: 1, is: { contributing_causes: ["The heater stands on the far side of the room from the molds", "None of the safeguards the maker of the test cleaning fluid asks for was on the shelf"] } },
          { write: 2, is: { about: "Test value: first, test operations puts gloves for the test cleaning fluid on the shelf, because none were there. Wax was melted on the heater, as test pouring says. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. A serious injury has to be reported within a day, and nobody was hurt." } },
        ] } },
        changed: { go_on: "The account keeps what was on the shelf that day." },
        taken_back: { mark: "Steps to guard it better are marked, since taking it away may have been the better step." },
      },
      {
        record: Obligation, for: "whether the law wants to be told, and how fast", needed: false,
        missing: { go_on: "The request says that no reporting duty was on file, and that the safety authority is to be asked the same day if anyone was hurt.", leaves: [{ write: 2, is: { about: "Test value: wax was melted on the heater, as test pouring says. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. No duty to report was on file. If anyone turns out to be hurt, ask the safety authority the same day.", basis: ["process/test-pouring", "hazardous-substance/test-cleaner"] } }] },
        good: { ...clearExits, id: "test-report-injuries", title: "Test value: report a serious injury within a day", kind: "notice", authority: "Test safety office", basis: "Test safety act, section 5" },
        poor: { when: "it was judged not to apply", like: { status: "not-applicable" }, then: { go_on: "The request says so, and that a person looks at that judgment again if anyone was hurt, because an injury can make it apply.", leaves: [{ write: 2, is: { about: "Test value: wax was melted on the heater, as test pouring says. A full pan was carried to the molds and tipped, says the one who carried it. Nobody else saw it. Test operations moves the heater by January 9, a photo shows it, and the test founder looks again on February 9. The duty to report was judged not to apply. If anyone turns out to be hurt, a person looks at that judgment again." } }] } },
        changed: { mark: "Events not yet reported are marked at once, because the time allowed may now be shorter." },
        taken_back: { go_on: "The account of why it happened does not rest on having to report it." },
      },
    ],
    tries: [
      {
        when: "the work, the substance and the duty have other names",
        reads: { process: { id: "test-filling" }, "hazardous-substance": { id: "test-other-cleaner" }, obligation: { id: "test-tell-the-office" } },
        leaves: [{ write: 2, is: { basis: ["process/test-filling", "hazardous-substance/test-other-cleaner", "obligation/test-tell-the-office"] } }],
      },
      {
        when: "the wax is melted beside the molds already, and the person says that the one step against a repeat is done",
        reads: { process: { steps: [{ id: "melt", do: "Melt the wax on the heater beside the molds", by: "test-operations", caution: "Hot wax burns" }] } },
        leaves: [{ write: 1, is: { contributing_causes: ["The heater still stood on the far side of the room that day"], actions: [{ action: "Move the heater next to the molds", kind: "preventive", owner: "test-operations", due: "2026-01-02", status: "done" }] } }, { write: 2, not_written: true }],
      },
    ],
    left: [
      { contents: [2], why: "The person may say who was hurt, what they were doing and how badly, and the event has a place for each. It is not asked for every time, because often nobody was hurt, and the injury and the treatment are kept nowhere on purpose." },
      { contents: [7], why: "The calendar is worked out from the days duties, drills and checks fall due whenever it is shown. Nothing stores it." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
