// The business each specified activity (silent-activities.ts) runs on, and every record it has to leave there, word for
// word. Each input is tried missing, not good enough, changed after a first run and taken back after one. Every record
// below is a test value.

import { addDays } from "../../platform/clock.ts";

export type Json = Readonly<Record<string, unknown>>;
/** Records by the file each is kept in. */
export type Files = Readonly<Record<string, Json>>;
export type State = "missing" | "poor" | "changed" | "takenBack";
/** One input in one state. */
export type Tried = {
  readonly input: string;
  readonly state: State;
  /** The state in words. */
  readonly when: string;
  /** What is put over the business, null for a file that is gone. A change and a taking back come after a first run. */
  readonly put: Readonly<Record<string, Json | null>>;
  /** Every record the activity has to have left, over what it left at first. */
  readonly leaves: Files;
  /** The record type somebody has to be asked for. */
  readonly asks?: string;
  /** Put over the business before the first run, which then leaves nothing. */
  readonly startsWith?: Files;
};
export type Case = {
  readonly business: Files;
  readonly leaves: Files;
  readonly tried: readonly Tried[];
  /** A second subject beside the first: what is put over the business, and what is left for it as well. Null where the business has only one. */
  readonly second: { readonly put: Files; readonly leaves: Files } | null;
};

export const TODAY = "2027-03-01";
/** The day of a second run, so a record that is worded again and dated again is found. */
export const LATER = addDays(TODAY, 1);
const soon = addDays(TODAY, 30), sooner = addDays(TODAY, 20), far = addDays(TODAY, 400), past = addDays(TODAY, -30);

const people = { venture: "test", mode: "team", people: [{ id: "person-a", name: "Test Person A", role: "founder" }, { id: "person-b", name: "Test Person B", role: "founder" }] };
const [personA] = people.people;
const duty = { id: "duty-1", title: "Test duty", kind: "report", authority: "Test Authority", basis: "Test rule 1", recurrence: "annual", due_date: soon, prep_days: 10, owner: "person-a", status: "upcoming" };
const bareGroup = { id: "group-1", party: "test-group", kind: "trade-group", status: "proposed" }, fee = { value: 500, currency: "USD" };
const noPurpose = { ...bareGroup, fee }, noFee = { ...bareGroup, purpose: "Test purpose" }, group = { ...noFee, fee };
const joined = { id: "join-group-1", question: "Join test-group?", status: "decided", answer: "join", options: ["join", "do not join"] };
const values = { values: [{ name: "Test value", meaning: "Test meaning", behaviours: ["Says when a test fails", "Runs a test twice"] }] };
const ethics = { id: "ethics-1", status: "approved", title: "Test ethics policy", topic: "ethics", purpose: "Test", scope: "Everyone", owner: "person-a", rules: [{ id: "r1", text: "Test rule" }], effective_from: past, review_date: far };
const grant = { id: "grant-1", from: "founder", to: "test-role", classes: ["test-class"], scope: "venture", may_redelegate: false, may_merge: false, expires: past };
const register = (...grants: readonly Json[]): Json => ({ register: "delegation", root: "founder", grants });
const risk = { id: "risk-1", title: "Test risk", cause: "Test cause", consequence: "Test consequence", category: "regulatory", owner: "person-a", likelihood: { low: 0.1, high: 0.2 }, impact: { low: 1, high: 2, currency: "USD", source: "finance/budget/test" }, treatment: "reduce", status: "open", review_date: soon };
const mark = { id: "mark-1", title: "Test mark", right_type: "trademark", status: "active", renewal_due: soon };
const licence = { id: "licence-1", title: "Test licence", counterparty: "test-party", contract_type: "licence", status: "issued", ends: soon };
const option = { id: "option-1", title: "Test option", counterparty: "test-party", contract_type: "option", status: "issued", option: { exercise_by: soon } };
const matter = { id: "matter-1", name: "Test dispute", matter_type: "dispute", status: "open", exposure: { value: 9000, currency: "USD" } };

