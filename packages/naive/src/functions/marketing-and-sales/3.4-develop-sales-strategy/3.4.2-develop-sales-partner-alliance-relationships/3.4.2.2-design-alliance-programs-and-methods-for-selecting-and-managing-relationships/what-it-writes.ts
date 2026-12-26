// What 3.4.2.2 "Design alliance programs and methods for selecting and managing relationships" is to write. It is
// specified and not built: the element names the alliance program decision, and nothing opens it, so nobody is asked.
import { create } from "../../../../../engine/program/acts.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { E3_4_2_2 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const shops: Channel = { id: "test-shops", status: "active", name: "Test village shops", kind: "partner", medium: "a reseller", role: "Reaches test buyers who never order online", intermediaries: [{ name: "Test corner shop", kind: "retailer", does: ["sells", "stores"] }] };
const families: Segment = { id: "test-families", status: "active", name: "Test families", definition: "Households in the test town with a child under twelve", profile: { buying_behaviour: ["Buy on the way home from school"] } };
const jam: Product = { id: "test-jam", name: "Test jam", description: "A made-up jam for tests", status: "live" };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const inShops = { claim: "Test families buy on the way home from school, so a nearby shop reaches them.", kind: "for" as const, citations: [{ ref: "marketing/segments/test-families.json" }] };
const oneShop = { claim: "One shop sells for the business today.", kind: "context" as const, citations: [{ ref: "marketing/channels/test-shops.json" }] };
const twoShops = { ...oneShop, claim: "Two shops sell for the business today." };
const program: DecisionRecord = {
  id: "alliance-program", question: "How should the business choose the partners who sell Test jam, and work with them?", status: "open",
  candidates: [
    { id: "few-by-hand", label: "Take on a few partners, each chosen by the founder", why: "Each partner is judged on the buyers it reaches, gets a visit and a tasting kit, and promises one shelf. Few enough for one person to look after.", proposed_by: agent },
    { id: "open-to-all", label: "Let any partner join that meets written terms", why: "Every partner gets the same help and owes the same duties, and one that stops meeting the terms leaves. It grows faster and each partner gets less attention.", proposed_by: agent },
  ],
  reasons: [inShops, oneShop], provenance: { drafted_by: agent },
};

export const specification: Specification = {
  activity: E3_4_2_2,
  says: "Designing the partner program opens one decision for a person, with two or more ways to choose partners and work with them, what each side would give, and the reasons; it is kept with the business's decisions.",
  inputs: [
    input(Channel, ["kind", "status", "role", "intermediaries"], {
      missing: { answer: "stop", says: "A business that has chosen no channel has no partners to design a program for." },
      notGoodEnough: { answer: "stop", when: "no channel reaches buyers through a partner", says: "The program is only for selling through partners, so a business that sells direct is not asked." },
      changed: { answer: "start-again", says: "Other partners in the channel change the reasons, so the open question is brought up to date. If a person has decided, the decision stands and a new version waits beside it." },
      takenBack: { answer: "stop", says: "A partner channel that is retired needs no program." },
    }),
    input(Segment, ["name", "profile"], {
      missing: { answer: "go-on", says: "The ways to run a program can be compared without the segment. The reason about its buyers is left out." },
      notGoodEnough: { answer: "go-on", when: "the segment does not say how its buyers buy", says: "The reason about how they buy is left out, because it would be a guess." },
      changed: { answer: "start-again", says: "How buyers buy decides which partners suit, so the reasons of the open question are drafted again. A decision already taken stands, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A segment the business no longer pursues gives no reason, and the question stands." },
    }),
    input(Product, ["name", "description", "status"], {
      missing: { answer: "go-on", says: "The question is asked about whatever the business sells." },
      notGoodEnough: { answer: "go-on", when: "the product is still an idea", says: "The program can be agreed before the product is ready, and partners are only taken on later." },
      changed: { answer: "go-on", says: "A new name or description does not change how partners are chosen." },
      takenBack: { answer: "go-on", says: "The program covers whatever the business sells, so one product fewer does not end it." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["alliance-program"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "Always alliance-program, because the business has one partner program and asks this once." },
    question: { by: "code", from: ["product.name"], says: "One fixed question, with the product's name in it when there is one." },
    status: { by: "code", from: [], says: "Open. Only a person moves it on." },
    candidates: { by: "worker", from: ["channel.role", "channel.intermediaries[].kind", "channel.intermediaries[].does", "product.description"], says: "At least two ways to run the program. Each says how a partner is chosen, what it gets, what it owes and how it leaves." },
    reasons: { by: "worker", from: ["segment.name", "segment.profile.buying_behaviour", "channel.intermediaries"], says: "What speaks for or against partners here, each with the record it rests on." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  })],
  closes: [],
  example: {
    business: [rec(Channel, shops), rec(Segment, families), rec(Product, jam)],
    leaves: [rec(DecisionRecord, program)],
    missing: [
      { input: Channel, set: null },
      { input: Segment, set: null, leaves: [rec(DecisionRecord, { ...program, reasons: [oneShop] })] },
      { input: Product, set: null, leaves: [rec(DecisionRecord, { ...program, question: "How should the business choose the partners who sell for it, and work with them?" })] },
    ],
    notGoodEnough: [
      { input: Channel, set: { kind: "owned", intermediaries: [] } },
      { input: Segment, set: { profile: undefined }, leaves: [rec(DecisionRecord, { ...program, reasons: [oneShop] })] },
    ],
    changed: [{ input: Channel, set: { intermediaries: [{ name: "Test corner shop", kind: "retailer", does: ["sells", "stores"] }, { name: "Test farm shop", kind: "retailer", does: ["sells"] }] }, leaves: [rec(DecisionRecord, { ...program, reasons: [inShops, twoShops] })] }],
    takenBack: [{ input: Channel, set: { status: "retired" } }],
  },
};
