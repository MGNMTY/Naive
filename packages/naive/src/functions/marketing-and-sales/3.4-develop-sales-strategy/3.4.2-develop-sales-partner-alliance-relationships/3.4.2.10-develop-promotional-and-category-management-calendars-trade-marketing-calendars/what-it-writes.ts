// What 3.4.2.10 "Develop promotional and category management calendars (trade marketing calendars)" is to write. It is
// specified and not built: the element only compiles a calendar, so no trade program ever gets its deadlines from it.
import { modify } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { E3_4_2_10 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const harvest: Campaign = {
  id: "trade-test-harvest", name: "Test harvest shelf", kind: "trade-program", status: "proposed", starts: "2026-09-21", ends: "2026-10-18", owner: "test-founder", channels: ["test-shops"], products: ["test-jam"],
  trade_terms: { open_to: { customers: ["test-corner-shop"] }, approval: "The founder approves the shelf plan" },
};
const occasion = "The test harvest fair";
const opens = { id: "test-opens", kind: "activity" as const, on: "2026-09-21", until: "2026-10-18", channel: "test-shops", what: "The harvest shelf is up", occasion, owner: "test-founder" };
const deadline = (id: string, on: string, what: string) => ({ id, kind: "deadline" as const, on, what, occasion, owner: "test-founder" });
const schedule = [deadline("test-approval", "2026-08-24", "The shelf plan is approved"), deadline("test-material", "2026-09-07", "The shelf cards are printed"), deadline("test-stock", "2026-09-14", "The jam is in the shop"), opens];
const later = [deadline("test-approval", "2026-08-31", "The shelf plan is approved"), deadline("test-material", "2026-09-14", "The shelf cards are printed"), deadline("test-stock", "2026-09-21", "The jam is in the shop"), { ...opens, on: "2026-09-28" }];

export const specification: Specification = {
  activity: E3_4_2_10,
  says: "Building the trade calendar puts on each trade program the day it opens in the shops, the season it is built on, and the days its approval, material and stock must be ready, each with who owns it; the calendar itself is read from the programs and stored nowhere.",
  inputs: [
    input(Campaign, ["kind", "status", "starts", "ends", "channels", "products", "owner", "trade_terms"], {
      missing: { answer: "wait", days: 14, says: "There is nothing to put on the calendar until a trade program exists, so it waits for the first one and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the trade program has no first day", says: "Every deadline is counted back from that day, so whoever plans the program is asked for it." },
      changed: { answer: "start-again", says: "When the program's days move, the lines that are not done yet are drawn up again. A line that is done or called off stays as it is, and on a program a person has started the new lines wait beside it for them." },
      takenBack: { answer: "stop", says: "A cancelled program needs nothing ready and gets no new lines." },
    }),
  ],
  writes: [writes(modify(Campaign, ["schedule"], { ids: ["trade-"] }), Campaign, {
    schedule: { by: "worker", from: ["campaign.starts", "campaign.ends", "campaign.channels", "campaign.products", "campaign.owner", "campaign.trade_terms.approval"], says: "One line for the days the program is up and one for each thing that must be ready first: its day, what it is, the season it is timed to and who owns it. Code refuses a deadline after the first day." },
  })],
  closes: [
    "The season, holiday or theme each event is built on",
    "The deadlines before each event, for stock, material and approval, with who owns each",
  ],
  example: {
    business: [rec(Campaign, harvest)],
    leaves: [rec(Campaign, { ...harvest, schedule })],
    missing: [{ input: Campaign, set: null }],
    notGoodEnough: [{ input: Campaign, set: { starts: undefined } }],
    changed: [{ input: Campaign, set: { starts: "2026-09-28" }, leaves: [rec(Campaign, { ...harvest, starts: "2026-09-28", schedule: later })] }],
    takenBack: [{ input: Campaign, set: { status: "cancelled" } }],
  },
};
