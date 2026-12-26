// What 3.4.2.3 "Select alliances" is to write. It is specified and not built: the element names the relationship, a type
// that does not exist yet, so nobody is asked today which partner to take on.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E3_4_2_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const cornerShop: Partner = { id: "test-corner-shop", status: "proposed", party: "test-corner-shop", kind: "reseller", purpose: "Sell test jam to families near the test school" };
const farmShop: Partner = { id: "test-farm-shop", status: "proposed", party: "test-farm-shop", kind: "reseller", purpose: "Sell test jam to weekend visitors" };
const slowPay: Risk = { id: "test-late-payment", title: "The test farm shop pays late", cause: "It pays its suppliers once a season", consequence: "The business waits for money it needs for jars", category: "financial", owner: "test-founder", likelihood: { low: 0.2, high: 0.5 }, impact: { low: 100, high: 400, currency: "EUR", estimate: { basis: "Two unpaid test orders", by: "test-founder" } }, treatment: "reduce", treatment_plan: "Ask for half the money with each order", status: "open", review_date: "2026-09-01", related: ["relationships/partners/test-farm-shop"] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const program: DecisionRecord = { id: "alliance-program", question: "How should the business choose its test partners, and work with them?", status: "decided", answer: "Take on a few partners, each chosen by the founder for the buyers it reaches", provenance: { drafted_by: agent, approved_by: "test-founder", approved_at: "2026-05-01T09:00:00Z", phase: "beachhead", wording: "approved" } };

const candidate = (p: Partner, why: string) => ({ id: p.id, label: `Take on ${p.party}`, why, proposed_by: agent, evidence: [`relationships/partners/${p.id}.json`] });
const byProgram = { claim: "The partner program says a partner is chosen for the buyers it reaches.", kind: "context" as const, citations: [{ ref: "alliance-program" }] };
const paysLate = { claim: "Against test-farm-shop: it pays late. The answer to that is to ask for half the money with each order.", kind: "against" as const, citations: [{ ref: "legal/risks/test-late-payment.json" }] };
const paysUpFront = { ...paysLate, claim: "Against test-farm-shop: it pays late. The answer to that is to ask for all the money with each order." };
const choice: DecisionRecord = {
  id: "alliance-selection-reseller", question: "Which reseller should the business take on next?", status: "open",
  options: ["None of them for now"],
  candidates: [candidate(cornerShop, "It reaches families near the test school."), candidate(farmShop, "It reaches weekend visitors.")],
  reasons: [byProgram, paysLate], provenance: { drafted_by: agent },
};

export const specification: Specification = {
  activity: E3_4_2_3,
  says: "Selecting partners opens a decision for a person that names each candidate, what speaks for and against it, and the choice of none; who was chosen, by whom and why is then kept in that decision.",
  inputs: [
    input(Partner, ["party", "kind", "purpose", "status"], {
      missing: { answer: "wait", days: 14, says: "There is nobody to choose from until a candidate is put forward, so it waits and asks for one after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "a candidate does not say what the relationship would be for", says: "A person cannot weigh a bare name, so whoever put the candidate forward is asked." },
      changed: { answer: "start-again", says: "The candidates of a question that is still open are brought up to date. A choice already made stands, and a new version waits beside it." },
      takenBack: { answer: "stop", says: "With every candidate withdrawn there is nothing to choose. If only one is withdrawn, the others stay." },
    }),
    input(DecisionRecord, ["status", "answer"], {
      missing: { answer: "go-on", says: "Candidates can be weighed before the partner program is agreed. The reason that rests on it is left out, because there is no agreed way of choosing to point at." },
      notGoodEnough: { answer: "go-on", when: "the partner program is still an open question", says: "An open question is no rule, so nothing is said to rest on it." },
      changed: { answer: "start-again", says: "A new way of choosing changes how open candidates are weighed. A partner already chosen stays chosen, and a new version waits beside that choice." },
      takenBack: { answer: "go-on", says: "The candidates stand by themselves, and the reason that rested on the program is left out." },
    }),
    input(Risk, ["title", "treatment_plan", "related", "status"], {
      missing: { answer: "go-on", says: "No risk on record is no reason to hold the choice back. The question shows no reason against, and never says there is no risk." },
      notGoodEnough: { answer: "go-on", when: "the risk has no plan for handling it", says: "The risk is named, with the words that no answer to it is recorded." },
      changed: { answer: "start-again", says: "The reasons of an open question are drafted again. A choice already made stands, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A closed risk is no longer a reason against the candidate." },
    }),
  ],
  notYet: [{ input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "The candidates are the partner records that are still proposed. They are read here and never written." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["alliance-selection-"] }), DecisionRecord, {
    id: { by: "code", from: ["partner.kind"], says: "One question for each kind of partner being looked for." },
    question: { by: "code", from: ["partner.kind"], says: "One fixed question, with the kind of partner in it." },
    status: { by: "code", from: [], says: "Open. Only a person chooses a partner." },
    options: { by: "code", from: [], says: "Taking on none of them is always offered." },
    candidates: { by: "worker", from: ["partner.party", "partner.purpose", "partner.status"], says: "One for each proposed partner of that kind, with what it would bring. Code refuses a candidate that has no partner record." },
    reasons: { by: "worker", from: ["decision-record.answer", "risk.title", "risk.treatment_plan", "risk.related"], says: "How the agreed program says to choose, and each open risk that names a candidate with how it would be handled." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  })],
  stillNeeds: [{ type: "relationship", says: "What was looked at for each candidate, what it showed, where that came from and on what day; and once a person chooses, that the company is now a partner." }],
  closes: ["Which candidates were chosen and which turned down, by whom and why"],
  example: {
    business: [rec(Partner, cornerShop), rec(Partner, farmShop), rec(DecisionRecord, program), rec(Risk, slowPay)],
    leaves: [rec(DecisionRecord, choice)],
    missing: [
      { input: Partner, set: null },
      { input: DecisionRecord, set: null, leaves: [rec(DecisionRecord, { ...choice, reasons: [paysLate] })] },
      { input: Risk, set: null, leaves: [rec(DecisionRecord, { ...choice, reasons: [byProgram] })] },
    ],
    notGoodEnough: [
      { input: Partner, set: { purpose: undefined } },
      { input: DecisionRecord, set: { status: "open", answer: undefined, provenance: { drafted_by: agent } }, leaves: [rec(DecisionRecord, { ...choice, reasons: [paysLate] })] },
    ],
    changed: [{ input: Risk, set: { treatment_plan: "Ask for all the money with each order" }, leaves: [rec(DecisionRecord, { ...choice, reasons: [byProgram, paysUpFront] })] }],
    takenBack: [
      { input: Partner, set: { status: "retired" } },
      { input: Risk, set: { status: "closed" }, leaves: [rec(DecisionRecord, { ...choice, reasons: [byProgram] })] },
    ],
  },
};
