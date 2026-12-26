// What 3.4.2.2 "Design alliance programs and methods for selecting and managing relationships" is to write. It is
// specified and not built: the element names the alliance program decision, and nothing opens it, so nobody is asked.
import { create } from "../../../../../engine/program/acts.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { E3_4_2_2 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const cornerShop = { name: "Test corner shop", kind: "retailer" as const, does: ["sells" as const, "stores" as const] }, farmShop = { name: "Test farm shop", kind: "retailer" as const, does: ["sells" as const] };
const shops: Channel = { id: "test-shops", status: "active", name: "Test village shops", kind: "partner", medium: "a reseller", role: "Reaches test buyers who never order online", intermediaries: [cornerShop] };
const families: Segment = { id: "test-families", status: "active", name: "Test families", definition: "Households in the test town with a child under twelve", profile: { buying_behaviour: ["Buy on the way home from school"] } };
const jam: Product = { id: "test-jam", name: "Test jam", description: "A made-up jam for tests", status: "live" };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const because = (claim: string, kind: "for" | "context", ref: string) => ({ claim, kind, citations: [{ ref }] });
const buysNearby = (when: string) => because(`Test families ${when}, so a nearby shop reaches them.`, "for", "marketing/segments/test-families.json");
const inShops = buysNearby("buy on the way home from school");
const oneShop = because("Test corner shop sells and stores for the business today.", "context", "marketing/channels/test-shops.json");
const twoShops = because("Test corner shop sells and stores for the business today, and Test farm shop sells for it.", "context", "marketing/channels/test-shops.json");
/** The two ways to run the program. `gets` is what a chosen partner is given. */
const ways = (gets: string): DecisionRecord["candidates"] => [
  { id: "few-by-hand", label: "Take on a few partners, each chosen by the founder for the buyers it reaches", why: `Each one gets ${gets} and promises one shelf in return. It is ended by either side with a month's notice. The partners stay few enough for one person to look after.`, proposed_by: agent },
  { id: "open-to-all", label: "Let any partner join that meets written terms", why: "Every partner gets the same help and owes the same duties, and one that stops meeting the terms leaves. More partners can join, and each gets less attention.", proposed_by: agent },
];
const program: DecisionRecord = {
  id: "alliance-program", question: "How should the business choose the partners who sell for it, and work with them?", status: "open",
  candidates: ways("a visit and a sample of Test jam"), reasons: [inShops, oneShop], provenance: { drafted_by: agent },
};
const noBuyers = rec(DecisionRecord, { ...program, reasons: [oneShop] }), noProduct = rec(DecisionRecord, { ...program, candidates: ways("a visit") });

export const specification: Specification = {
  activity: E3_4_2_2,
  says: "Designing the partner program opens one decision for a person, with two or more ways to choose partners and work with them, what each side would give, and the reasons; it is kept with the business's decisions.",
  inputs: [
    input(Channel, ["kind", "status", "role", "intermediaries"], {
      missing: { answer: "stop", says: "A business that has chosen no channel has no partners to design a program for, and it may never want any." },
      notGoodEnough: { answer: "stop", when: "no channel reaches buyers through a partner", says: "The program is only for selling through partners, so a business that sells direct is not asked." },
      changed: { answer: "start-again", says: "Other partners in the channel change the reasons, so the open question is brought up to date. Once a person has decided, the program covers whoever sells for the business, so the decision stands." },
      takenBack: { answer: "stop", says: "A partner channel that is retired needs no program." },
    }),
    input(Segment, ["name", "status", "profile"], {
      missing: { answer: "go-on", says: "The ways to run a program can be compared without the segment. The reason about its buyers is left out." },
      notGoodEnough: { answer: "go-on", when: "the segment does not say how its buyers buy", says: "The reason about how they buy is left out, because it would be a guess." },
      changed: { answer: "start-again", says: "How buyers buy is a reason for or against partners, so the reasons of the open question are drafted again. A decision already taken stands." },
      takenBack: { answer: "go-on", says: "A segment the business no longer pursues gives no reason, and the question stands." },
    }),
    input(Product, ["name", "description", "status"], {
      missing: { answer: "go-on", says: "The business may sell a service, so the choices name nothing a partner could be sent." },
      notGoodEnough: { answer: "go-on", when: "the product is still an idea", says: "There is nothing to send a partner yet, so the choices do not name it, and the program can be agreed before it is ready." },
      changed: { answer: "start-again", says: "A new name or description is put in the choices of a question that is still open. A decision already taken stands." },
      takenBack: { answer: "go-on", says: "The program covers whatever the business sells, so a retired product is left out of the choices and the question stands." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["alliance-program"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "Always alliance-program, because the business has one partner program and asks this once. 3.4.2.3 reads the answer." },
    question: { by: "code", from: [], says: "Always the same question." },
    status: { by: "code", from: [], says: "Open. Only a person moves it on." },
    candidates: { by: "worker", from: ["channel.role", "channel.intermediaries[].kind", "channel.intermediaries[].does", "product.name", "product.description"], says: "At least two ways to run the program. Each says how a partner is chosen, what it gets, what it owes and how it leaves." },
    reasons: { by: "worker", from: ["segment.name", "segment.profile.buying_behaviour[]", "channel.intermediaries[].name", "channel.intermediaries[].does"], says: "What speaks for or against partners here, each with the record it rests on." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  }, { fields: ["candidates", "reasons"], until: "a person has decided", after: { nothing: "The answer is a rule for choosing any partner, so one more shop, another product or another habit of buyers does not undo it. A person can reopen it." } })],
  closes: [],
  example: {
    business: [rec(Channel, shops), rec(Segment, families), rec(Product, jam)],
    leaves: [rec(DecisionRecord, program)],
    missing: [
      { input: Channel, set: null },
      { input: Segment, set: null, leaves: [noBuyers] },
      { input: Product, set: null, leaves: [noProduct] },
    ],
    notGoodEnough: [
      { input: Channel, set: { kind: "owned", intermediaries: [] } },
      { input: Segment, set: { profile: undefined }, leaves: [noBuyers] },
      { input: Product, set: { status: "idea" }, leaves: [noProduct] },
    ],
    changed: [
      { input: Channel, set: { intermediaries: [cornerShop, farmShop] }, leaves: [rec(DecisionRecord, { ...program, reasons: [inShops, twoShops] })] },
      { input: Segment, set: { profile: { buying_behaviour: ["Buy at the village shop on Saturdays"] } }, leaves: [rec(DecisionRecord, { ...program, reasons: [buysNearby("buy at the village shop on Saturdays"), oneShop] })] },
      { input: Product, set: { name: "Test honey", description: "A made-up honey for tests" }, leaves: [rec(DecisionRecord, { ...program, candidates: ways("a visit and a sample of Test honey") })] },
    ],
    takenBack: [
      { input: Channel, set: { status: "retired" } },
      { input: Segment, set: { status: "retired" }, leaves: [noBuyers] },
      { input: Product, set: { status: "retired" }, leaves: [noProduct] },
    ],
    answered: [{ record: DecisionRecord, set: { status: "decided", answer: "Take on a few partners, each chosen by the founder for the buyers it reaches" }, then: { input: Channel, set: { intermediaries: [cornerShop, farmShop] }, leaves: [] } }],
  },
};
