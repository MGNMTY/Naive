// What 3.3.7.1 "Plan packaging strategy" writes. It drafts the question of how to package a product and its options,
// and 3.3.7.2 adds the tests and opens it to a person.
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
const wrapping: ServiceOffer = { id: "test-wrapping", name: "Test gift wrapping", outcome: "The soap arrives ready to give", includes: ["test ribbon", "test card"], price_model: "fixed", product: "test-soap", status: "offered" };
const point = (name: string, amount: number, cost?: number) => ({ name, amount, currency: "USD", ...(cost === undefined ? {} : { cost }) });
const pricing: ValidationPricing = { venture: "test-business", product: "test-soap", model: "one-time", buyer: "test gift buyers", points: [point("Test gift box", 14, 6), point("Test single bar", 5, 2)], evidence: [] };
const givers: Segment = { id: "test-gift-buyers", name: "Test gift buyers", definition: "People who buy test soap for someone else", status: "active" };
const brand: MarketingBrand = { version: "1", venture: "test-business", name: "Test brand", associations: [{ id: "test-plain", statement: "Plain and made by hand", kind: "difference" }] };
const boxLine = (bars: string): PriceList["lines"] => [{ id: "test-gift-box", name: "Test gift box", product: "test-soap", price: { value: 14, currency: "USD" }, includes: [bars] }, teaLine];
// Another product's package, already on the list. Its own question settled it, so nothing here may touch it.
const teaLine: PriceList["lines"][number] = { id: "test-tea-tin", name: "Test tea in a tin", product: "test-tea", price: { value: 9, currency: "USD" }, includes: ["test tea"] };
type Package = NonNullable<PriceList["packages"]>[number];
const tea: Package = { line: "test-tea-tin", parts: [{ part: "test tea", role: "main-draw", why: "The tea is what they came for" }], presentation: "A plain test tin" };
const blueTea: Package = { ...tea, presentation: "A blue test tin" };
const list: PriceList = { id: "test-prices", name: "Test prices", status: "draft", currency: "USD", lines: boxLine("three bars"), packages: [tea] };

const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const box = { id: "gift-box", label: "Three bars in a plain printed box for Test gift buyers", why: "They buy for someone else, a box is ready to give, and it sells for more than it costs to make.", proposed_by: by };
const single = { id: "single-bar", label: "One bar in a paper band", why: "It costs least and keeps the look plain and made by hand.", proposed_by: by };
const bars = { part: "three bars", role: "main-draw", why: "The soap is what they came for" };
const parts = [bars, { part: "test ribbon", role: "supporting", why: "It makes the box a gift" }, { part: "test card", role: "left-out", why: "The ribbon alone makes it a gift" }];
/** A yes puts the whole of `packages` in place of what is there, so an option carries every other package as it stands. */
const patchOf = (more: object, others: readonly Package[] = [tea]) => [{ file: "sales/price-lists/test-prices.json", field: "packages", value: [...others, { line: "test-gift-box", segment: "test-gift-buyers", parts, presentation: "A plain printed box with a ribbon", ...more }] }];
const boxOnList = { ...box, patch: patchOf({}) };
const drafted: DecisionRecord = {
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", class: "public-commitment", status: "deferred",
  decides: { record: "product", path: "products/test-soap.json" }, candidates: [boxOnList, single],
};
const of = (...candidates: NonNullable<DecisionRecord["candidates"]>) => [rec(DecisionRecord, { ...drafted, candidates })];
const noService = of({ ...box, why: "They buy for someone else, and it sells for more than it costs to make.", patch: patchOf({ parts: [bars], presentation: "A plain printed box" }) }, single);
const noMoney = of({ ...boxOnList, why: "They buy for someone else, and a box is ready to give." }, { ...single, why: "It keeps the look plain and made by hand." });
const noGroup = of({ ...box, label: "Three bars in a plain printed box, sold as a gift", why: "A box is ready to give, and it sells for more than it costs to make.", patch: patchOf({ segment: undefined }) }, single);
const noBrand = of(boxOnList, { ...single, why: "It costs least." });
const noList = of(box, single);
const hosts = { name: "Test hosts", definition: "People who bring test soap when they visit" };
const forHosts = of({ ...boxOnList, label: "Three bars in a plain printed box for Test hosts", why: "They bring it when they visit, a box is ready to give, and it sells for more than it costs to make." }, single);

