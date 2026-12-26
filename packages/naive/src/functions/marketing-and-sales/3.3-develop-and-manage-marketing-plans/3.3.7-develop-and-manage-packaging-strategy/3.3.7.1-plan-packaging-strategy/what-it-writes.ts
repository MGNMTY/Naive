// What 3.3.7.1 "Plan packaging strategy" is to write. It is specified and not built: the element names the packaging strategy
// decision and no activity opens it. It opens the question and its options, and 3.3.7.2 adds the reasons the tests give.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { E3_3_7_1 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const product: Product = { id: "test-soap", name: "Test soap", description: "A bar of test soap", status: "live" };
const wrapping: ServiceOffer = { id: "test-wrapping", name: "Test gift wrapping", outcome: "The soap arrives ready to give", includes: ["test ribbon"], price_model: "fixed", product: "test-soap", status: "offered" };
const pricing: ValidationPricing = { venture: "test-business", product: "test-soap", model: "one-time", buyer: "test gift buyers", points: [{ name: "Test gift box", amount: 14, cost: 6, currency: "USD" }], evidence: [] };
const givers: Segment = { id: "test-gift-buyers", name: "Test gift buyers", definition: "People who buy test soap for someone else", status: "active" };
const brand: MarketingBrand = { version: "1", venture: "test-business", name: "Test brand", associations: [{ id: "test-plain", statement: "Plain and made by hand", kind: "difference" }] };
const list: PriceList = { id: "test-prices", name: "Test prices", status: "draft", currency: "USD", lines: [{ id: "test-gift-box", name: "Test gift box", product: "test-soap", price: { value: 14, currency: "USD" }, includes: ["three bars", "test ribbon"] }] };

const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const box = { id: "gift-box", label: "Three bars in a plain printed box for Test gift buyers", why: "They buy for someone else, a box is ready to give, and it sells for more than it costs to make.", proposed_by: by };
const single = { id: "single-bar", label: "One bar in a paper band", why: "It costs least and keeps the look plain and made by hand.", proposed_by: by };
const parts = [{ part: "three bars", role: "main-draw", why: "The soap is what they came for" }, { part: "test ribbon", role: "supporting", why: "It makes the box a gift" }];
const patchOf = (value: unknown) => [{ file: "sales/price-lists/test-prices.json", field: "packages", value }];
const boxOnList = { ...box, patch: patchOf([{ line: "test-gift-box", segment: "test-gift-buyers", parts, presentation: "A plain printed box with a ribbon" }]) };
const open: DecisionRecord = {
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", class: "public-commitment", status: "open",
  decides: { record: "product", path: "products/test-soap.json" }, candidates: [boxOnList, single],
};
const forUnknown = { ...box, label: "Three bars in a plain printed box, sold as a gift", patch: patchOf([{ line: "test-gift-box", parts, presentation: "A plain printed box with a ribbon" }]) };
const noRibbon = [{ part: "three bars", role: "main-draw", why: "The soap is what they came for" }];

