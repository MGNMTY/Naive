// The record types this function asks for, written before any of them existed. The document control register (document-contents.json)
// has contents that no record can hold. Each type here says which of them it closes, what one record of it asserts, which
// activity writes it, and every field it has. `record-types-asked-for-test.ts` fails until the types are written.
//
// Agreed by Torian on 2026-12-26: the six types, the changes to types that exist, and the recommended way of each choice.
// Two parts stand on types of other functions: `exercise.emergency_plan` names Capabilities' emergency-plan, and who may
// declare a crisis is held by IT's crisis-arrangement.
//
// A record is a fact the business asserts. What can be worked out from records already held is left out and named in
// `computed`, and a paper drawn from records gets no type.

/**
 * What one field holds: a word for a plain value, the id of another record, or one of a fixed set. A `chance` runs from
 * 0 to 1, an `amount` is a number that is never below 0, a `place` is an ISO 3166 code such as US or US-TX, and
 * `evidence-ids` names at least one. `record-types-asked-for-values.ts` writes out the schema of each.
 */
export type Kind = "text" | "texts" | "day" | "chance" | "amount" | "years" | "currency" | "money" | "yes-no" | "country" | "place" | "web-address" | "evidence-ids"
  | { readonly id: string } | { readonly ids: string } | { readonly one_of: readonly [string, ...string[]] };

/** One content of the register, by its activity and its place in that activity's list, counted from 0. */
export type Content = { readonly activity: string; readonly at: number };

export type AskedFor = {
  readonly type: string;
  /** What one record of it asserts, in a sentence. */
  readonly fact: string;
  readonly class: "master" | "transactional" | "reference";
  readonly why_class: string;
  /** The activity whose element names it among its outputs. */
  readonly writer: string;
  readonly lifecycle: "document" | "case" | "register" | null;
  readonly folder: string;
  readonly standard: string;
  /** Fields a record must have. One inside a group or a list is asked for wherever that group or that item is written. */
  readonly required: readonly string[];
  /** Lists that must hold at least one item. Any other list may be empty, and an empty one says that none was found. */
  readonly not_empty: readonly string[];
  readonly fields: Readonly<Record<string, readonly [Kind, string]>>;
  /** Fields that say what a person did. The built field carries `x-person-act`, so the router holds a record in which an agent fills one (EE-683). */
  readonly person_acts?: readonly string[];
  /** Contents the writer's own document holds once the type exists, and the fields that hold them. */
  readonly holds: readonly (Content & { readonly fields: readonly string[] })[];
  /** Contents of another activity's document, which reads this record and does not write it. */
  readonly lends: readonly Content[];
  /** What another function that writes it too needs of it. A type two functions write belongs to the business, not to either (it goes in the shared catalog). */
  readonly for_others?: string;
  /** What another function that only reads it needs of it. */
  readonly for_reading?: string;
  /** What the draft of 2026-12-23 stored and this does not, because it is worked out or already held elsewhere. */
  readonly computed: Readonly<Record<string, string>>;
  /** What the writer does about an input that is missing, not good enough, changed or taken back. */
  readonly inputs: { readonly missing: string; readonly poor: string; readonly changed: string; readonly taken_back: string };
};