const at = {
  people: "people/people.json", duty: "legal/obligations/duty-1.json", group: "relationships/partners/group-1.json",
  joined: "decisions/join-group-1.decision.json", values: "strategy/values.json", ethics: "legal/policies/ethics-1.json",
  delegation: "governance/delegation.json", risk: "legal/risks/risk-1.json", mark: "relationships/ip/mark-1.json",
  licence: "relationships/contracts/licence-1.json", option: "relationships/contracts/option-1.json", matter: "relationships/matters/matter-1.json",
};
/** The record type a file above holds, or null when it is none of them. A second subject is kept beside the first. */
export const typeAt = (file: string): string | null => {
  const types: Readonly<Record<string, string>> = {
    [at.people]: "people", "legal/obligations": "obligation", "relationships/partners": "partner", decisions: "decision-record", [at.values]: "values", "legal/policies": "policy",
    [at.delegation]: "delegation", "legal/risks": "risk", "relationships/ip": "ip-asset", "relationships/contracts": "contract", "relationships/matters": "legal-matter", "operations/requests": "request",
  };
  return types[file] ?? types[file.slice(0, file.lastIndexOf("/"))] ?? null;
};

const request = (from: string, wants: string, id: string, about: string, ...basis: readonly string[]): Files =>
  ({ [`operations/requests/${id}.json`]: { id, wants, about, from, basis, raised: TODAY, status: "requested" } });
const doNothing = (from: string, wants: string, id: string, ...basis: readonly string[]): Files =>
  request(from, wants, id, `Do nothing: ${basis[0]} no longer calls for this`, ...basis);
type Reason = { readonly kind: "for" | "against" | "context"; readonly claim: string };
const decision = (id: string, question: string, options: readonly string[], cites: string, ...reasons: readonly Reason[]): Files =>
  ({ [`decisions/${id}.decision.json`]: { id, question, options, reasons: reasons.map((r) => ({ ...r, citations: [{ ref: cites }], given_by: { kind: "agent", id: "external-relationships-agent" } })), status: "open" } });
const gone = (cites: string): Reason => ({ kind: "context", claim: `The ground for this question is gone: ${cites} no longer raises it. Withdraw it` });

const DUTY = "legal/obligations/duty-1", GROUP = "relationships/partners/group-1", JOINED = "decisions/join-group-1", VALUES = "strategy/values", DELEGATION = "governance/delegation";
const RISK = "legal/risks/risk-1", MARK = "relationships/ip/mark-1", LICENCE = "relationships/contracts/licence-1", OPTION = "relationships/contracts/option-1", MATTER = "relationships/matters/matter-1";

const whoLeads = (authority: string, ids: readonly string[], reason: Reason = { kind: "context", claim: `The duty duty-1 names ${authority}` }): Files =>
  decision("who-leads-duty-1", `Who leads the dealings with ${authority}?`, ids, DUTY, reason);
