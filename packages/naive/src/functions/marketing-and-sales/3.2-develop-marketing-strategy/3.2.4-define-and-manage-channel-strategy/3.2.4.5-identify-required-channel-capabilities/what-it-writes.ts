// What 3.2.4.5 "Identify required channel capabilities" is to write. It is specified and not built: the element names a
// request that has no module, so today nobody records what a channel can carry or asks for the tool it lacks.
import { create, modify } from "../../../../../engine/program/acts.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E3_2_4_5 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const email: Channel = { id: "test-email", name: "Test email list", kind: "owned", status: "active", medium: "email", connection: "test-mail-tool", objectives: [{ id: "launch-day", statement: "Reach 2000 test buyers in one day" }] };
/** Its form says it needs no tool, so nobody is asked for one. */
const stall: Channel = { id: "test-stall", name: "Test market stall", kind: "owned", status: "active", medium: "market stall", format: { kind: "market-stall" }, objectives: [{ id: "sell", statement: "Sell to people who walk past" }] };
const tool: Connection = {
  id: "test-mail-tool", cluster: "test-email-sending", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
  external_id: { field: "test_id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test-key", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "Test emails sent" } },
  exit: { deletion: "Test deletion", export: "Test export", disconnect: "Test disconnect" }, failure: { stale: [], blocks: [], degrades: [] },
  note: "Sends 500 emails a day. The next test plan sends 2000 a day and takes 2 days to start.",
};
const capacity: Channel["capacity"] = { unit: "emails", per: "day", maximum: 500, limited_by: "The daily limit of the test mail tool", expandable_to: 2000, lead_time_days: 2, how: "Move to the next test plan", evidence: "test-mail-tool" };
const about = (needs: number, has: number): string => `A mail tool for Test email list that sends ${needs} emails a day. The one it has stops at ${has}, and its next plan at 2000.`;
const ask: Request = { id: "wants-connection-test-email", wants: "connection", about: about(2000, 500), from: "3.2.4.5", basis: ["channel/test-email", "connection/test-mail-tool"], raised: "2026-03-02", status: "requested" };
const first: Request = { ...ask, about: "A mail tool for Test email list that sends 2000 emails a day. It has none.", basis: ["channel/test-email"] };
const bigger = { objectives: [{ id: "launch-day", statement: "Reach 3000 test buyers in one day" }] };
/** Its evidence is a count somebody made and not a tool, so it is no figure of this activity. */
const counted: Channel["capacity"] = { unit: "buyers", per: "day", maximum: 450, evidence: "Counted on the busiest day in February" };
const more: Channel = { ...email, ...bigger, capacity };