export const ASKED_FOR: readonly AskedFor[] = [
  {
    type: "insurance-review",
    fact: "On this day, these policies would pay this much of these losses, and would not pay for that.",
    class: "transactional",
    why_class: "It is one dated look. The next look is a new record that follows it.",
    writer: "11.1.3.3", lifecycle: "document", folder: "legal/insurance-reviews",
    standard: "ISO 31000:2018 clause 6.5, risk treatment; APQC PCF 8.0 element 18129",
    required: ["reviewed_on", "losses", "losses[].risk", "losses[].cover", "policies", "policies[].contract", "required_cover[].what", "required_cover[].asked_by"],
    not_empty: ["losses"],
    fields: {
      "reviewed_on": ["day", "The day the cover was looked at. Every statement here is as of this day"],
      "previous": [{ id: "insurance-review" }, "The look this one follows"],
      "losses[].risk": [{ id: "risk" }, "The loss the business could not bear alone. How likely and how costly it is stays on the risk"],
      "losses[].cover": [{ one_of: ["full", "part", "none"] }, "How much of it a policy would pay, read from the policy. A loss with none is written down"],
      "losses[].contracts": [{ ids: "contract" }, "The policies that would pay"],
      "losses[].gap": ["text", "What the business would still pay"],
      "policies[].contract": [{ id: "contract" }, "The policy. Its insurer, price and end date stay on the contract"],
      "policies[].pays_for": ["texts", "What it pays for, read from the policy"],
      "policies[].leaves_out": ["texts", "What it does not pay for, read from the policy"],
      "policies[].limit": ["money", "The most it pays"],
      "policies[].deductible": ["money", "What the business pays first"],
      "required_cover[].what": ["text", "The cover asked for, and how much of it"],
      "required_cover[].asked_by": ["text", "The obligation, lease or contract that asks for it, as a record route"],
      "required_cover[].met": ["yes-no", "Whether a policy in force gives it"],
      "should_change": ["texts", "What should change, each one something a person can say yes or no to"],
      "decision": [{ id: "decision-record" }, "Where a person settled the changes"],
    },
    holds: [{ activity: "11.1.3.3", at: 6, fields: ["losses[].cover", "policies[].leaves_out", "required_cover[].what", "should_change"] }],
    lends: [{ activity: "11.4.1", at: 7 }],
    computed: {
      changed: "what the business owns, employs and sells is in its own records, read as they stood at the last look",
      offers: "the quote holds the insurer, the price and what is offered",
    },
    inputs: {
      missing: "With no policy, `policies` is empty and every loss reads `none`. With no risk of a size the business cannot bear, no review is written.",
      poor: "A policy whose wording nobody has read is not given a cover; the review asks a person for the wording and waits.",
      changed: "A new, renewed or ended policy, or a risk that grew past the limit, opens a new review that names this one in `previous`.",
      taken_back: "A review resting on a contract that was withdrawn is superseded by a new one; the old one is kept as it was.",
    },
  },
  {
    type: "damage-study",
    fact: "This harm was done here, and the evidence shows these causes.",
    class: "transactional",
    why_class: "It is one inquiry that opens and closes.",
    writer: "11.3.5", lifecycle: "case", folder: "legal/damage-studies",
    standard: "IEC 62740:2015, root cause analysis; APQC PCF 8.0 element 11205",
    required: ["started_from", "damage", "damage[].what", "investigated_by", "began_on", "country_facts[].fact", "country_facts[].source", "evidence[].id", "evidence[].kind", "evidence[].what", "causes[].kind", "causes[].what", "causes[].evidence", "ruled_out[].what", "ruled_out[].why"],
    not_empty: ["damage", "investigated_by"],
    person_acts: ["investigated_by", "ordered_by"],
    fields: {
      "started_from": ["text", "The incident, postmortem, support case or audit finding that showed the harm, as a record route"],
      "investigated_by": ["texts", "Who did the study, by people record id or by the name of the firm"],
      "began_on": ["day", "The day they began"],
      "ordered_by": [{ id: "people" }, "Who asked for the study"],
      "privileged": ["yes-no", "True when counsel asked for it, so it goes into nothing public"],
      "damage[].what": ["text", "The land, building, thing or group of people harmed. A person is never named"],
      "damage[].where": ["text", "Where it is"],
      "damage[].how_badly": ["text", "How bad it is, measured where it can be"],
      "damage[].spread": ["text", "What got into the place and how far it has gone, when something did"],
      "country": ["country", "The country it happened in"],
      "country_facts[].fact": ["text", "What bears on the cause there: its weather, its laws or its ways"],
      "country_facts[].source": ["text", "Where that is written"],
      "evidence[].id": ["text", "Its name inside this study"],
      "evidence[].kind": [{ one_of: ["sample", "record", "account"] }, "A sample taken, a paper or data, or what a person said"],
      "evidence[].what": ["text", "What it shows"],
      "evidence[].where": ["text", "Where it is kept: a record route, a lab report or a place"],
      "evidence[].taken_on": ["day", "The day it was taken or heard"],
      "causes[].kind": [{ one_of: ["environmental", "physical", "social"] }, "What kind of cause it is"],
      "causes[].what": ["text", "What did it, named as a condition and never as a person"],
      "causes[].since": ["text", "Since when, as closely as the evidence shows"],
      "causes[].evidence": ["evidence-ids", "What shows it. A cause nothing shows is a guess and is not listed"],
      "ruled_out[].what": ["text", "A cause looked at and set aside"],
      "ruled_out[].why": ["text", "What shows it was not this"],
      "corrective_action": [{ id: "corrective-action" }, "The plan that treats the cause"],
    },
    holds: [
      { activity: "11.3.5", at: 1, fields: ["damage[].where", "country", "country_facts[].fact"] },
      { activity: "11.3.5", at: 3, fields: ["investigated_by", "began_on"] },
      { activity: "11.3.5", at: 4, fields: ["evidence[].kind", "evidence[].what", "evidence[].where"] },
      { activity: "11.3.5", at: 5, fields: ["causes[].what", "causes[].evidence"] },
    ],
    lends: [],
    computed: { own_part: "how much of the harm was the business's own doing is a legal view, which the legal opinion or the legal matter holds" },
    inputs: {
      missing: "With nothing that shows harm, no study opens. With no evidence yet, the study is open and lists no cause.",
      poor: "Evidence that does not say where it is kept is not counted, and a cause it alone shows is not listed.",
      changed: "New evidence is added to the open study. A closed study is reopened by a person and keeps what it said before.",
      taken_back: "When the incident or finding it started from is withdrawn, the study closes and says why.",
    },
  },
  {
    type: "risk-activity-review",
    fact: "On this day this person looked back at what is done about this risk, and changed this for that reason.",
    class: "transactional",
    why_class: "It is one dated look back, written once.",
    writer: "11.1.3.6", lifecycle: null, folder: "legal/risk-activity-reviews",
    standard: "ISO 31000:2018 clause 6.6, monitoring and review; NIST IR 8286A, inherent and residual risk",
    required: ["risk", "reviewed_on", "reviewed_by", "activities", "activities[].what", "untreated.likelihood.low", "untreated.likelihood.high", "untreated.impact.low", "untreated.impact.high", "untreated.impact.currency", "changes[].act", "changes[].what", "changes[].why", "conclusion"],
    not_empty: ["activities"],
    person_acts: ["reviewed_by"],
    fields: {
      "risk": [{ id: "risk" }, "The risk looked back on. How likely and how costly it is now stays on the risk"],
      "reviewed_on": ["day", "The day of the review"],
      "reviewed_by": [{ id: "people" }, "Who did it"],
      "activities[].what": ["text", "One thing done about the risk"],
      "activities[].control": [{ id: "control" }, "The control, when it is a standing one. Its tests say whether it works"],
      "activities[].worth_it": ["yes-no", "Whether it is worth what it costs"],
      "activities[].why": ["text", "Why it is or is not worth keeping"],
      "untreated.likelihood.low": ["chance", "The low end of the chance with none of the activities, as a probability"],
      "untreated.likelihood.high": ["chance", "The high end"],
      "untreated.impact.low": ["amount", "The low end of the cost with none of the activities"],
      "untreated.impact.high": ["amount", "The high end"],
      "untreated.impact.currency": ["currency", "The three letter currency code"],
      "changes[].act": [{ one_of: ["added", "changed", "stopped"] }, "What kind of change it is"],
      "changes[].what": ["text", "What was added, changed or stopped"],
      "changes[].why": ["text", "Why"],
      "conclusion": ["text", "What the plan should say from now on"],
      "decision": [{ id: "decision-record" }, "Where a person settled the changes, when they needed one"],
    },
    holds: [
      { activity: "11.1.3.6", at: 0, fields: ["risk", "reviewed_on", "reviewed_by"] },
      { activity: "11.1.3.6", at: 1, fields: ["changes[].act", "changes[].what", "changes[].why"] },
    ],
    lends: [{ activity: "11.1.3.2", at: 0 }, { activity: "11.1.3.2", at: 5 }],
    computed: {
      after: "the risk's own ranges say how it stands with the activities at work, and its earlier versions say how it stood",
      "activities[].cost": "the sum of the spend register entries for the activity",
      "activities[].tests": "the control tests that name the control",
    },
    inputs: {
      missing: "A risk with nothing done about it has no review; it needs a plan first (11.1.3.3).",
      poor: "An activity whose control was never tested is listed with no `worth_it`, and a test is asked for.",
      changed: "A control test that turns, or a risk whose ranges move, brings the next review forward. The earlier review stays.",
      taken_back: "A review of a risk that was withdrawn stays, because the look back did happen.",
    },
  },
  {
    type: "obligation-assessment",
    fact: "On this day this rule was judged to hold the business, or not to, for this reason.",
    class: "transactional",
    why_class: "The same rule is judged again when the business or the rule changes, and each judgment is kept.",
    writer: "11.2.2.2", lifecycle: "document", folder: "legal/obligation-assessments",
    standard: "ISO 37301:2021 clauses 4.5 and 4.6",
    required: ["rule", "assessed_on", "assessed_by", "asks", "reach", "reach.holds", "reach.why", "touches[].kind"],
    not_empty: [],
    person_acts: ["assessed_by"],
    fields: {
      "rule": ["text", "The rule judged, cited so a reader can find it"],
      "assessed_on": ["day", "The day it was judged"],
      "assessed_by": ["text", "Who judged it: a people record id, or the adviser by name. The draft left this out"],
      "asks": ["text", "What the rule asks of the business, in a sentence"],
      "reach.holds": [{ one_of: ["yes", "in-part", "no", "not-yet", "not-settled"] }, "Whether it holds the business. `not-yet` is a rule still to come, or one the business will meet when it grows"],
      "reach.why": ["text", "Why: where the business sells, what it makes, whom it employs or what it signed"],
      "reach.from": ["text", "The day or the event from which a rule that reads `not-yet` will hold, such as 2027-08-01 or the first hire"],
      "largest_penalty.sum": ["money", "The most the rule itself lets anyone charge for one breach, when it names a sum"],
      "largest_penalty.otherwise": ["text", "What else the rule allows, such as an order to stop"],
      "held_in.obligation": [{ id: "obligation" }, "The duty, once it is in the register. A rule that does not hold the business has none"],
      "held_in.permit": [{ id: "permit" }, "The permit whose conditions set it"],
      "held_in.contract": [{ id: "contract" }, "The contract that sets it"],
      "touches[].kind": [{ one_of: ["system", "data", "people", "product", "supplier", "substance", "unit", "policy", "control"] }, "What sort of thing it touches"],
      "touches[].record": ["text", "The thing it touches, as a record route"],
      "touches[].what": ["text", "The thing in a few words, when no record holds it; people as a group, never by name"],
      "cost_to_meet": ["money", "What meeting it is expected to cost, before a budget line exists for it"],
      "supersedes": [{ id: "obligation-assessment" }, "The earlier judgment of the same rule"],
    },
    holds: [
      { activity: "11.2.2.2", at: 0, fields: ["asks"] },
      { activity: "11.2.2.2", at: 3, fields: ["reach.holds", "reach.why"] },
    ],
    lends: [{ activity: "11.2.2.3", at: 2 }, { activity: "11.2.2.4", at: 1 }, { activity: "11.2.2.5", at: 4 }],
    for_reading: "IT reads the largest penalty in 8.3.3.1, and judges rules still to come in 8.2.7.2.",
    computed: {
      "met.extent": "how far a rule is met is read from the tests of the controls that serve the obligation",
      "breach.risk": "the risk names the obligation it would break, with how likely that is and what it would cost",
      next_step: "the corrective action holds the step, its owner and its date",
    },
    inputs: {
      missing: "With no facts about where the business sells, whom it employs or what it owns, `reach.holds` is `not-settled` and the missing fact is asked for.",
      poor: "A rule with no citation is not judged. A reading by a model is a draft until a person or the limit the business set accepts it.",
      changed: "A change to the rule, or a new state, first hire or new product, opens a new judgment that names this one in `supersedes`.",
      taken_back: "When a rule is repealed, a last judgment says it no longer holds, and the duty is ended by its own activity.",
    },
  },
  {
    type: "rule-watch",
    fact: "The business reads these sources for new rules on this subject, this often, and last did so on this day.",
    class: "master",
    why_class: "It is one standing arrangement for each subject, kept current. Each reading is a change to it on the timeline.",
    writer: "11.2.2.3", lifecycle: "register", folder: "legal/rule-watches",
    standard: "ISO 37301:2021 clause 4.5",
    required: ["subject", "sources", "sources[].name", "sources[].url", "rule_makers[].name", "how_often", "last_read.on", "last_read.obligations"],
    not_empty: ["sources"],
    fields: {
      "subject": ["text", "The subject of law watched, in the business's own words"],
      "rule_makers[].name": ["text", "A government or agency whose rules count, by name"],
      "rule_makers[].jurisdiction": ["place", "Where its rules reach, as an ISO 3166 code such as US or US-TX"],
      "sources[].name": ["text", "Where its rules are read, by name"],
      "sources[].url": ["web-address", "The address it is read at"],
      "reader": [{ id: "role" }, "The role that reads the sources"],
      "how_often": [{ one_of: ["weekly", "monthly", "quarterly", "annual"] }, "How often they are read"],
      "last_read.on": ["day", "The day they were last read"],
      "last_read.obligations": [{ ids: "obligation" }, "The duties added or changed because of it. Empty when nothing new was found"],
    },
    holds: [{ activity: "11.2.2.3", at: 5, fields: ["sources[].url", "how_often", "last_read.on"] }],
    lends: [],
    computed: { next_read: "the last day read and how often give the next one", "last_read.changed": "the list of duties is empty or it is not" },
    inputs: {
      missing: "A subject with no source to read is not a watch yet; the activity asks for one source and waits.",
      poor: "A source that could not be opened leaves `last_read` as it was, so the watch stays due.",
      changed: "A new state, first hire or new kind of work adds a rule maker, and the watch is due at once.",
      taken_back: "A subject the business no longer touches is retired, never deleted.",
    },
  },
  {
    type: "legal-opinion",
    fact: "On this day, on these facts and these laws, this lawyer or adviser answered this legal question so.",
    class: "transactional",
    why_class: "It is one answer, given on one day and never edited. A later answer is a new record that replaces it.",
    writer: "11.3.4", lifecycle: null, folder: "legal/legal-opinions",
    standard: "ABA Model Rule 2.1; Federal Rule of Evidence 502; APQC PCF 8.0 elements 11204 and 11051",
    required: ["question", "facts", "laws", "laws[].law", "liable[].who", "liable[].ground", "owed[].kind", "choices[].choice", "answer", "sureness", "given_by", "given_on", "privileged"],
    not_empty: ["facts", "laws"],
    fields: {
      "question": ["text", "The legal question, in a sentence"],
      "asked_by": [{ id: "people" }, "Who asked"],
      "matter": [{ id: "legal-matter" }, "The legal matter it was asked under"],
      "facts": ["texts", "The facts it rests on, one in each line. If one is wrong the answer may not hold"],
      "place": ["place", "The country or state whose law applies, as an ISO 3166 code such as US or US-TX. The draft left this out"],
      "laws[].law": ["text", "A law that bears on it, cited to its section"],
      "laws[].asks": ["text", "What it asks for here"],
      "laws[].obligation": [{ id: "obligation" }, "The duty, when it is in the register"],
      "liable[].who": ["text", "Who may have to answer for it: the business, or a firm by name"],
      "liable[].party": [{ id: "party" }, "The party, when it is somebody outside"],
      "liable[].ground": ["text", "Why they may be liable"],
      "liable[].defense": ["text", "What could be said in answer to that ground"],
      "owed[].kind": [{ one_of: ["clean-up", "compensation", "fine", "costs", "other"] }, "What it would be owed for"],
      "owed[].what": ["text", "What it covers"],
      "owed[].least": ["money", "The least it may come to"],
      "owed[].most": ["money", "The most it may come to"],
      "choices[].choice": ["text", "One thing the business could do"],
      "choices[].risks": ["text", "What it risks"],
      "choices[].advised": ["yes-no", "True for the choice that is advised"],
      "answer": ["text", "The answer in plain words, and why"],
      "against": ["text", "The best argument against the answer. The draft left this out"],
      "sureness": [{ one_of: ["settled", "likely", "open"] }, "How sure the answer is"],
      "given_by": ["text", "Who gave it: a party id, or a person or firm by name"],
      "licensed_lawyer": ["yes-no", "True when a lawyer licensed to practice there gave it"],
      "given_on": ["day", "The day it was given"],
      "privileged": ["yes-no", "True when it stays between lawyer and client, so it goes into nothing public"],
      "supersedes": [{ id: "legal-opinion" }, "The earlier answer to the same question"],
    },
    holds: [
      { activity: "11.3.4", at: 2, fields: ["liable[].who", "liable[].ground", "liable[].defense"] },
      { activity: "11.3.4", at: 3, fields: ["owed[].kind", "owed[].least", "owed[].most"] },
    ],
    lends: [],
    for_others: "External Relationships' legal memorandum (12.4.8) needs who asked, the question, the facts, the laws, the place, the answer, how sure it is and the best argument against it, and writes this record too.",
    computed: {
      own_rules: "whether the business's own rules meet the law is an obligation assessment",
      "to_decide.decision": "the decision record names the opinion it rested on",
    },
    inputs: {
      missing: "With no lawyer, a reading by somebody else is written with `licensed_lawyer` false, and nothing that needs a lawyer goes ahead on it.",
      poor: "An answer that cites no law, or states no facts, is not an opinion; the question goes back.",
      changed: "A fact that turns out wrong, or a law that changes, asks the question again. The new answer names this one in `supersedes`.",
      taken_back: "An opinion its author withdraws stays as it was given, and the decisions that rested on it are looked at again.",
    },
  },
];