const join = (...reasons: readonly Reason[]): Files => decision("join-group-1", "Join test-group?", ["join", "do not join"], GROUP, ...reasons);
const purpose = (claim: string): Reason => ({ kind: "for", claim }), costs = (claim: string): Reason => ({ kind: "against", claim });
const agreement = request("12.2.3.3", "contract", "wants-contract--partner--group-1", "Draw up the membership agreement with test-group", JOINED);
const pay = (sum: string): Files => request("12.2.3.3", "payment", "wants-payment--partner--group-1", `Pay ${sum} to test-group for the membership`, JOINED, GROUP);
const noMembership = { ...doNothing("12.2.3.3", "contract", "wants-contract--partner--group-1", JOINED), ...doNothing("12.2.3.3", "payment", "wants-payment--partner--group-1", JOINED, GROUP) };
const adopt = (...rules: readonly string[]): Files => request("12.4.1", "policy", "wants-policy--policy--ethics", `Adopt an ethics policy whose rules are: ${rules.join("; ")}`, VALUES);
const noPolicy = doNothing("12.4.1", "policy", "wants-policy--policy--ethics", VALUES);
const renewGrant = (id: string, to: string): Files => request("12.4.2", "delegation", `wants-delegation--${past}--delegation--${id}`, `Renew or remove the grant from founder to ${to}, which ran out on ${past}`, DELEGATION);
const noGrant = doNothing("12.4.2", "delegation", `wants-delegation--${past}--delegation--grant-1`, DELEGATION);
const prevent = (cause: string): Files => request("12.4.3", "control", "wants-control--risk--risk-1", `Set up a check that prevents: ${cause}`, RISK);
const noControl = doNothing("12.4.3", "control", "wants-control--risk--risk-1", RISK);
const missed = { ...duty, status: "missed", due_date: past };
const putRight = (title: string): Files => request("12.4.4.1", "corrective-action", `wants-corrective-action--${past}--obligation--duty-1`, `Put right ${title}, owed to Test Authority and missed on ${past}`, DUTY);
const nothingToPutRight = doNothing("12.4.4.1", "corrective-action", `wants-corrective-action--${past}--obligation--duty-1`, DUTY);
const renewRight = (day: string): Files => request("12.4.6.1", "ip-asset", `wants-ip-asset--${day}--ip-asset--mark-1`, `Renew Test mark before ${day}`, MARK);
const noRenewal = doNothing("12.4.6.1", "ip-asset", `wants-ip-asset--${soon}--ip-asset--mark-1`, MARK);
const rules = (title: string): Files => request("12.4.6.2", "policy", "wants-policy--ip-asset--mark-1", `Say who may use ${title}, for what, and what is forbidden`, MARK);
const noRules = doNothing("12.4.6.2", "policy", "wants-policy--ip-asset--mark-1", MARK);
const renewLicence = (day: string): Files => request("12.4.6.3", "contract", `wants-contract--${day}--contract--licence-1`, `Renew Test licence or let it end on ${day}`, LICENCE);
const noLicence = doNothing("12.4.6.3", "contract", `wants-contract--${soon}--contract--licence-1`, LICENCE);
const takeUp = (day: string): Files => request("12.4.6.4", "contract", `wants-contract--${day}--contract--option-1`, `Take up Test option or let it lapse, by ${day}`, OPTION);
const noOption = doNothing("12.4.6.4", "contract", `wants-contract--${soon}--contract--option-1`, OPTION);
/** A day that moves is a request of its own, raised on the second run (EE-600). */
const raisedLater = (files: Files): Files => Object.fromEntries(Object.entries(files).map(([file, value]) => [file, { ...value, raised: LATER }]));
const resolve = (reason: Reason): Files => decision("resolve-matter-1", "How is Test dispute resolved?", ["settle", "defend", "do nothing"], MATTER, reason);
const couldCost = (sum: string): Reason => ({ kind: "context", claim: `It could cost ${sum}` });

/** The same subject under another id, in every file and value that names it. */
const again = (files: Files, from: string, to: string): Files => Object.fromEntries(Object.entries(JSON.parse(JSON.stringify(files).replaceAll(from, to)) as Files).filter(([f]) => f.includes(to)));

type Alone = Omit<Case, "second"> & { readonly subject?: string; readonly second?: Case["second"] };
/** A case whose second subject is the first under another id, unless it says what the second is. */
const of = ({ subject, second, ...c }: Alone): Case => {
  const twin = subject?.replace(/1$/, "2");
  return { ...c, second: second ?? (subject && twin ? { put: again(c.business, subject, twin), leaves: again(c.leaves, subject, twin) } : null) };
};
const missing = (input: string, file: string, asks?: string): Tried => ({ input, state: "missing", when: "there is none", put: { [file]: null }, leaves: {}, ...(asks ? { asks } : {}) });
const poor = (input: string, when: string, put: Files, leaves: Files = {}): Tried => ({ input, state: "poor", when, put, leaves });
const changed = (input: string, when: string, put: Files, leaves: Files): Tried => ({ input, state: "changed", when, put, leaves });
const takenBack = (input: string, when: string, put: Files, leaves: Files): Tried => ({ input, state: "takenBack", when, put, leaves });