export const specification: Specification = {
  activity: E3_2_4_5,
  says: "Naive notes on each channel the most it can carry today and what holds it there, and where the channel needs more than its tool can do, or needs a tool and has none, it sends a request for one that can; a shop, a stall or another place where people meet needs none; how far short it falls is worked out and stored nowhere.",
  inputs: [
    input(Channel, ["id", "name", "medium", "connection", "format", "objectives", "capacity", "status"], {
      missing: { answer: "wait", days: 30, says: "There is nothing to size until a channel is chosen, so it waits for the first one and says so after 30 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "it does not say what the channel must achieve, or names neither a tool nor the form it takes", says: "What a channel needs to carry follows from what it is for, and whether it needs a tool from its form, so whoever sets the channel's aims is asked and no tool is requested on a guess." },
      changed: { answer: "start-again", says: "A new aim or another tool changes what is needed, so both are drawn up again. A request a person has approved or refused stays, and a new one is sent beside it only when the channel now has to do more." },
      takenBack: { answer: "stop", says: "A retired channel needs no more room and no tool." },
    }),
    input(Connection, ["note", "status"], {
      missing: { answer: "go-on", says: "Whether a tool is needed is read from the channel's form. A shop, flagship shop, small shop, shop in a shop, kiosk, pop-up, market stall, showroom or mobile unit needs none, so nothing is requested. A channel that names a tool, or has any other form, is missing one, so the request is sent. The most either can carry is left empty, because nothing says it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the tool is failing or does not say how much it can carry", says: "A guessed limit would send a request for the wrong thing, so whoever runs the tool is asked." },
      changed: { answer: "start-again", says: "A new limit replaces the old one on the channel and in a request nobody has answered. A request a person has answered stays, because what the channel has to do is still the same." },
      takenBack: { answer: "go-on", says: "A tool that was cut off is treated as missing: a channel that named it now has none, so one is asked for." },
    }),
  ],
  writes: [
    writes(modify(Channel, ["capacity"]), Channel, {
      capacity: { by: "worker", from: ["channel.medium", "connection.note"], says: "The most the channel can put through, what holds it there, and how far and how soon it could grow, with the record that says so. The evidence is always the id of the tool's connection. A capacity whose evidence is anything else, such as a test or a partner's word, was put there by somebody else, and code leaves it as it is. Code refuses a figure that no record holds." },
    }),
    writes(create(Request, "id", { ids: ["wants-connection-"] }), Request, {
      id: { by: "code", from: ["channel.id"], says: "It starts with wants-connection, then the channel's id, so each channel has one. While nobody has answered it, it is the one brought up to date, whatever the day." },
      wants: { by: "code", from: [], says: "Always a connection, which is the tool that runs a channel." },
      about: { by: "worker", from: ["channel.name", "channel.objectives[].statement", "connection.note"], says: "What the tool must be able to do and what the present one does. Sent only when the channel needs a tool, by its form or because it names one, and needs more than it has." },
      from: { by: "code", from: [], says: "This activity." },
      basis: { by: "code", from: ["channel.id", "channel.connection"], says: "The channel, and the tool it has." },
      raised: { by: "code", from: [], says: "The day it was first raised. Drawing it up again does not move it." },
      status: { by: "code", from: [], says: "Requested. Only a person approves or refuses it." },
    }, {
      fields: ["about", "basis"], until: "a person has approved or refused it",
      after: { beside: "A new request with the same id and the day it is raised at the end, sent only when the channel has to do more than the answered one asked for." },
    }),
  ],
  closes: [
    "The most the channel can put through today, and in what unit",
    "What holds the output down, and how far and how soon it could be raised",
  ],
  example: {
    business: [rec(Channel, email), rec(Channel, stall), rec(Connection, tool)],
    leaves: [rec(Channel, { ...email, capacity }), rec(Channel, stall), rec(Request, ask)],
    missing: [
      { input: Channel, set: null },
      { input: Connection, set: null, leaves: [rec(Channel, email), rec(Channel, stall), rec(Request, first)] },
    ],
    notGoodEnough: [
      { input: Channel, set: { objectives: undefined } },
      { input: Channel, set: { connection: undefined, format: undefined } },
      { input: Connection, set: { status: "failing", note: undefined } },
    ],
    changed: [
      { input: Channel, set: bigger, leaves: [rec(Channel, more), rec(Channel, { ...stall, ...bigger }), rec(Request, { ...ask, about: about(3000, 500) })] },
      // The tool is cut off after it was read, so its capacity goes and the request says that the channel has none.
      { input: Connection, set: { status: "revoked", note: undefined }, leaves: [rec(Channel, email), rec(Request, first)] },
      { input: Channel, set: { capacity: counted }, leaves: [rec(Channel, { ...email, capacity: counted }), rec(Channel, { ...stall, capacity: counted }), rec(Request, ask)] },
      {
        input: Connection, set: { note: "Sends 800 emails a day. The next test plan sends 2000 a day and takes 2 days to start." },
        leaves: [rec(Channel, { ...email, capacity: { ...capacity, maximum: 800 } }), rec(Request, { ...ask, about: about(2000, 800) })],
      },
    ],
    takenBack: [
      { input: Channel, set: { status: "retired" } },
      { input: Connection, set: { status: "revoked" }, leaves: [rec(Channel, email), rec(Channel, stall), rec(Request, first)] },
    ],
    answered: [{
      record: Request, set: { status: "approved" },
      then: { input: Channel, set: bigger, now: "2026-04-01T09:00:00Z", leaves: [rec(Channel, more), rec(Request, { ...ask, id: "wants-connection-test-email-2026-04-01", raised: "2026-04-01", about: about(3000, 500) })] },
    }],
  },
};
