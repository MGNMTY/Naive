// What 3.4.2.10 "Develop promotional and category management calendars (trade marketing calendars)" writes. Each trade
// program gets its deadlines from whoever plans it, and the calendar is compiled from them.
import { modify } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { E3_4_2_10 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const harvest: Campaign = {
  id: "trade-test-harvest", name: "Test harvest shelf", kind: "trade-program", status: "proposed", starts: "2026-09-21", ends: "2026-10-18", owner: "test-founder", channels: ["test-shops"], products: ["test-jam"],
  trade_terms: { open_to: { customers: ["test-corner-shop"] }, approval: "The founder approves the shelf plan" },
};
/** A trade program is known by its kind, whatever its id. */
const honey: Campaign = { ...harvest, id: "test-honey-shelf", name: "Test honey shelf", products: ["test-honey"] };
/** An ordinary campaign: 3.2.6.1 draws up its lines, and this activity leaves it alone. */
const openDay: Campaign = { id: "test-open-day", name: "Test open day", kind: "event", status: "proposed", starts: "2026-09-26", ends: "2026-09-26", owner: "test-founder", channels: ["test-stall"] };
// All of this is what the person who plans the program says when asked: no record holds the season or how long each thing takes.
const occasion = "The test harvest fair";
const opens = (on: string) => ({ id: "test-opens", kind: "activity" as const, on, until: "2026-10-18", channel: "test-shops", what: "The harvest shelf is up", occasion, owner: "test-founder" });
const deadline = (id: string, on: string, what: string) => ({ id, kind: "deadline" as const, on, what, occasion, owner: "test-founder" });
const approval = deadline("test-approval", "2026-08-24", "The shelf plan is approved"), approved = { ...approval, done_on: "2026-08-21" };
const cards = (on: string) => deadline("test-material", on, "The shelf cards are printed"), stock = (on: string) => deadline("test-stock", on, "The stock is in the shop");
const schedule = [approval, cards("2026-09-07"), stock("2026-09-14"), opens("2026-09-21")];
const partlyDone = [approved, cards("2026-09-07"), stock("2026-09-14"), opens("2026-09-21")];
const later = [approved, cards("2026-09-10"), stock("2026-09-18"), opens("2026-09-28")];

export const specification: Specification = {
  activity: E3_4_2_10,
  says: "Building the trade calendar asks whoever plans a trade program what must be ready before it opens, by which day and by whom, and which season it is timed to, and keeps the answers as lines on that program; the calendar itself is read from the programs and stored nowhere. Every other campaign is left to 3.2.6.1.",
  inputs: [
    input(Campaign, ["id", "kind", "status", "starts", "ends", "channels", "products", "owner", "trade_terms", "schedule"], {
      missing: { answer: "stop", says: "A business that sells nothing through resellers has no trade program and may never have one, so nobody is asked. The next run after the first program has its first day has something to do." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "no trade program has a first day", says: "Nobody can say what must be ready before a day that is not set, so whoever plans the program is asked for it. When only some programs lack one, they are left out and the others go on." },
      changed: { answer: "start-again", says: "When the program's days move, the person is asked for new days for the lines that are not done yet, and sees the old ones. The old lines stand until they answer. A line that is done or called off stays as it is." },
      takenBack: { answer: "stop", says: "A cancelled program needs nothing ready and gets no new lines." },
    }),
  ],
  writes: [writes(modify(Campaign, ["schedule"]), Campaign, {
    schedule: { by: "person", from: ["campaign.kind", "campaign.starts", "campaign.ends", "campaign.channels", "campaign.products", "campaign.owner", "campaign.trade_terms.approval", "campaign.schedule"], says: "Only on a campaign whose kind is trade program, whatever its id. One line for the days the program is up, and one for each thing that must be ready first, such as stock, material or approval: its day, what it is, the season it is timed to and who owns it. No record says how long each takes, so Naive shows the person the program's days, products and approval and never proposes a day. Code refuses a deadline after the first day, and a change to a line that is done or called off." },
  })],
  closes: [
    "The season, holiday or theme each event is built on",
    "The deadlines before each event, for stock, material and approval, with who owns each",
  ],
  example: {
    business: [rec(Campaign, harvest), rec(Campaign, honey), rec(Campaign, openDay)],
    leaves: [harvest, honey].map((c) => rec(Campaign, { ...c, schedule })),
    missing: [{ input: Campaign, set: null }],
    notGoodEnough: [{ input: Campaign, set: { starts: undefined } }],
    changed: [{ input: Campaign, set: { starts: "2026-09-28", schedule: partlyDone }, now: "2026-08-25T09:00:00Z", leaves: [harvest, honey].map((c) => rec(Campaign, { ...c, starts: "2026-09-28", schedule: later })) }],
    takenBack: [{ input: Campaign, set: { status: "cancelled" } }],
  },
};