export const specification: Specification = {
  activity: E3_3_7_1,
  says: "Planning the packaging puts one question for each product to a person, how it is packaged and for whom, and keeps it as a decision whose options say what is in each package, why, and how it is presented; the price list changes only when a person picks one.",
  inputs: [
    input(Product, ["id", "name", "description", "status"], {
      missing: { answer: "wait", days: 14, says: "There is nothing to package until a product exists, so it waits for one and asks for it after 14 days." },
      notGoodEnough: { answer: "stop", when: "the product is still only an idea", says: "A package for something that may never be made is wasted work. It starts when the product is being built." },
      changed: { answer: "start-again", says: "While the question is open its options are drawn up again. Once a person has answered it the answer stays, and 3.3.7.4 asks about a change." },
      takenBack: { answer: "stop", says: "A retired product needs no package." },
    }),
    input(ServiceOffer, ["id", "includes", "product", "status"], {
      missing: { answer: "go-on", says: "Many products have no service sold beside them, so the options hold goods alone." },
      notGoodEnough: { answer: "go-on", when: "the offer names no product", says: "It cannot be tied to this product, so it is left out of the packages." },
      changed: { answer: "start-again", says: "A service that includes something else can change what an open option holds." },
      takenBack: { answer: "go-on", says: "A retired service is left out of the packages, and the goods still need one." },
    }),
    input(ValidationPricing, ["points", "buyer"], {
      missing: { answer: "go-on", says: "The options can still be named and tested. None of them claims that it earns more than it costs." },
      notGoodEnough: { answer: "go-on", when: "a price point has no cost beside it", says: "The option stays, and says nothing about whether it pays." },
      changed: { answer: "start-again", says: "A new cost can make an open option not worth offering, so the options are looked at again." },
      takenBack: { answer: "go-on", says: "The options stand as ideas, without a claim about money." },
    }),
    input(Segment, ["id", "name", "definition", "status"], {
      missing: { answer: "go-on", says: "The options say what the package is for and name no group, so a person sees that the buyer is not settled." },
      notGoodEnough: { answer: "go-on", when: "the segment is still proposed", says: "An option may be aimed at a group nobody has agreed yet, because a person reads it before anything is made." },
      changed: { answer: "start-again", says: "A group defined another way may want another package, so open options are drawn up again." },
      takenBack: { answer: "go-on", says: "No option is aimed at a group the business has given up." },
    }),
    input(MarketingBrand, ["associations", "marks"], {
      missing: { answer: "go-on", says: "What goes in a package does not hang on the brand. How it looks is left as plain as it can be." },
      notGoodEnough: { answer: "go-on", when: "the brand does not say what it should be known for", says: "The look of each option rests on the product alone." },
      changed: { answer: "start-again", says: "A new look for the business changes how an open option is presented." },
      takenBack: { answer: "go-on", says: "The options stand, without a claim that they fit the brand." },
    }),
    input(PriceList, ["id", "status", "lines"], {
      missing: { answer: "go-on", says: "Each option still says in words what it holds and for whom. It carries no change to a list, because there is none to change." },
      notGoodEnough: { answer: "go-on", when: "no line on the list sells the package an option describes", says: "A package can only be written against a line that has a price, so that option stays in words." },
      changed: { answer: "start-again", says: "The change an open option carries has to fit the lines as they are now. A list a person approved is changed only by their yes to the option." },
      takenBack: { answer: "go-on", says: "The options stay in words, and carry no change to a list that is retired." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["packaging-strategy"] }), DecisionRecord, {
    question: { by: "code", from: ["product.name"], says: "One question for each product, in fixed words that name it." },
    class: { by: "code", from: [], says: "Always public-commitment, the class the view holds this work to." },
    status: { by: "code", from: [], says: "It opens as open. Only a person settles it." },
    decides: { by: "code", from: ["product.id"], says: "The product it is about, so 3.3.7.3 knows what the package goes on." },
    candidates: {
      by: "worker",
      from: ["product.description", "service-offer.includes", "validation-pricing.points[].amount", "validation-pricing.points[].cost", "segment.id", "segment.name", "segment.definition", "marketing-brand.associations[].statement", "price-list.id", "price-list.lines[].id", "price-list.lines[].includes"],
      says: "Each way to package it: what it is, why, and, when the price list has a line for it, whom that package is for, the part each piece plays and how it is presented. Code refuses a line, a part or a segment that does not exist.",
    },
  })],
  closes: [
    "Which buyers each package is for",
    "The part that makes people buy, and the parts sold apart or cut, each with the reason",
    "How each package is presented, from a printed box to a page",
    "The choice made and the options turned down, with why",
  ],
  example: {
    business: [rec(Product, product), rec(ServiceOffer, wrapping), rec(ValidationPricing, pricing), rec(Segment, givers), rec(MarketingBrand, brand), rec(PriceList, list)],
    leaves: [rec(DecisionRecord, open)],
    missing: [
      { input: Product, set: null },
      { input: ServiceOffer, set: null, leaves: [rec(DecisionRecord, { ...open, candidates: [{ ...boxOnList, patch: patchOf([{ line: "test-gift-box", segment: "test-gift-buyers", parts: noRibbon, presentation: "A plain printed box" }]) }, single] })] },
      { input: ValidationPricing, set: null, leaves: [rec(DecisionRecord, { ...open, candidates: [{ ...boxOnList, why: "They buy for someone else, and a box is ready to give." }, { ...single, why: "It keeps the look plain and made by hand." }] })] },
      { input: Segment, set: null, leaves: [rec(DecisionRecord, { ...open, candidates: [{ ...forUnknown, why: "A box is ready to give, and it sells for more than it costs to make." }, single] })] },
      { input: MarketingBrand, set: null, leaves: [rec(DecisionRecord, { ...open, candidates: [boxOnList, { ...single, why: "It costs least." }] })] },
      { input: PriceList, set: null, leaves: [rec(DecisionRecord, { ...open, candidates: [box, single] })] },
    ],
    notGoodEnough: [{ input: Product, set: { status: "idea" } }],
    changed: [{ input: Segment, set: { name: "Test hosts", definition: "People who bring test soap when they visit" }, leaves: [
      rec(DecisionRecord, { ...open, candidates: [{ ...boxOnList, label: "Three bars in a plain printed box for Test hosts", why: "They bring it when they visit, a box is ready to give, and it sells for more than it costs to make." }, single] }),
    ] }],
    takenBack: [{ input: Product, set: { status: "retired" } }],
  },
};
