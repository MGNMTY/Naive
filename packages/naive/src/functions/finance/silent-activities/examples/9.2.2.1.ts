// 9.2.2.1: a customer whose registration number is not on record, so a bill to them would not be valid. Finance asks the
// owner of the party record for it. The one price list and the one service are in order.
import type { RecordHandle } from "../../../../records/record-type.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const LACKS = "Which customers and items cannot be billed yet, and what each lacks";
const NUMBER = "a tax or registration number", NAME = "a registered name", TWO = "one price";
const line = (value: number, unit?: string) => ({ id: "test-fitting-line", name: "Test fitting", offer: "test-fitting", price: { value, currency: "USD" }, ...(unit ? { unit } : {}) });
const business: readonly Rec[] = [
  rec(Customer, { id: "test-buyer", name: "Test Buyer", party: "test-buyer-org" }),
  rec(Party, { id: "test-buyer-org", kind: "organization", name: "Test Buyer", legal_name: "Test Buyer LLC", country: "US" }),
  rec(PriceList, { id: "test-prices", name: "Test prices", status: "approved", currency: "USD", valid_from: "2026-01-01", valid_to: "2026-12-31", lines: [line(120, "visit")] }),
  rec(ServiceOffer, { id: "test-fitting", name: "Test fitting", outcome: "The test benches stand level", includes: ["One visit"], price_model: "fixed", price: 120, currency: "USD", status: "offered" }),
];
const asks = (wanted: RecordHandle, thing: RecordHandle, id: string, about: string, ...basis: readonly string[]): Rec => rec(Request, { id: requestIdFor(wanted, { type: thing, id: id }), wants: wanted.id, about, from: "9.2.2.1", basis: [...basis], raised: "2026-03-02", status: "requested" });
const party = (about: string): Rec => asks(Party, Customer, "test-buyer", about, "customer/test-buyer", "party/test-buyer-org");
const first = party(`Test Buyer cannot be billed yet. The party record lacks ${NUMBER}.`), both = `Test Buyer cannot be billed yet. The party record lacks ${NAME} and ${NUMBER}.`;
const noParty = { leaves: [asks(Party, Customer, "test-buyer", both, "customer/test-buyer")], says: { [LACKS]: { "test-buyer": [NAME, NUMBER] } } };
const prices = (about: string): Rec => asks(PriceList, PriceList, "test-prices", about, "price-list/test-prices", "service-offer/test-fitting");
const twoPrices = (list: number, offer: number) => ({ leaves: [first, prices(`Test fitting has two prices, ${list} USD on the price list Test prices and ${offer} USD on the service offer. Say which one holds.`)], says: { [LACKS]: { "test-buyer": [NUMBER], "test-fitting": [TWO] } } });
const renamed = { set: { name: "Test Buyer Group" }, then: { leaves: [party(`Test Buyer Group cannot be billed yet. The party record lacks ${NUMBER}.`)], says: { [LACKS]: { "test-buyer": [NUMBER] } } } };
const same = { leaves: [first], says: { [LACKS]: { "test-buyer": [NUMBER] } } };

export const example: Example = {
  business,
  then: same,
  missing: [{ input: Customer, set: null }, { input: Party, set: null, then: noParty }, { input: PriceList, set: null }, { input: ServiceOffer, set: null, then: same }],
  notGoodEnough: [
    { input: Customer, set: { party: undefined }, when: "the customer names no party", then: { leaves: [asks(Customer, Customer, "test-buyer", "Test Buyer cannot be billed yet. The customer record does not say which party it is.", "customer/test-buyer")], says: { [LACKS]: { "test-buyer": ["a party"] } } } },
    { input: Party, set: { legal_name: undefined }, when: "the registered name is not held", then: { leaves: [party(both)], says: { [LACKS]: { "test-buyer": [NAME, NUMBER] } } } },
    { input: PriceList, set: { lines: [line(120)] }, when: "a line does not say what one of it is", then: { leaves: [first, prices("Test fitting cannot be billed yet. Its line on the price list Test prices lacks a unit.")], says: { [LACKS]: { "test-buyer": [NUMBER], "test-fitting": ["a unit"] } } } },
    { input: ServiceOffer, set: { price: null }, when: "an offer sold at a fixed price has none", then: { leaves: [first, asks(ServiceOffer, ServiceOffer, "test-fitting", "Test fitting cannot be billed yet. It is sold at a fixed price and the service offer holds none.", "service-offer/test-fitting")], says: { [LACKS]: { "test-buyer": [NUMBER], "test-fitting": ["a price"] } } } },
  ],
  changed: [
    { input: Customer, ...renamed },
    { input: Party, set: { identifiers: [{ scheme: "test-register", value: "TR-0042" }] }, then: { leaves: [party("Test Buyer now has all that a bill needs, so this request can be withdrawn.")], says: { [LACKS]: {} } } },
    { input: PriceList, set: { lines: [line(150, "visit")] }, then: twoPrices(150, 120) },
    { input: ServiceOffer, set: { price: 140 }, then: twoPrices(120, 140) },
  ],
  takenBack: [
    { input: Customer, set: null },
    { input: Party, set: null, then: noParty },
    { input: PriceList, set: { status: "retired" }, then: { leaves: [first, prices("The price list Test prices was taken back and none replaces it. Say which price holds for Test fitting.")], says: { [LACKS]: { "test-buyer": [NUMBER], "test-fitting": ["a price in force"] } } } },
    { input: ServiceOffer, set: { status: "retired" }, then: { leaves: [first, prices("Take Test fitting off the price list Test prices, because the service is no longer sold.")], says: { [LACKS]: { "test-buyer": [NUMBER] } } } },
  ],
  // The person who approved the request saw which record it is about, and that has not changed.
  answered: [{ record: Request, set: { status: "approved" }, input: Customer, change: renamed.set, leaves: [] }],
};
