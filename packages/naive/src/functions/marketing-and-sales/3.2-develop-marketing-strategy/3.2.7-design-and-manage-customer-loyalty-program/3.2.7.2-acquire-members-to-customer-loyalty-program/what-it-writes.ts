// What 3.2.7.2 "Acquire members to customer loyalty program" writes. People are invited to the loyalty program by a
// campaign. Nothing here writes down who joined; the field for it is on the customer account, see
// record-types-to-come/customer-account.ts.
import { create } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { E3_2_7_2 } from "../../../handles.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const club: LoyaltyProgram = { id: "test-club", name: "Test bread club", status: "active", who_can_join: "Anyone who has bought a loaf", earns: "One stamp for each loaf", redeems: "Ten stamps for a free loaf", starts: "2026-06-01", owner: "Test shop lead" };
const regulars: Segment = { id: "test-regulars", name: "Test regulars", definition: "People who buy bread every week", status: "active", size: { buyers: 200 } };
const till: Channel = { id: "test-till", name: "Test shop till", kind: "owned", status: "active", cost: { value: 30, currency: "USD" }, cost_basis: "per-month" };
const drive: Campaign = {
  id: "join-test-club-2026-03-02", name: "Join the Test bread club", kind: "promotion", status: "proposed", audience: "test-regulars", channels: ["test-till"], owner: "Test shop lead",
  offer: "Join today, get a stamp for each loaf, and your eleventh loaf is free", starts: "2026-06-01", ends: "2026-06-30", budget: { value: 30, currency: "USD" },
  targets: [{ id: "members", measure: "Members who joined during the drive", target: 50, unit: "people", by: "2026-06-30" }],
};
const members = (target: number, by = "2026-06-30"): Campaign["targets"] => [{ id: "members", measure: "Members who joined during the drive", target, unit: "people", by }];
const later: Campaign = { ...drive, starts: "2026-07-01", ends: "2026-07-31", targets: members(50, "2026-07-31") };
const noGroup: Campaign = { ...drive, audience: undefined, targets: undefined };
const noPlace: Campaign = { ...drive, channels: undefined, budget: undefined };

