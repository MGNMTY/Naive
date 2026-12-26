// What 3.5.3.7 "Develop solution and delivery approach" is to write. It is specified and not built: the element still
// writes nothing, so an offer the business lacks is never asked for. The approach itself waits for its own record type.
import { create } from "../../../../../engine/program/acts.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { E3_5_3_7 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02",
  qualification: { pain: "Its test supplier stops in June", metrics: "Bread on the table every school day" },
};
const weekly: ServiceOffer = { id: "test-weekly-box", name: "Test weekly box", outcome: "A box of bread at the door once a week", includes: ["One delivery a week"], price_model: "subscription", status: "offered" };
const bread: Product = { id: "test-bread", name: "Test bread", description: "Bread baked each morning", status: "live" };
const early: ProductCapability = { id: "test-early-delivery", name: "Test delivery before 7:00", product: "test-bread", kind: "capability", parent: "test-delivery", owner: "test-delivery-agent", status: "live" };

const basis = ["opportunity/test-school-bread", "service-offer/test-weekly-box", "product/test-bread", "product-capability/test-early-delivery"];
const without = (type: string): string[] => basis.filter((b) => !b.startsWith(`${type}/`));
const daily = "An offer of bread delivered every school day, for the test school.", nearest = "The nearest one we have, Test weekly box, delivers once a week.", built = "It can be built on Test bread and Test delivery before 7:00.";
const ask: Request = { id: "offer-for-test-school-bread", wants: "service-offer", about: `${daily} ${nearest} ${built}`, from: "3.5.3.7", basis, raised: "2026-03-05", status: "requested" };

export const specification: Specification = {
  activity: E3_5_3_7,
  says: "Working out how we would serve one buyer raises a request for a new service offer when none we have covers what the buyer wants to achieve, and the request says what the offer must do, which offer comes nearest and what it can be built on; when an offer already covers it, nothing is written.",
  inputs: [
    input(Opportunity, ["id", "title", "qualification", "pipeline_stage"], {
      missing: { answer: "stop", says: "With no sale on record there is no buyer to work out a solution for." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, when: "nothing says what the buyer wants to achieve", says: "An offer can only be asked for once we know what it has to do, so whoever works the sale is asked." },
      changed: { answer: "start-again", says: "What the buyer wants may now be met, or need something else, so a request nobody has answered is brought up to date. An answered one stays, and a new one is raised beside it." },
      takenBack: { answer: "stop", says: "Nobody should build an offer for a sale that is lost." },
    }),
    input(ServiceOffer, ["id", "name", "includes", "excludes", "status"], {
      missing: { answer: "go-on", says: "Having no offer at all is the plainest reason to ask for one, so the request is raised and says so." },
      notGoodEnough: { answer: "go-on", when: "the nearest offer is still a draft", says: "It cannot be sold yet, so the request names it and asks for it to be finished." },
      changed: { answer: "start-again", says: "An offer that now covers the buyer makes the request needless, and one that comes nearer changes what is asked." },
      takenBack: { answer: "go-on", says: "A retired offer cannot be sold, so it is treated as if it were not there." },
    }),
    input(Product, ["id", "name", "status"], {
      missing: { answer: "go-on", says: "What the buyer needs is still clear, so the request is raised without naming a product to build on." },
      notGoodEnough: { answer: "go-on", when: "the product is not live yet", says: "The request says that the product is still to come, so its owner can judge the date." },
      changed: { answer: "go-on", says: "The need is the buyer's and does not move when the product does. Its new state is read on the product." },
      takenBack: { answer: "go-on", says: "A retired product is left out, since nothing new can be built on it." },
    }),
    input(ProductCapability, ["id", "name", "status"], {
      missing: { answer: "go-on", says: "Few businesses list what their product can do, so the request is raised without it." },
      notGoodEnough: { answer: "go-on", when: "the capability is still being built", says: "The request says that it is not live yet, because the offer would depend on it." },
      changed: { answer: "go-on", says: "The need is the buyer's and stays the same. The capability's new state is read on the capability." },
      takenBack: { answer: "go-on", says: "A retired capability is left out, since an offer cannot rest on it." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["offer-for"] }), Request, {
    wants: { by: "code", from: [], says: "Always a service offer. What the product itself lacks is asked for when the buyer's requirements are refined (3.5.3.2), and people are asked for in 3.5.3.8." },
    about: { by: "worker", from: ["opportunity.qualification.pain", "opportunity.qualification.metrics", "service-offer.name", "service-offer.includes", "product.name", "product-capability.name"], says: "What the offer must do for this buyer, which offer comes nearest and where it falls short, and what it can be built on." },
    from: { by: "code", from: [], says: "This activity." },
    basis: { by: "code", from: ["opportunity.id", "service-offer.id", "product.id", "product-capability.id"], says: "The records the request rests on." },
    raised: { by: "code", from: [], says: "The day it is raised." },
    status: { by: "code", from: [], says: "Requested. The owner of service offers answers it." },
  })],
  stillNeeds: [{ type: "service-solution", says: "The approach and why it suits this job, the activities in order with their length and what each waits on, and what the customer will receive and approve." }],
  closes: [],
  example: {
    business: [rec(Opportunity, sale), rec(ServiceOffer, weekly), rec(Product, bread), rec(ProductCapability, early)],
    leaves: [rec(Request, ask)],
    missing: [
      { input: Opportunity, set: null },
      { input: ServiceOffer, set: null, leaves: [rec(Request, { ...ask, about: `${daily} We have no offer yet. ${built}`, basis: without("service-offer") })] },
      { input: Product, set: null, leaves: [rec(Request, { ...ask, about: `${daily} ${nearest} It can be built on Test delivery before 7:00.`, basis: without("product") })] },
      { input: ProductCapability, set: null, leaves: [rec(Request, { ...ask, about: `${daily} ${nearest} It can be built on Test bread.`, basis: without("product-capability") })] },
    ],
    notGoodEnough: [
      { input: Opportunity, set: { qualification: undefined } },
      { input: ServiceOffer, set: { status: "draft" }, leaves: [rec(Request, { ...ask, about: `${daily} The nearest one, Test weekly box, is still a draft and delivers once a week. ${built}` })] },
    ],
    changed: [{ input: Opportunity, set: { qualification: { pain: "Its test supplier stops in June", metrics: "Bread on the table three days a week" } }, leaves: [rec(Request, { ...ask, about: `An offer of bread delivered three days a week, for the test school. ${nearest} ${built}` })] }],
    takenBack: [{ input: Opportunity, set: { pipeline_stage: "lost" } }],
  },
};