export const specification: Specification = {
  activity: E3_3_7_1,
  says: "Planning the packaging drafts one question for each product, how it is packaged and for whom, and keeps it as a decision whose options say what is in each package, why, and how it is presented; it is put to a person once 3.3.7.2 has added what the tests showed, and the price list changes only when a person picks an option.",
  inputs: [
    input(Product, ["id", "name", "description", "status"], {
      missing: { answer: "stop", says: "A business that sells only its work has no product to package, so nothing is asked for. A run after a product is added has something to do." },
      notGoodEnough: { answer: "stop", when: "the product is still only an idea", says: "A package for something that may never be made is wasted work. It starts when the product is being built." },
      changed: { answer: "start-again", says: "Until 3.3.7.2 opens the question, it and its options are drawn up again. Once a person has answered it the answer stays. Whether to change a package in use is asked by 3.3.7.4, when customers report trouble." },
      takenBack: { answer: "stop", says: "A retired product needs no package." },
    }),
    input(ServiceOffer, ["id", "outcome", "includes", "product", "status"], {
      missing: { answer: "go-on", says: "Many products have no service sold beside them, so the options hold goods alone." },
      notGoodEnough: { answer: "go-on", when: "the offer names no product", says: "It cannot be tied to this product, so it is left out of the packages." },
      changed: { answer: "start-again", says: "A service that includes something else can change what an option holds, so the options are drawn up again until the question is opened." },
      takenBack: { answer: "go-on", says: "A retired service is left out of the packages, and the goods still need one." },
    }),
    input(ValidationPricing, ["points"], {
      missing: { answer: "go-on", says: "The options can still be named and tested. None of them says what it costs or whether it pays." },
      notGoodEnough: { answer: "go-on", when: "a price point has no cost beside it", says: "The option stays, and says nothing about cost or whether it pays." },
      changed: { answer: "start-again", says: "A new cost can make an option not worth offering, so the options are looked at again until the question is opened." },
      takenBack: { answer: "go-on", says: "With the prices and costs removed, the options stand without a claim about money." },
    }),
    input(Segment, ["id", "name", "definition", "status"], {
      missing: { answer: "go-on", says: "The options say what the package is for and name no group, so a person sees that the buyer is not settled." },
      notGoodEnough: { answer: "go-on", when: "the segment is still proposed", says: "An option may be aimed at a group nobody has agreed yet, because a person reads it before anything is made." },
      changed: { answer: "start-again", says: "A group defined another way may want another package, so the options are drawn up again until the question is opened." },
      takenBack: { answer: "go-on", says: "Until the question is opened, no option is aimed at a group the business has given up." },
    }),
    input(MarketingBrand, ["associations"], {
      missing: { answer: "go-on", says: "What goes in a package does not hang on the brand. How it looks is left as plain as it can be." },
      notGoodEnough: { answer: "go-on", when: "the brand does not say what it should be known for", says: "The look of each option rests on the product alone." },
      changed: { answer: "start-again", says: "A new look for the business changes how an option is presented, so the options are drawn up again until the question is opened." },
      takenBack: { answer: "go-on", says: "The options stand, without a claim that they fit the brand." },
    }),
    input(PriceList, ["id", "status", "lines", "packages"], {
      missing: { answer: "go-on", says: "Each option still says in words what it holds and for whom. It carries no change to a list, because there is none to change." },
      notGoodEnough: { answer: "go-on", when: "no line on the list sells the package an option describes", says: "A package can only be written against a line that has a price, so that option stays in words." },
      changed: { answer: "start-again", says: "The change an option carries has to fit the lines and the other packages as they are now, so it is brought up to date until a person has answered, also once the question is open. A list a person approved is changed only by their yes to the option." },
      takenBack: { answer: "go-on", says: "The options stay in words, and carry no change to a list that is retired." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["packaging-strategy"] }), DecisionRecord, {
    id: { by: "code", from: ["product.id"], says: "One for each product. A later change to a package in use is asked under an id of its own, by 3.3.7.4." },
    question: { by: "code", from: ["product.name"], says: "One question for each product, in fixed words that name it." },
    class: { by: "code", from: [], says: "Always public-commitment, the class the view holds this work to." },
    status: { by: "code", from: [], says: "It starts as deferred, so nobody is asked before the tests are in. 3.3.7.2 owns it from there and moves it to open, and only a person settles it." },
    decides: { by: "code", from: ["product.id"], says: "The product it is about, which says what the package goes on." },
    candidates: {
      by: "worker",
      from: ["product.description", "service-offer.outcome", "service-offer.includes", "validation-pricing.points[].amount", "validation-pricing.points[].cost", "segment.id", "segment.name", "segment.definition", "marketing-brand.associations[].statement", "price-list.id", "price-list.lines[].id", "price-list.lines[].includes", "price-list.packages[].line"],
      says: "At least two ways to package it: what each is, why, and, when the price list has a line for it, whom that package is for, the part each piece plays, the pieces left out, and how it is presented. A yes replaces all the packages on the list, so code puts into the option every package that is there now, unchanged, with only this line's own added or replaced. Code refuses a line, a part or a segment that does not exist.",
    },
  }, { fields: ["question", "candidates"], until: "3.3.7.2 has added what the tests showed and opened the question; from then until a person has answered, only the change an option carries to the price list is brought up to date", after: { nothing: "The options are what the tests were held on and what the person chose from, so they stand. A change to a package in use is a question of its own, which 3.3.7.4 puts." } })],
  closes: [
    "Which buyers each package is for",
    "The part that makes people buy, and the parts sold apart or cut, each with the reason",
    "How each package is presented, from a printed box to a page",
  ],
  example: {
    business: [rec(Product, product), rec(ServiceOffer, wrapping), rec(ValidationPricing, pricing), rec(Segment, givers), rec(MarketingBrand, brand), rec(PriceList, list)],
    leaves: [rec(DecisionRecord, drafted)],
    missing: [
      { input: Product, set: null },
      { input: ServiceOffer, set: null, leaves: noService },
      { input: ValidationPricing, set: null, leaves: noMoney },
      { input: Segment, set: null, leaves: noGroup },
      { input: MarketingBrand, set: null, leaves: noBrand },
      { input: PriceList, set: null, leaves: noList },
    ],
    notGoodEnough: [
      { input: Product, set: { status: "idea" } },
      { input: ServiceOffer, set: { product: undefined }, leaves: noService },
      { input: ValidationPricing, set: { points: [point("Test gift box", 14), point("Test single bar", 5)] }, leaves: noMoney },
      { input: Segment, set: { status: "proposed" }, leaves: [rec(DecisionRecord, drafted)] },
      { input: MarketingBrand, set: { associations: undefined }, leaves: noBrand },
      { input: PriceList, set: { lines: [{ id: "test-soap", name: "Test soap", product: "test-soap", price: { value: 5, currency: "USD" } }, teaLine] }, leaves: noList },
    ],
    changed: [
      { input: Product, set: { name: "Test hand soap" }, leaves: [rec(DecisionRecord, { ...drafted, question: "How should Test hand soap be packaged, and for whom?" })] },
      { input: ServiceOffer, set: { includes: ["test paper wrap"] }, leaves: of({ ...box, patch: patchOf({ parts: [bars, { part: "test paper wrap", role: "supporting", why: "It makes the box a gift" }], presentation: "A plain printed box in a paper wrap" }) }, single) },
      { input: ValidationPricing, set: { points: [point("Test gift box", 14, 15), point("Test single bar", 5, 2)] }, leaves: of({ ...boxOnList, why: "They buy for someone else, and a box is ready to give. It costs more to make than it sells for." }, single) },
      { input: Segment, set: hosts, leaves: forHosts },
      { input: MarketingBrand, set: { associations: [{ id: "test-bright", statement: "Bright and playful", kind: "difference" }] }, leaves: of({ ...box, label: "Three bars in a bright printed box for Test gift buyers", patch: patchOf({ presentation: "A bright printed box with a ribbon" }) }, { ...single, why: "It costs least." }) },
      { input: PriceList, set: { lines: boxLine("four bars") }, leaves: of({ ...box, label: "Four bars in a plain printed box for Test gift buyers", patch: patchOf({ parts: [{ ...bars, part: "four bars" }, ...parts.slice(1)] }) }, single) },
      // The list has another tea package now, and an old one for the gift box: the first is carried along, the second replaced.
      { input: PriceList, set: { packages: [blueTea, { line: "test-gift-box", presentation: "A paper bag" }] }, leaves: of({ ...box, patch: patchOf({}, [blueTea]) }, single) },
    ],
    takenBack: [
      { input: Product, set: { status: "retired" } },
      { input: ServiceOffer, set: { status: "retired" }, leaves: noService },
      { input: ValidationPricing, set: null, leaves: noMoney },
      { input: Segment, set: { status: "retired" }, leaves: noGroup },
      { input: MarketingBrand, set: null, leaves: noBrand },
      { input: PriceList, set: { status: "retired" }, leaves: noList },
    ],
    answered: [{ record: DecisionRecord, set: { status: "decided", answer: "gift-box", decided_by: "Test Founder", decided_at: "2026-05-04T09:00:00Z" }, then: { input: Segment, set: hosts, now: "2026-05-11T09:00:00Z", leaves: [] } },
      // Opened by 3.3.7.2 and not answered yet: the options stand, and the change one carries still follows the list.
      { record: DecisionRecord, set: { status: "open" }, then: { input: PriceList, set: { packages: [blueTea] }, now: "2026-05-05T09:00:00Z", leaves: [rec(DecisionRecord, { ...drafted, status: "open", candidates: [{ ...box, patch: patchOf({}, [blueTea]) }, single] })] } },
    ],
  },
};
