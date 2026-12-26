// What 3.4.2.12 "Communicate planning information to customer teams" is to write. It is specified and not built,
// so nothing shows which customer was told what. Whom to tell at the customer is kept on the customer account; what this
// activity fills there is in record-types-to-come/customer-account.ts.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { TradeCalendarDocument } from "../../../../shared/owed.ts";
import { E3_4_2_12 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const harvest: Campaign = { id: "trade-test-harvest", name: "Test harvest shelf", kind: "trade-program", status: "active", starts: "2026-09-21", ends: "2026-10-18", owner: "test-founder", channels: ["test-email"], trade_terms: { open_to: { customers: ["test-corner-shop"] } } };
const shop: Customer = { id: "test-corner-shop", name: "Test corner shop", party: "test-corner-shop" };

const told: Interaction = { id: "trade-notice-trade-test-harvest-test-corner-shop-2026-09-21-2026-10-18", happened_at: "2026-08-25T09:00:00Z", kind: "message", direction: "outbound", about: "The Test harvest shelf runs from 2026-09-21 to 2026-10-18", customer: "test-corner-shop", party: "test-corner-shop", campaign: "trade-test-harvest", channel: "test-email", by: "test-founder" };
const toldAgain: Interaction = { ...told, id: "trade-notice-trade-test-harvest-test-corner-shop-2026-09-28-2026-10-18", happened_at: "2026-09-01T09:00:00Z", about: "The Test harvest shelf runs from 2026-09-28 to 2026-10-18" };

export const specification: Specification = {
  activity: E3_4_2_12,
  says: "Telling a customer's team about a coming promotion leaves one line for each message that went out: what it was about, to which customer, and, as the person who sent it says, by whom and on which channel; it is kept with the business's exchanges.",
  inputs: [
    input(Campaign, ["id", "name", "status", "starts", "ends", "trade_terms"], {
      missing: { answer: "stop", says: "A business that runs no trade program has no customer team to tell, and may never have one. The first program starts it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "no trade program that names a customer has been started by a person and has its days", says: "A customer plans its shelves on what it is told, so nobody is asked to send anything until the program is agreed and has its days. When only some programs are not ready, they are left out and the others go on." },
      changed: { answer: "start-again", says: "When the days move, each customer already told has to be told again, and that message gets a line of its own. The line of the first message stays as it was sent." },
      takenBack: { answer: "stop", says: "Nobody is invited to a cancelled promotion." },
    }),
    input(Customer, ["party"], {
      missing: { answer: "ask-its-maker", days: 7, says: "The program names a customer the business has no record of, so whoever wrote the program is asked who it is." },
      notGoodEnough: { answer: "go-on", when: "the customer record does not name its party", says: "The line still says which customer was told. It names no organization." },
      changed: { answer: "go-on", says: "A later change to the customer's record does not change what was sent or to whom." },
      takenBack: { answer: "ask-its-maker", days: 7, says: "A customer record that was withdrawn looks the same as one that was never there, and the program still names the customer, so whoever wrote the program is asked." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "The customers told are the ones the trade program names under who it is open to. Which organization each is comes from the customer record, a read the design narrows to the relationship and the customer account once the relationship type exists." },
    { input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "The customer record is read for who the customer is." },
    { input: TradeCalendarDocument, meanwhile: "The days are read from the trade programs themselves, which the calendar is drawn from." },
  ],
  writes: [writes(create(Interaction, "id", { ids: ["trade-notice-"] }), Interaction, {
    id: { by: "code", from: ["campaign.id", "campaign.trade_terms.open_to.customers", "campaign.starts", "campaign.ends"], says: "It starts with trade-notice, then the program, the customer and the days it was told, so new days make a new line." },
    happened_at: { by: "code", from: [], says: "The moment a person is asked to say it went out. A person cannot give the hour itself yet, because the runner keeps no record that lacks a field its schema needs. Until somebody says who sent it, it counts as not sent." },
    kind: { by: "code", from: [], says: "A message. The channel says how it went." },
    direction: { by: "code", from: [], says: "Outbound, because the business wrote first." },
    about: { by: "worker", from: ["campaign.name", "campaign.starts", "campaign.ends"], says: "What the message was about, in one line that the person sees before they say it was sent. Code refuses a day that is not the program's." },
    customer: { by: "code", from: ["campaign.trade_terms.open_to.customers"], says: "The customer it went to." },
    party: { by: "code", from: ["customer.party"], says: "The organization behind that customer." },
    campaign: { by: "code", from: ["campaign.id"], says: "The program it was about, by its id." },
    channel: { by: "person", from: [], says: "The channel it really went out on." },
    by: { by: "person", from: [], says: "Who sent it, which need not be whoever answers for the program." },
  })],
  closes: ["What was sent, to whom and when"],
  example: {
    now: "2026-08-25T09:00:00Z",
    business: [rec(Campaign, harvest), rec(Customer, shop)],
    leaves: [rec(Interaction, told)],
    missing: [{ input: Campaign, set: null }, { input: Customer, set: null }],
    notGoodEnough: [
      { input: Campaign, set: { status: "proposed" } },
      { input: Customer, set: { party: undefined }, leaves: [rec(Interaction, { ...told, party: undefined })] },
    ],
    changed: [
      { input: Campaign, set: { starts: "2026-09-28" }, now: "2026-09-01T09:00:00Z", leaves: [rec(Interaction, told), rec(Interaction, toldAgain)] },
      { input: Customer, set: { party: "test-corner-shop-company" }, leaves: [rec(Interaction, told)] },
    ],
    takenBack: [{ input: Campaign, set: { status: "cancelled" } }, { input: Customer, set: null }],
  },
};