export const CASES: Readonly<Record<string, Case>> = {
  "12.2.1.2": of({
    subject: "duty-1", business: { [at.people]: people, [at.duty]: duty }, leaves: whoLeads("Test Authority", ["person-a", "person-b"]),
    tried: [
      missing("obligation", at.duty),
      poor("obligation", "it does not apply", { [at.duty]: { ...duty, status: "not-applicable" } }),
      changed("obligation", "it names another authority", { [at.duty]: { ...duty, authority: "Second Authority" } }, whoLeads("Second Authority", ["person-a", "person-b"])),
      takenBack("obligation", "it no longer applies", { [at.duty]: { ...duty, status: "not-applicable" } }, whoLeads("Test Authority", ["person-a", "person-b"], gone(DUTY))),
      missing("people", at.people, "people"),
      poor("people", "one person is all there is", { [at.people]: { ...people, people: [personA] } }, whoLeads("Test Authority", ["person-a"])),
      changed("people", "a person joined", { [at.people]: { ...people, people: [...people.people, { id: "person-c", name: "Test Person C", role: "adviser" }] } }, whoLeads("Test Authority", ["person-a", "person-b", "person-c"])),
      takenBack("people", "a person left", { [at.people]: { ...people, people: [personA] } }, whoLeads("Test Authority", ["person-a"])),
    ],
  }),
  "12.2.3.1": of({
    subject: "group-1", business: { [at.group]: group }, leaves: join(purpose("Test purpose"), costs("It costs 500 USD")),
    tried: [
      missing("partner", at.group),
      poor("partner", "nobody said what it is for", { [at.group]: noPurpose }),
      poor("partner", "it is joined already", { [at.group]: { ...group, status: "active" } }),
      poor("partner", "it is a reseller", { [at.group]: { ...group, kind: "reseller" } }),
      poor("partner", "nobody stated its fee", { [at.group]: noFee }, join(purpose("Test purpose"))),
      changed("partner", "its fee and purpose are others", { [at.group]: { ...group, purpose: "Second purpose", fee: { value: 700, currency: "EUR" } } }, join(purpose("Second purpose"), costs("It costs 700 EUR"))),
      takenBack("partner", "it is retired", { [at.group]: { ...group, status: "retired" } }, join(gone(GROUP))),
    ],
  }),
  "12.2.3.3": of({
    subject: "group-1", business: { [at.group]: group, [at.joined]: joined }, leaves: { ...agreement, ...pay("500 USD") },
    tried: [
      missing("decision-record", at.joined),
      poor("decision-record", "it is still open", { [at.joined]: { ...joined, status: "open", answer: null } }),
      poor("decision-record", "the answer is no", { [at.joined]: { ...joined, answer: "do not join" } }),
      changed("decision-record", "the answer is now no", { [at.joined]: { ...joined, answer: "do not join" } }, noMembership),
      takenBack("decision-record", "it is withdrawn", { [at.joined]: { ...joined, status: "withdrawn", answer: null } }, noMembership),
      missing("partner", at.group, "partner"),
      poor("partner", "nobody stated its fee", { [at.group]: noFee }, agreement),
      changed("partner", "its fee is another", { [at.group]: { ...group, fee: { value: 700, currency: "EUR" } } }, pay("700 EUR")),
      takenBack("partner", "it is retired", { [at.group]: { ...group, status: "retired" } }, noMembership),
    ],
  }),
  "12.4.1": of({
    business: { [at.values]: values }, leaves: adopt("Says when a test fails", "Runs a test twice"),
    tried: [
      missing("values", at.values, "values"),
      poor("values", "no value states a behaviour", { [at.values]: { values: [{ name: "Test value", meaning: "Test meaning" }] } }),
      changed("values", "one states another behaviour", { [at.values]: { values: [{ name: "Test value", meaning: "Test meaning", behaviours: ["Reads the test first"] }] } }, adopt("Reads the test first")),
      takenBack("values", "none states a behaviour any more", { [at.values]: { values: [{ name: "Test value", meaning: "Test meaning" }] } }, noPolicy),
      // The first run already stands on a business with no policy, so what is missing is the finding itself.
      { input: "policy", state: "missing", when: "there is none", put: {}, leaves: adopt("Says when a test fails", "Runs a test twice") },
      poor("policy", "it is still a draft", { [at.ethics]: { ...ethics, status: "draft" } }, adopt("Says when a test fails", "Runs a test twice")),
      poor("policy", "the one in force is on something else", { [at.ethics]: { ...ethics, topic: "other" } }, adopt("Says when a test fails", "Runs a test twice")),
      changed("policy", "one is approved", { [at.ethics]: ethics }, noPolicy),
      { ...takenBack("policy", "the one in force is retired", { [at.ethics]: { ...ethics, status: "retired" } }, request("12.4.1", "policy", "wants-policy--policy--ethics", "Adopt an ethics policy whose rules are: Says when a test fails; Runs a test twice", VALUES)), startsWith: { [at.ethics]: ethics } },
    ],
  }),
  "12.4.2": of({
    business: { [at.delegation]: register(grant) }, leaves: renewGrant("grant-1", "test-role"),
    second: { put: { [at.delegation]: register(grant, { ...grant, id: "grant-2", to: "second-role" }) }, leaves: renewGrant("grant-2", "second-role") },
    tried: [
      missing("delegation", at.delegation, "delegation"),
      poor("delegation", "the grant still runs", { [at.delegation]: register({ ...grant, expires: far }) }),
      poor("delegation", "the grant ends today", { [at.delegation]: register({ ...grant, expires: TODAY }) }),
      poor("delegation", "the grant has no last day", { [at.delegation]: register({ ...grant, expires: null }) }),
      changed("delegation", "another role holds the grant", { [at.delegation]: register({ ...grant, to: "second-role" }) }, renewGrant("grant-1", "second-role")),
      changed("delegation", "the grant is renewed", { [at.delegation]: register({ ...grant, expires: far }) }, noGrant),
      takenBack("delegation", "the grant is removed", { [at.delegation]: register() }, noGrant),
    ],
  }),
  "12.4.3": of({
    subject: "risk-1", business: { [at.risk]: risk }, leaves: prevent("Test cause"),
    tried: [
      missing("risk", at.risk),
      poor("risk", "it is closed", { [at.risk]: { ...risk, status: "closed" } }),
      poor("risk", "it is accepted", { [at.risk]: { ...risk, treatment: "accept" } }),
      poor("risk", "it is insured", { [at.risk]: { ...risk, treatment: "transfer" } }),
      poor("risk", "it is of another kind", { [at.risk]: { ...risk, category: "strategic" } }),
      changed("risk", "it has another cause", { [at.risk]: { ...risk, cause: "Second cause" } }, prevent("Second cause")),
      takenBack("risk", "it is closed", { [at.risk]: { ...risk, status: "closed" } }, noControl),
    ],
  }),
  "12.4.4.1": of({
    subject: "duty-1", business: { [at.duty]: missed }, leaves: putRight("Test duty"),
    tried: [
      missing("obligation", at.duty),
      poor("obligation", "it was met", { [at.duty]: { ...missed, status: "met" } }),
      poor("obligation", "it is past its day and nobody said it was missed", { [at.duty]: { ...missed, status: "upcoming" } }),
      changed("obligation", "it has another title", { [at.duty]: { ...missed, title: "Second duty" } }, putRight("Second duty")),
      changed("obligation", "it is met", { [at.duty]: { ...missed, status: "met" } }, nothingToPutRight),
      takenBack("obligation", "it does not apply", { [at.duty]: { ...missed, status: "not-applicable" } }, nothingToPutRight),
    ],
  }),
  "12.4.6.1": of({
    subject: "mark-1", business: { [at.mark]: mark }, leaves: renewRight(soon),
    tried: [
      missing("ip-asset", at.mark),
      poor("ip-asset", "its renewal is far off", { [at.mark]: { ...mark, renewal_due: far } }),
      poor("ip-asset", "it is retired", { [at.mark]: { ...mark, status: "retired" } }),
      poor("ip-asset", "it has no renewal date", { [at.mark]: { id: mark.id, title: mark.title, right_type: mark.right_type, status: mark.status } }),
      changed("ip-asset", "it is due sooner", { [at.mark]: { ...mark, renewal_due: sooner } }, { ...noRenewal, ...raisedLater(renewRight(sooner)) }),
      changed("ip-asset", "it is renewed", { [at.mark]: { ...mark, renewal_due: far } }, noRenewal),
      takenBack("ip-asset", "it is retired", { [at.mark]: { ...mark, status: "retired" } }, noRenewal),
    ],
  }),
  "12.4.6.2": of({
    subject: "mark-1", business: { [at.mark]: mark }, leaves: rules("Test mark"),
    tried: [
      missing("ip-asset", at.mark),
      poor("ip-asset", "it is only proposed", { [at.mark]: { ...mark, status: "proposed" } }),
      poor("ip-asset", "its limits are stated", { [at.mark]: { ...mark, restrictions: [{ limit: "Test limit" }] } }),
      changed("ip-asset", "it has another title", { [at.mark]: { ...mark, title: "Second mark" } }, rules("Second mark")),
      changed("ip-asset", "its limits are stated", { [at.mark]: { ...mark, restrictions: [{ limit: "Test limit" }] } }, noRules),
      takenBack("ip-asset", "it is retired", { [at.mark]: { ...mark, status: "retired" } }, noRules),
    ],
  }),
  "12.4.6.3": of({
    subject: "licence-1", business: { [at.licence]: licence }, leaves: renewLicence(soon),
    tried: [
      missing("contract", at.licence),
      poor("contract", "it runs on", { [at.licence]: { ...licence, ends: far } }),
      poor("contract", "it is a lease", { [at.licence]: { ...licence, contract_type: "lease" } }),
      poor("contract", "it has no end date", { [at.licence]: { id: licence.id, title: licence.title, counterparty: licence.counterparty, contract_type: licence.contract_type, status: licence.status } }),
      changed("contract", "it ends sooner", { [at.licence]: { ...licence, ends: sooner } }, { ...noLicence, ...raisedLater(renewLicence(sooner)) }),
      takenBack("contract", "it is void", { [at.licence]: { ...licence, status: "void" } }, noLicence),
    ],
  }),
  "12.4.6.4": of({
    subject: "option-1", business: { [at.option]: option }, leaves: takeUp(soon),
    tried: [
      missing("contract", at.option),
      poor("contract", "it is taken up", { [at.option]: { ...option, option: { exercise_by: soon, exercised_on: past } } }),
      poor("contract", "it has lapsed", { [at.option]: { ...option, option: { exercise_by: past } } }),
      poor("contract", "it can be taken up for a long time yet", { [at.option]: { ...option, option: { exercise_by: far } } }),
      changed("contract", "it lapses sooner", { [at.option]: { ...option, option: { exercise_by: sooner } } }, { ...noOption, ...raisedLater(takeUp(sooner)) }),
      changed("contract", "it is taken up", { [at.option]: { ...option, option: { exercise_by: soon, exercised_on: TODAY } } }, noOption),
      takenBack("contract", "it is void", { [at.option]: { ...option, status: "void" } }, noOption),
    ],
  }),
  "12.4.7": of({
    subject: "matter-1", business: { [at.matter]: matter }, leaves: resolve(couldCost("9000 USD")),
    tried: [
      missing("legal-matter", at.matter),
      poor("legal-matter", "nobody stated what it could cost", { [at.matter]: { id: "matter-1", name: "Test dispute", matter_type: "dispute", status: "open" } }),
      poor("legal-matter", "it is closed", { [at.matter]: { ...matter, status: "closed" } }),
      poor("legal-matter", "it is no dispute", { [at.matter]: { ...matter, matter_type: "transaction" } }),
      changed("legal-matter", "it could cost more", { [at.matter]: { ...matter, exposure: { value: 12000, currency: "EUR" } } }, resolve(couldCost("12000 EUR"))),
      takenBack("legal-matter", "it is withdrawn", { [at.matter]: { ...matter, status: "withdrawn" } }, resolve(gone(MATTER))),
    ],
  }),
};