export const specification: Specification = {
  activity: E3_2_7_2,
  says: "For a loyalty program that is ready, Naive drafts a campaign that invites customers to join, with whom it goes to, what it promises, where and when, how many members it should bring and what it may cost, and a person starts it; it does not write down who has joined.",
  inputs: [
    input(LoyaltyProgram, ["id", "name", "who_can_join", "earns", "redeems", "starts", "owner", "status"], {
      missing: { answer: "stop", says: "Many businesses never have a loyalty program, and then there is nothing to join. A run after one is written has something to do." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "nobody has approved the program yet, it is on hold, or it has no first day", says: "People would be invited to something they cannot join, so whoever designs the program is asked when it can start." },
      changed: { answer: "start-again", says: "A campaign that has not started gets the new promise and the new days. One a person has started stays as it is, and a new one is proposed beside it when the program has another name or opens on a later day." },
      takenBack: { answer: "stop", says: "Nobody is invited to a cancelled program." },
    }),
    input(Segment, ["id", "definition", "size", "status"], {
      missing: { answer: "go-on", says: "The program itself says who can join, so the invitation goes to all of them. No number of members is set, because there is no count to set it from." },
      notGoodEnough: { answer: "go-on", when: "nobody has counted how many are in the group", says: "The group is invited and no number is set until it is counted." },
      changed: { answer: "start-again", says: "A new count moves the number to reach in a campaign that has not started. One that has started keeps the number it was given." },
      takenBack: { answer: "go-on", says: "It is treated as missing: a group the business no longer pursues is not picked out." },
    }),
    input(Channel, ["id", "name", "cost", "cost_basis", "status"], {
      missing: { answer: "go-on", says: "The promise, the days and the number hold wherever people are asked, so the campaign is drafted and a person names the place before it starts." },
      notGoodEnough: { answer: "go-on", when: "nobody has said what the channel costs", says: "The channel is used and the campaign gives no cost. A person who knows it says it as they start the campaign." },
      changed: { answer: "start-again", says: "A new cost changes what a campaign that has not started may cost. One that has started keeps the sum a person allowed." },
      takenBack: { answer: "go-on", says: "A retired channel carries no invitation, so it is treated as missing." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "It does not read yet who is a member already, so the invitation goes to the whole group." },
    { input: Consent, meanwhile: "What a member agreed to about the use of their details belongs there, and nothing is kept of it until this activity writes it." },
    { input: Relationship, meanwhile: "The group of buyers stands in for the customers the business already has." },
  ],
  writes: [writes(create(Campaign, "id", { ids: ["join-"] }), Campaign, {
    id: { by: "code", from: ["loyalty-program.id"], says: "join, the program's id and the day the campaign was first drafted. While one for the program has not started, it is the one brought up to date, whatever the day." },
    name: { by: "code", from: ["loyalty-program.name"], says: "Join, and the program's name." },
    kind: { by: "code", from: [], says: "A promotion." },
    status: { by: "code", from: [], says: "Proposed. Only a person starts it, because it speaks in public and may spend money." },
    audience: { by: "worker", from: ["segment.id", "segment.definition", "segment.size.buyers", "loyalty-program.who_can_join"], says: "The group to ask first. The worker is told to choose one that may join, and code refuses one the business does not serve now." },
    channels: { by: "worker", from: ["channel.id", "channel.name"], says: "Where people are asked, from the channels in use." },
    offer: { by: "worker", from: ["loyalty-program.earns", "loyalty-program.redeems"], says: "Why to join now, in words a buyer will read. The worker is told to promise nothing the program does not give." },
    owner: { by: "code", from: ["loyalty-program.owner"], says: "Whoever answers for the program, and nobody while it names no one." },
    starts: { by: "code", from: ["loyalty-program.starts"], says: "The program's first day, or today when it is running already." },
    ends: { by: "worker", from: ["loyalty-program.starts"], says: "The last day of the drive." },
    targets: { by: "worker", from: ["segment.size.buyers"], says: "How many members to bring in, and by when. Code refuses more than the group holds." },
    budget: { by: "code", from: ["channel.cost.value", "channel.cost.currency", "channel.cost_basis"], says: "What the channels cost for the days of the drive, added up. It follows the channels until the campaign is started. A person who wants another sum sets it as they start it." },
  }, {
    fields: ["name", "audience", "channels", "offer", "owner", "starts", "ends", "targets", "budget"], until: "a person has started it",
    after: { beside: "A new campaign with the day it is drafted in its id, so the one that runs keeps its promise." },
  })],
  toBeBuilt: [{ record: Consent, says: "What a member answered when asked whether the loyalty program may hold and use their details, in a record of its own for each answer." }],
  closes: [
    "How many members to enroll and by when",
    "The invitation: why join now, where it is made and when",
    "What the enrollment drive may cost",
  ],
  example: {
    business: [rec(LoyaltyProgram, club), rec(Segment, regulars), rec(Channel, till)],
    leaves: [rec(Campaign, drive)],
    missing: [
      { input: LoyaltyProgram, set: null },
      { input: Segment, set: null, leaves: [rec(Campaign, noGroup)] },
      { input: Channel, set: null, leaves: [rec(Campaign, noPlace)] },
    ],
    notGoodEnough: [
      { input: LoyaltyProgram, set: { starts: undefined } },
      { input: LoyaltyProgram, set: { status: "proposed" } },
      { input: LoyaltyProgram, set: { status: "on-hold" } },
      { input: Segment, set: { size: undefined }, leaves: [rec(Campaign, { ...drive, targets: undefined })] },
      { input: Channel, set: { cost: undefined, cost_basis: undefined }, leaves: [rec(Campaign, { ...drive, budget: undefined })] },
    ],
    changed: [
      { input: LoyaltyProgram, set: { starts: "2026-07-01" }, leaves: [rec(Campaign, later)] },
      { input: Segment, set: { size: { buyers: 40 } }, leaves: [rec(Campaign, { ...drive, targets: members(10) })] },
      { input: Channel, set: { cost: { value: 60, currency: "USD" } }, leaves: [rec(Campaign, { ...drive, budget: { value: 60, currency: "USD" } })] },
    ],
    takenBack: [
      { input: LoyaltyProgram, set: { status: "cancelled" } },
      { input: Segment, set: { status: "retired" }, leaves: [rec(Campaign, noGroup)] },
      { input: Channel, set: { status: "retired" }, leaves: [rec(Campaign, noPlace)] },
    ],
    answered: [{
      record: Campaign, set: { status: "active" },
      then: { input: LoyaltyProgram, set: { starts: "2026-07-01" }, now: "2026-04-01T09:00:00Z", leaves: [rec(Campaign, { ...later, id: "join-test-club-2026-04-01" })] },
    }],
  },
};