/** A draft that is not asked for here, and why. */
export type NotAsked = { readonly type: string; readonly why: string; readonly contents: readonly Content[] };

/** Drafts that fail the rule, or that a type which already exists can stand in for. */
export const REFUSED: readonly NotAsked[] = [
  {
    type: "regulatory-record",
    why: "It is a file of proof about other records, so it is a document drawn from them. The one fact it adds, how long proof is kept and under which rule, belongs on the control that leaves the proof, as one field.",
    contents: [{ activity: "11.2.2.1", at: 5 }],
  },
  {
    type: "raised-concern",
    why: "It is a fact and passes the rule, but no content of this register waits for it. It stays a draft.",
    contents: [],
  },
];

/** Drafts another function's draft owns. That function decides them, and this register waits. */
export const OWNED_ELSEWHERE: readonly (NotAsked & { readonly owner: string })[] = [
  { type: "advice-given", owner: "external-relationships", why: "The question put to an expert, what they stand to gain, what they said and what was done with it. Specified with their types; 11.3.2 of this function writes it too.",
    contents: [1, 2, 3, 4, 5, 6].map((at) => ({ activity: "11.3.2", at })) },
  { type: "legal-brief", owner: "external-relationships", why: "The days in a legal matter that cannot be missed. External Relationships puts it to a person: a record of its own, or fields of the legal matter. Both keep the days.",
    contents: [{ activity: "11.3.4", at: 4 }] },
  { type: "cost-estimate", owner: "assets", why: "What each piece of a repair costs, the range, and what the figure rests on.",
    contents: [0, 3, 4].map((at) => ({ activity: "11.3.3", at })) },
  { type: "message-receipt", owner: "human-capital", why: "Not needed for this. Human Capital gives training-record a pointer to the policy the person read (pull request 1769), and completed_on says which text was in force.",
    contents: [{ activity: "11.3.6", at: 5 }] },
];

