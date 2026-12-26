// What 3.4.2.12 "Communicate planning information to customer teams" is to write. It is specified and not built: the
// element names the customer account, a type that does not exist yet, so nothing shows which customer was told what.
import { create } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { CustomerAccount, TradeCalendarDocument } from "../../../../shared/owed.ts";
import { E3_4_2_12 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const harvest: Campaign = { id: "trade-test-harvest", name: "Test harvest shelf", kind: "trade-program", status: "active", starts: "2026-09-21", ends: "2026-10-18", owner: "test-founder", channels: ["test-email"], trade_terms: { open_to: { customers: ["test-corner-shop"] } } };
const shop: Customer = { id: "test-corner-shop", name: "Test corner shop", party: "test-corner-shop" };

const told: Interaction = { id: "trade-notice-test-harvest-test-corner-shop-1", happened_at: "2026-08-24T09:00:00Z", kind: "email", direction: "outbound", about: "Invitation to the Test harvest shelf, 21 September to 18 October", customer: "test-corner-shop", party: "test-corner-shop", campaign: "trade-test-harvest", channel: "test-email", by: "test-founder" };
const toldAgain: Interaction = { ...told, id: "trade-notice-test-harvest-test-corner-shop-2", happened_at: "2026-08-31T09:00:00Z", about: "New first day of the Test harvest shelf: 28 September" };

export const specification: Specification = {
  activity: E3_4_2_12,
  says: "Telling a customer's team about a coming promotion leaves one line for each message that went out: what it said, to which customer, when, how and by whom; it is kept with the business's exchanges.",
  inputs: [
    input(Campaign, ["id", "name", "status", "starts", "ends", "owner", "channels", "trade_terms"], {
      missing: { answer: "wait", days: 14, says: "There is no promotion to tell anybody about, so it waits for one and asks after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "a person has not started the program yet, or it has no first day", says: "A customer plans its shelves on what it is told, so nothing goes out until the program is agreed and has its day." },
      changed: { answer: "start-again", says: "When the days move, each customer already told gets a second message, with a line of its own. What was sent before stays as it was sent." },
      takenBack: { answer: "stop", says: "Nobody is invited to a cancelled promotion." },
    }),
    input(Customer, ["party"], {
      missing: { answer: "ask-its-maker", days: 7, says: "The program names a customer the business has no record of, so whoever wrote the program is asked who it is." },
      notGoodEnough: { answer: "go-on", when: "the customer record does not name its party", says: "The line still says which customer was told. It names no organization until the record does." },
      changed: { answer: "go-on", says: "A later change to the customer's record does not change what was sent or to whom." },
      takenBack: { answer: "stop", says: "Nothing is sent to a customer whose record was withdrawn." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "The customers told are the ones the trade program names under who it is open to. Who to write to at each is asked of the person who sends it." },
    { input: TradeCalendarDocument, meanwhile: "The days are read from the trade programs themselves, which the calendar is drawn from." },
  ],
  writes: [writes(create(Interaction, "id", { ids: ["trade-notice-"] }), Interaction, {
    id: { by: "code", from: ["campaign.id", "campaign.trade_terms.open_to.customers"], says: "One for each message to each customer about one program, numbered." },
    happened_at: { by: "code", from: [], says: "When the message went out, as the tool that sent it reports. Until it has gone out there is no record." },
    kind: { by: "code", from: ["campaign.channels"], says: "What sort of message the channel carries." },
    direction: { by: "code", from: [], says: "Outbound, because the business wrote first." },
    about: { by: "worker", from: ["campaign.name", "campaign.starts", "campaign.ends"], says: "What the customer was told, in one line. Code refuses a day that is not the program's." },
    customer: { by: "code", from: ["campaign.trade_terms.open_to.customers"], says: "The customer it went to." },
    party: { by: "code", from: ["customer.party"], says: "The organization behind that customer." },
    campaign: { by: "code", from: ["campaign.id"], says: "The program it was about, by its id." },
    channel: { by: "code", from: ["campaign.channels"], says: "The channel it went out on." },
    by: { by: "code", from: ["campaign.owner"], says: "Who sent it, which is whoever answers for the program." },
  })],
  stillNeeds: [{ type: "customer-account", says: "The people on the customer's team who have to be told." }],
  closes: ["What was sent, to whom and when"],
  example: {
    business: [rec(Campaign, harvest), rec(Customer, shop)],
    leaves: [rec(Interaction, told)],
    missing: [{ input: Campaign, set: null }, { input: Customer, set: null }],
    notGoodEnough: [
      { input: Campaign, set: { status: "proposed" } },
      { input: Customer, set: { party: undefined }, leaves: [rec(Interaction, { ...told, party: undefined })] },
    ],
    changed: [{ input: Campaign, set: { starts: "2026-09-28" }, leaves: [rec(Interaction, told), rec(Interaction, toldAgain)] }],
    takenBack: [{ input: Campaign, set: { status: "cancelled" } }],
  },
};
