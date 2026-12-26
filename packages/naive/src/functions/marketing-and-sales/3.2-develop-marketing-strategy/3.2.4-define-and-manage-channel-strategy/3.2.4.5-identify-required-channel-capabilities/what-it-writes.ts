// What 3.2.4.5 "Identify required channel capabilities" is to write. It is specified and not built: the element names a
// request that has no module, so today nobody records what a channel can carry or asks for the tool it lacks.
import { create, modify } from "../../../../../engine/program/acts.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E3_2_4_5 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const email: Channel = { id: "test-email", name: "Test email list", kind: "owned", status: "active", medium: "email", connection: "test-mail-tool", objectives: [{ id: "launch-day", statement: "Reach 2000 test buyers in one day" }] };
const tool: Connection = {
  id: "test-mail-tool", cluster: "test-email-sending", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
  external_id: { field: "test_id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test-key", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "Test emails sent" } },
  exit: { deletion: "Test deletion", export: "Test export", disconnect: "Test disconnect" }, failure: { stale: [], blocks: [], degrades: [] },
  note: "Sends 500 emails a day. The next test plan sends 2000 a day and takes 2 days to start.",
};
const capacity: Channel["capacity"] = { unit: "emails", per: "day", maximum: 500, limited_by: "The daily limit of the test mail tool", expandable_to: 2000, lead_time_days: 2, how: "Move to the next test plan", evidence: "test-mail-tool" };
const ask: Request = { id: "channel-tool-test-email", wants: "connection", about: "A mail tool for Test email list that sends 2000 emails a day. The one it has stops at 500.", from: "3.2.4.5", basis: ["channel/test-email", "connection/test-mail-tool"], status: "requested" };
const first: Request = { ...ask, about: "A mail tool for Test email list that sends 2000 emails a day. It has none.", basis: ["channel/test-email"] };

export const specification: Specification = {
  activity: E3_2_4_5,
  says: "Naive notes on each channel the most it can carry today and what holds it there, and where the channel needs more than its tool can do, it sends a request for one that can; how far short it falls is worked out and stored nowhere.",
  inputs: [
    input(Channel, ["name", "medium", "connection", "objectives", "intermediaries", "capacity", "status"], {
      missing: { answer: "wait", days: 30, says: "There is nothing to size until a channel is chosen, so it waits for the first one and says so after 30 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "it does not say what the channel must achieve", says: "What a channel needs to carry follows from what it is for, so whoever sets the channel's aims is asked." },
      changed: { answer: "start-again", says: "A new aim or another tool changes what is needed, so both are drawn up again. A request a person has approved or refused stays, and a new one waits beside it." },
      takenBack: { answer: "stop", says: "A retired channel needs no more room and no tool." },
    }),
    input(Connection, ["note", "status"], {
      missing: { answer: "go-on", says: "A channel with no tool is the plainest case of a missing one, so the request is sent. The most it can carry is left empty, because nothing says it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the tool is failing or does not say how much it can carry", says: "A guessed limit would send a request for the wrong thing, so whoever runs the tool is asked." },
      changed: { answer: "start-again", says: "A new limit replaces the old one on the channel and in a request nobody has answered. A request a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "go-on", says: "A tool that was cut off is treated as missing: the channel now has none, so one is asked for." },
    }),
  ],
  writes: [
    writes(modify(Channel, ["capacity"]), Channel, {
      capacity: { by: "worker", from: ["channel.medium", "channel.intermediaries[].does", "connection.note"], says: "The most the channel can put through, what holds it there, and how far and how soon it could grow, with the record that says so. Code refuses a figure that no record holds, and one a person typed stays." },
    }),
    writes(create(Request, "id", { ids: ["channel-tool-"] }), Request, {
      wants: { by: "code", from: [], says: "Always a connection, which is the tool that runs a channel." },
      about: { by: "worker", from: ["channel.name", "channel.objectives[].statement", "connection.note"], says: "What the tool must be able to do and what the present one does. Sent only when the channel needs more than it has." },
      from: { by: "code", from: [], says: "This activity." },
      basis: { by: "code", from: ["channel.connection"], says: "The channel, and the tool it has." },
      status: { by: "code", from: [], says: "Requested. Only a person approves or refuses it." },
    }),
  ],
  closes: [
    "The most the channel can put through today, and in what unit",
    "What holds the output down, and how far and how soon it could be raised",
  ],
  example: {
    business: [rec(Channel, email), rec(Connection, tool)],
    leaves: [rec(Channel, { ...email, capacity }), rec(Request, ask)],
    missing: [
      { input: Channel, set: null },
      { input: Connection, set: null, leaves: [rec(Channel, email), rec(Request, first)] },
    ],
    notGoodEnough: [{ input: Connection, set: { status: "failing", note: undefined } }],
    changed: [{
      input: Connection, set: { note: "Sends 800 emails a day. The next test plan sends 2000 a day and takes 2 days to start." },
      leaves: [rec(Channel, { ...email, capacity: { ...capacity, maximum: 800 } }), rec(Request, { ...ask, about: "A mail tool for Test email list that sends 2000 emails a day. The one it has stops at 800." })],
    }],
    takenBack: [
      { input: Channel, set: { status: "retired" } },
      { input: Connection, set: { status: "revoked" }, leaves: [rec(Channel, email), rec(Request, first)] },
    ],
  },
};