/** A real choice between two ways, which a person makes. Torian took the recommended way of each. */
export type Choice = {
  readonly question: string; readonly ways: readonly [string, string]; readonly recommended: 0 | 1; readonly why: string; readonly contents: readonly Content[];
  /** The record type that holds these contents the recommended way, or null when a changed type holds them (CHANGES). */
  readonly holder: string | null;
};

export const CHOICES: readonly Choice[] = [
  {
    question: "How does a risk limit say which kind of risk it is for?",
    ways: ["Add the kind to each limit of the risk policy", "Add a record of what each part of the business can bear (unit-risk-tolerance)"],
    recommended: 0,
    why: "One field closes the gap. A business of one or a few people has no units to ask, and the record can still come when it has.",
    contents: [{ activity: "11.1.1.1", at: 2 }], holder: null,
  },
  {
    question: "Where is harm to a place written down when a repair plan starts?",
    ways: ["In the damage study, which opens with the harm and finds the cause later", "In a record of its own for each contaminated place (contaminated-site)"],
    recommended: 0,
    why: "The study holds what was harmed, where and how far it spread. A record for the place earns its keep only once a business owns polluted ground.",
    contents: [{ activity: "11.3.1", at: 0 }], holder: "damage-study",
  },
  {
    question: "Where is it written who may declare a crisis, who is told, and where the plan is kept?",
    ways: ["In one crisis arrangement for the whole business, which IT's draft owns (crisis-arrangement)", "In each continuity plan"],
    recommended: 0,
    why: "It is the same answer for every plan, so writing it in each one stores it many times.",
    contents: [2, 6, 7].map((at) => ({ activity: "11.4.2", at })), holder: "crisis-arrangement",
  },
];

