// What 3.4.2.3 "Select alliances" is to write. It is specified and not built: the element names the relationship, a type
// that does not exist yet, so nobody is asked today which partner to take on.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E3_4_2_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const shops: Channel = { id: "test-shops", status: "active", name: "Test village shops", kind: "partner" };
const cornerShop: Partner = { id: "test-corner-shop", status: "proposed", party: "test-corner-shop", kind: "reseller", purpose: "Sell test jam to families near the test school" };
const farmShop: Partner = { id: "test-farm-shop", status: "proposed", party: "test-farm-shop", kind: "reseller", purpose: "Sell test jam to weekend visitors" };
const bareName: Partner = { id: "test-market-hall", status: "proposed", party: "test-market-hall", kind: "reseller" };
const slowPay: Risk = { id: "test-late-payment", title: "The test farm shop pays late", cause: "It pays its suppliers once a season", consequence: "The business waits for money it needs for jars", category: "financial", owner: "test-founder", likelihood: { low: 0.2, high: 0.5 }, impact: { low: 100, high: 400, currency: "EUR", estimate: { basis: "Two unpaid test orders", by: "test-founder" } }, treatment: "reduce", treatment_plan: "Ask for half the money with each order", status: "open", review_date: "2026-09-01", related: ["relationships/partners/test-farm-shop"] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const FEW = "Take on a few partners, each chosen by the founder for the buyers it reaches", ANY = "Let any partner join that meets written terms";
/** The decision 3.4.2.2 opens, as a person has answered it: the answer is the id of the way they chose. */
const program: DecisionRecord = {
  id: "alliance-program", question: "How should the business choose the partners who sell for it, and work with them?", status: "decided", answer: "few-by-hand",
  candidates: [{ id: "few-by-hand", label: FEW, proposed_by: agent }, { id: "open-to-all", label: ANY, proposed_by: agent }], provenance: { drafted_by: agent, approved_by: "test-founder", approved_at: "2026-02-20T09:00:00Z", phase: "beachhead", wording: "approved" },
};

const candidate = (p: Partner, purpose = String(p.purpose)) => ({ id: p.id, label: `Take on ${p.party}`, why: `What it is for: ${purpose}.`, proposed_by: agent, evidence: [`relationships/partners/${p.id}.json`] });
const byProgram = (way: string) => ({ claim: `The partner program says: ${way}.`, kind: "context" as const, citations: [{ ref: "alliance-program" }] });
const paysLate = (plan: string) => ({ claim: `Against test-farm-shop: the test farm shop pays late. ${plan}`, kind: "against" as const, citations: [{ ref: "legal/risks/test-late-payment.json" }] });
const half = paysLate("The plan for it is to ask for half the money with each order.");
const choice: DecisionRecord = {
  id: "alliance-selection-reseller-1", question: "Which reseller should the business take on next?", status: "open",
  options: ["None of them for now"], candidates: [candidate(cornerShop), candidate(farmShop)], reasons: [byProgram(FEW), half], provenance: { drafted_by: agent },
};
const noProgram = rec(DecisionRecord, { ...choice, reasons: [half] }), noRisk = rec(DecisionRecord, { ...choice, reasons: [byProgram(FEW)] });
const FAIRS = "Sell test jam at the school fair";
/** The next question, for the one partner nobody was asked about in the first. */
const second: DecisionRecord = { ...choice, id: "alliance-selection-reseller-2", candidates: [candidate(bareName, FAIRS)], reasons: [byProgram(FEW)] };

export const specification: Specification = {
  activity: E3_4_2_3,
  says: "Selecting partners, in a business that sells through partners, opens a decision for a person that names each candidate, what speaks for and against it, and the choice of none; who was chosen, by whom and why is then kept in that decision.",
  inputs: [
    input(Channel, ["kind", "status"], {
      missing: { answer: "stop", says: "A business with no channel through partners may never want one, so nobody is asked about partners." },
      notGoodEnough: { answer: "stop", when: "no channel reaches buyers through a partner", says: "A business that sells direct has no partner to choose, and it is not asked for one." },
      changed: { answer: "go-on", says: "Only whether a partner channel stands matters here. A candidate is weighed by what its own record says." },
      takenBack: { answer: "stop", says: "A retired partner channel takes on nobody." },
    }),
    input(Partner, ["party", "kind", "purpose", "status"], {
      missing: { answer: "wait", days: 14, says: "The business has chosen to sell through partners and nobody is put forward yet, so it waits and asks for a candidate after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "a candidate does not say what the relationship would be for", says: "A person cannot weigh a bare name, so it is left out and the others are put to them. Only when no candidate says it, whoever put them forward is asked." },
      changed: { answer: "start-again", says: "The candidates of a question that is still open are brought up to date. A choice already made stands, and a partner put forward after it, even in the same month, gets a question of its own." },
      takenBack: { answer: "stop", says: "With every candidate withdrawn there is nothing to choose. If only one is withdrawn, the others stay." },
    }),
    input(DecisionRecord, ["status", "answer", "candidates"], {
      missing: { answer: "go-on", says: "Candidates can be weighed before the partner program is agreed. The reason that rests on it is left out, because there is no agreed way of choosing to point at." },
      notGoodEnough: { answer: "go-on", when: "the partner program is still an open question", says: "An open question is no rule, so nothing is said to rest on it." },
      changed: { answer: "start-again", says: "A new way of choosing changes how open candidates are weighed. A partner already chosen stays chosen." },
      takenBack: { answer: "go-on", says: "The candidates stand by themselves, and the reason that rested on the program is left out." },
    }),
    input(Risk, ["title", "treatment_plan", "related", "status"], {
      missing: { answer: "go-on", says: "No risk on record is no reason to hold the choice back. The question shows no reason against, and never says there is no risk." },
      notGoodEnough: { answer: "go-on", when: "the risk has no plan for handling it", says: "The risk is named, with the words that no plan for it is on record." },
      changed: { answer: "start-again", says: "The reasons of an open question are drafted again. A choice already made stands." },
      takenBack: { answer: "go-on", says: "A closed risk is no longer a reason against the candidate." },
    }),
  ],
  notYet: [{ input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "The candidates are the partner records that are still proposed and would sell with the business: a partner, an alliance or a reseller. They are read here and never written." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["alliance-selection-"] }), DecisionRecord, {
    id: { by: "code", from: ["partner.kind"], says: "The kind of partner and the next number, so the first question for resellers ends in 1 and the one after it in 2. While one for that kind is open or put off, no second one is opened." },
    question: { by: "code", from: ["partner.kind"], says: "One fixed question, with the kind of partner in it." },
    status: { by: "code", from: [], says: "Open. Only a person chooses a partner." },
    options: { by: "code", from: [], says: "Taking on none of them is always offered, so one candidate is still a choice." },
    candidates: { by: "worker", from: ["partner.party", "partner.purpose"], says: "One for each proposed partner of that kind that says what it is for and was in no earlier question a person has answered. Code refuses a candidate that has no partner record." },
    reasons: { by: "worker", from: ["decision-record.candidates[].label", "risk.title", "risk.treatment_plan", "risk.related[]"], says: "How the agreed program says to choose, in the words of the way a person picked: code finds it by the id in the answer, and shows the model an answer in plain words as it stands. Then each open risk that names a candidate with how it would be handled." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  }, { fields: ["candidates", "reasons"], until: "a person has chosen", after: { nothing: "The choice stands. A question of its own, with the next number in its id, is opened only for a candidate nobody has been asked about yet." } })],
  stillNeeds: [{ type: "relationship", says: "What was looked at for each candidate, what it showed, where that came from and on what day; and once a person chooses, that the company is now a partner." }],
  closes: ["Which candidates were chosen and which turned down, by whom and why"],
  example: {
    business: [rec(Channel, shops), rec(Partner, cornerShop), rec(Partner, farmShop), rec(Partner, bareName), rec(DecisionRecord, program), rec(Risk, slowPay)],
    leaves: [rec(DecisionRecord, choice)],
    missing: [
      { input: Channel, set: null },
      { input: Partner, set: null },
      { input: DecisionRecord, set: null, leaves: [noProgram] },
      { input: Risk, set: null, leaves: [noRisk] },
    ],
    notGoodEnough: [
      { input: Channel, set: { kind: "owned" } },
      { input: Partner, set: { purpose: undefined } },
      { input: DecisionRecord, set: { status: "open", answer: undefined }, leaves: [noProgram] },
      { input: Risk, set: { treatment_plan: undefined }, leaves: [rec(DecisionRecord, { ...choice, reasons: [byProgram(FEW), paysLate("No plan for it is on record.")] })] },
    ],
    changed: [
      { input: Channel, set: { status: "proposed" }, leaves: [rec(DecisionRecord, choice)] },
      { input: Partner, set: { purpose: FAIRS }, leaves: [rec(DecisionRecord, { ...choice, candidates: [cornerShop, farmShop, bareName].map((p) => candidate(p, FAIRS)) })] },
      { input: DecisionRecord, set: { answer: "open-to-all" }, leaves: [rec(DecisionRecord, { ...choice, reasons: [byProgram(ANY), half] })] },
      { input: Risk, set: { treatment_plan: "Ask for all the money with each order" }, leaves: [rec(DecisionRecord, { ...choice, reasons: [byProgram(FEW), paysLate("The plan for it is to ask for all the money with each order.")] })] },
    ],
    takenBack: [
      { input: Channel, set: { status: "retired" } },
      { input: Partner, set: { status: "retired" } },
      { input: DecisionRecord, set: { status: "withdrawn" }, leaves: [noProgram] },
      { input: Risk, set: { status: "closed" }, leaves: [noRisk] },
    ],
    answered: [
      { record: DecisionRecord, set: { status: "decided", answer: "test-corner-shop" }, then: { input: Risk, set: { treatment_plan: "Ask for all the money with each order" }, leaves: [] } },
      { record: DecisionRecord, set: { status: "decided", answer: "test-corner-shop" }, then: { input: Partner, set: { purpose: FAIRS }, now: "2026-03-20T09:00:00Z", leaves: [rec(DecisionRecord, second)] } },
    ],
  },
};
