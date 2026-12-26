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
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", status: "decided", decides: { record: "product", path: "products/test-soap.json" },
  candidates: [{ id: "gift-box", label: "Three bars in a plain printed box", proposed_by: by }, { id: "single-bar", label: "One bar in a paper band", proposed_by: by }],
  answer: "gift-box", decided_by: "Test Founder", decided_at: "2026-05-04T09:00:00Z",
};
const product: Product = { id: "test-soap", name: "Test soap", description: "A bar of test soap", status: "live" };
const ask: Request = {
  id: "packaging-on-product-packaging-strategy-test-soap", wants: "product", from: "3.3.7.3", status: "requested", about: "Carry the chosen package on Test soap: three bars in a plain printed box.",
  basis: ["decision-record/packaging-strategy-test-soap", "product/test-soap"],
};

export const specification: Specification = {
  activity: E3_3_7_3,
  says: "Once a person has chosen a package, Products is asked to put it on the product, and that is kept as one request for each decision; the choice stays on the decision, and the product's own record is for Products to change.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "candidates", "decides"], {
      missing: { answer: "wait", days: 14, says: "Nothing can be carried out until a package has been put forward, so it waits for the decision and asks after 14 days." },
      notGoodEnough: { answer: "wait", days: 14, when: "no person has answered the decision yet", says: "Only a person's yes sends a package to be made, so it waits for the answer and reminds them after 14 days." },
      changed: { answer: "start-again", says: "If a person changes the answer while the request is unanswered, the request is brought up to date. Once it has been answered it stays, and a new request waits beside it." },
      takenBack: { answer: "stop", says: "A withdrawn decision asks for no package, so nothing is sent on." },
    }),
    input(Product, ["id", "name", "status"], {
      missing: { answer: "ask-its-maker", days: 7, says: "The request is to change the product's record, so Products is asked for the record first." },
      notGoodEnough: { answer: "go-on", when: "the product is still being built", says: "That is the best time to ask, because the package can be ready when the product is." },
      changed: { answer: "start-again", says: "A new name is taken over into a request nobody has answered yet." },
      takenBack: { answer: "stop", says: "A retired product gets no new package." },
    }),
  ],
  writes: [writes(create(Request, "id", { ids: ["packaging-on-product"] }), Request, {
    wants: { by: "code", from: [], says: "Always the product, which Products owns." },
    from: { by: "code", from: [], says: "This activity's own number." },
    status: { by: "code", from: [], says: "It starts as requested. Only a person answers it." },
    basis: { by: "code", from: ["decision-record.id", "decision-record.decides.path", "product.id"], says: "The decision, whether it came from 3.3.7.1 or from a change in 3.3.7.4, and the product it is about." },
    about: { by: "code", from: ["decision-record.answer", "decision-record.candidates[].label", "product.name"], says: "The chosen option in the words the person said yes to, and the product it goes on. An answer that keeps the package as it is raises no request." },
  })],
  stillNeeds: [{ type: "inventory-item.pack", says: "The pack's size, material and how it opens, and which pack it replaces. The inventory item has no field for it yet." }],
  closes: ["The option chosen after testing, and the product it goes on"],
  example: {
    business: [rec(DecisionRecord, chosen), rec(Product, product)],
    leaves: [rec(Request, ask)],
    missing: [{ input: DecisionRecord, set: null }, { input: Product, set: null }],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "open", answer: undefined, decided_by: undefined, decided_at: undefined } },
      { input: Product, set: { status: "building" }, leaves: [rec(Request, ask)] },
    ],
    changed: [{ input: DecisionRecord, set: { answer: "single-bar", decided_at: "2026-05-06T09:00:00Z" }, leaves: [rec(Request, { ...ask, about: "Carry the chosen package on Test soap: one bar in a paper band." })] }],
    takenBack: [{ input: DecisionRecord, set: { status: "withdrawn" } }, { input: Product, set: { status: "retired" } }],
  },
};