/** A change to a record type this function has today, asked for by a document that cannot say what it must. */
export type Change = {
  readonly type: string; readonly asked_by: string; readonly change: string; readonly why: string;
  /** The fields it adds, and which of them a record must have, read as an asked-for type's are. */
  readonly fields: AskedFor["fields"]; readonly required: readonly string[];
  /** The contents of this register it lets a document hold. */
  readonly closes: readonly Content[];
};

export const CHANGES = {
  drills_of_an_emergency_plan: {
    type: "exercise", asked_by: "capabilities",
    change: "Add `emergency_plan`, and require either it or `plan`",
    fields: { "emergency_plan": [{ id: "emergency-plan" }, "The emergency plan the drill tests"] }, required: [], closes: [],
    why: "A fire drill tests the emergency plan of a place and not a continuity plan. The catalog says it with `at_least_one_of`, and the emergency-plan type is Capabilities'.",
  },
  a_policy_on_quality: {
    type: "policy", asked_by: "capabilities",
    change: "Add `quality` to the topics",
    fields: {}, required: [], closes: [],
    why: "The policy on how quality work is done can only be filed under `other` today, where nobody finds it by topic.",
  },
  what_an_audit_could_not_see: {
    type: "audit", asked_by: "it",
    change: "Add `limitations`: what was taken for granted, what could not be looked at, and how sure the assessors are",
    fields: {
      "limitations.taken_for_granted": ["texts", "What was taken as true and not checked"],
      "limitations.not_looked_at": ["texts", "What could not be looked at, and why"],
      "limitations.sureness": [{ one_of: ["high", "medium", "low"] }, "How sure the assessors are of what they found"],
    }, required: [], closes: [],
    why: "A reader cannot tell how far to trust a finding without it. With it, IT needs no record type of its own for a threat assessment.",
  },
  the_kind_of_risk_a_limit_is_for: {
    type: "policy", asked_by: "risk-and-compliance",
    change: "Add `kind` to each limit, in the words a risk's own category has",
    fields: {
      "limits[].kind": [{ one_of: ["legal", "regulatory", "political", "financial", "operational", "security", "privacy", "strategic", "reputational", "hazard"] }, "The kind of risk the limit is for. Left out when the limit holds for every kind, or is not about risk"],
    }, required: [], closes: [{ activity: "11.1.1.1", at: 2 }],
    why: "A limit's name is free text, so no rule can hold a risk against the limit for its kind.",
  },
  how_long_proof_is_kept: {
    type: "control", asked_by: "risk-and-compliance",
    change: "Add `evidence_kept_for` with the years and the rule that asks for them",
    fields: {
      "evidence_kept_for.years": ["years", "How many years the proof is kept"],
      "evidence_kept_for.rule": ["text", "The rule that asks for it, cited, or the obligation as a record route"],
    }, required: ["evidence_kept_for.years", "evidence_kept_for.rule"], closes: [{ activity: "11.2.2.1", at: 5 }],
    why: "It closes the one content that regulatory-record was drafted for.",
  },
} as const satisfies Readonly<Record<string, Change>>;
