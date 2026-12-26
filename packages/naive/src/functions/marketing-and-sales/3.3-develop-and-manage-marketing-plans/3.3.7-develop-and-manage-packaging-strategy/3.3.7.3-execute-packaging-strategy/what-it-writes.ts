// What 3.3.7.3 "Execute packaging strategy" is to write. It is specified and not built: the element names a request to carry
// the packaging on the product and no activity raises it, so a package a person chose reaches nobody who can make it.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E3_3_7_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const chosen: DecisionRecord = {
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", class: "public-commitment", status: "decided", decides: { record: "product", path: "products/test-soap.json" },
  candidates: [{ id: "gift-box", label: "Three bars in a plain printed box for Test gift buyers", proposed_by: by }, { id: "single-bar", label: "One bar in a paper band", proposed_by: by }],
  answer: "gift-box", decided_by: "Test Founder", decided_at: "2026-05-04T09:00:00Z",
};
const product: Product = { id: "test-soap", name: "Test soap", description: "A bar of test soap", status: "live" };
const ask: Request = {
  id: "wants-product-packaging-strategy-test-soap", wants: "product", from: "3.3.7.3", status: "requested", raised: "2026-05-05", about: "Carry the chosen package on Test soap: Three bars in a plain printed box for Test gift buyers.",
  basis: ["decision-record/packaging-strategy-test-soap", "product/test-soap"],
};
const keep = { id: "keep", label: "Keep three bars in a plain printed box for Test gift buyers", proposed_by: by }, find = { id: "find-cause", label: "Find out why the box was crushed before changing it", proposed_by: by };
const bar = "Carry the chosen package on Test soap: One bar in a paper band.";

export const specification: Specification = {
  activity: E3_3_7_3,
  says: "Once a person has chosen a new package, Products is asked to put it on the product, and that is kept as one request for each decision; an answer that keeps the package or first looks for a cause asks for nothing; the choice stays on the decision, and the product's own record is for Products to change.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "candidates", "decides"], {
      missing: { answer: "stop", says: "A business with nothing to package has no such decision, so nothing is asked for. It starts by itself when a person has chosen a package." },
      notGoodEnough: { answer: "stop", when: "no person has answered the decision yet, or the answer is keep or find-cause, the two fixed options of 3.3.7.4 that name no new package", says: "Only a person's yes to a new package sends one to be made. An open question is on the person's own list already, so no second reminder is sent, and this starts by itself when a new package is chosen." },
      changed: { answer: "start-again", says: "If a person changes the answer while the request is unanswered, the request is brought up to date, and when the new answer keeps the package it says that no change is wanted, because only a person withdraws a request. Once it has been answered it stays, and a new request is raised beside it." },
      takenBack: { answer: "stop", says: "A withdrawn decision asks for no package, so nothing is sent on." },
    }),
    input(Product, ["id", "name", "status"], {
      missing: { answer: "ask-its-maker", days: 7, says: "A person chose a package for this product, and the request is to change its record, so Products is asked for the record first." },
      notGoodEnough: { answer: "go-on", when: "the product is still being built", says: "That is the best time to ask, because the package can be ready when the product is." },
      changed: { answer: "start-again", says: "A new name is taken over into a request nobody has answered yet." },
      takenBack: { answer: "stop", says: "A retired product gets no new package." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["wants-product-"] }), Request, {
    id: { by: "code", from: ["decision-record.id"], says: "It starts with wants-product, then the id of the decision, so there is one for each packaging decision, and a change asked by 3.3.7.4 is a decision of its own." },
    wants: { by: "code", from: [], says: "Always the product, which Products owns." },
    from: { by: "code", from: [], says: "This activity's own number." },
    status: { by: "code", from: [], says: "It starts as requested. Only a person answers it." },
    raised: { by: "code", from: [], says: "The day it is raised." },
    basis: { by: "code", from: ["decision-record.id", "decision-record.decides.path", "product.id"], says: "The decision, whether it came from 3.3.7.1 or from a change in 3.3.7.4, and the product it is about." },
    about: { by: "code", from: ["decision-record.answer", "decision-record.candidates[].label", "product.name"], says: "The chosen option in the words the person said yes to, and the product it goes on. The answers keep and find-cause raise no request." },
  }, { fields: ["about"], until: "a person has answered the request", after: { beside: "The new request carries the same id with the day it is raised at the end, so the answered one stays as it was." } })],
  stillNeeds: [{ type: "inventory-item.pack", says: "The pack's size, material and how it opens, and which pack it replaces. The inventory item has no field for it yet." }],
  closes: ["The option chosen after testing, and the product it goes on"],
  example: {
    now: "2026-05-05T09:00:00Z",
    business: [rec(DecisionRecord, chosen), rec(Product, product)],
    leaves: [rec(Request, ask)],
    missing: [{ input: DecisionRecord, set: null }, { input: Product, set: null }],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "open", answer: undefined } },
      { input: DecisionRecord, set: { candidates: [keep, find], answer: "keep" } },
      { input: DecisionRecord, set: { candidates: [keep, find], answer: "find-cause" } },
      { input: Product, set: { status: "building" }, leaves: [rec(Request, ask)] },
    ],
    changed: [
      { input: DecisionRecord, set: { answer: "single-bar" }, leaves: [rec(Request, { ...ask, about: bar })] },
      { input: DecisionRecord, set: { candidates: [...chosen.candidates ?? [], keep], answer: "keep" }, leaves: [rec(Request, { ...ask, about: "Make no change to the package of Test soap: the answer is now to keep the one it has." })] },
      { input: Product, set: { name: "Test hand soap" }, leaves: [rec(Request, { ...ask, about: "Carry the chosen package on Test hand soap: Three bars in a plain printed box for Test gift buyers." })] },
    ],
    takenBack: [{ input: DecisionRecord, set: { status: "withdrawn" } }, { input: Product, set: { status: "retired" } }],
    answered: [{ record: Request, set: { status: "approved" }, then: { input: DecisionRecord, set: { answer: "single-bar" }, now: "2026-06-01T09:00:00Z", leaves: [rec(Request, { ...ask, id: `${ask.id}-2026-06-01`, raised: "2026-06-01", about: bar })] } }],
  },
};
