// What 3.2.6.1 "Develop customer communication calendar" is to write. It is specified and not built: the element still
// compiles a calendar from the campaigns and writes nothing, so no campaign ever gets its days from it.
import { modify } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { E3_2_6_1 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const plan: MarketingPlan = { id: "spring", period: "2026-Q2", status: "approved", objectives: [{ id: "o1", statement: "Win the first ten test customers", target: 10 }], campaigns: ["open-day"] };
const openDay: Campaign = { id: "open-day", name: "Test open day", kind: "event", status: "proposed", starts: "2026-04-06", ends: "2026-04-18", channels: ["test-email", "test-stall"], owner: "test-founder" };
/** A trade program, which this activity leaves as it is. */
const trade: Campaign = { id: "test-shelf-week", name: "Test shelf week", kind: "trade-program", status: "proposed", starts: "2026-04-06", ends: "2026-04-18", channels: ["test-shops"], owner: "test-founder" };
const day = (id: string, on: string, channel: string, what: string) => ({ id, kind: "activity" as const, on, channel, what, owner: "test-founder" });
const schedule = [day("test-email-1", "2026-04-06", "test-email", "An email that names the day"), day("test-stall-1", "2026-04-18", "test-stall", "A stall at the test market")];
const later = [day("test-email-1", "2026-04-13", "test-email", "An email that names the day"), day("test-stall-1", "2026-04-18", "test-stall", "A stall at the test market")];

export const specification: Specification = {
  activity: E3_2_6_1,
  says: "Drawing up the communication calendar puts each planned message on a day and a channel, and keeps those lines on the campaign they belong to; the calendar itself is read from the campaigns and stored nowhere. Every campaign whose kind is trade program, whatever its id, is left to 3.4.2.10, which asks whoever plans it what must be ready before it opens.",
  inputs: [
    input(Campaign, ["kind", "starts", "ends", "channels", "owner", "schedule", "status"], {
      missing: { answer: "wait", days: 14, says: "There is nothing to put on a calendar until a campaign exists, so it waits for the first one and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the campaign has no first day or no channel", says: "A line needs a day and a channel, so whoever plans the campaign is asked for them." },
      changed: { answer: "start-again", says: "When the campaign's days or channels change, the lines that are not done yet are drawn up again. A line that is done or called off stays as it is." },
      takenBack: { answer: "stop", says: "A cancelled campaign gets no new lines." },
    }),
    input(MarketingPlan, ["period", "status"], {
      missing: { answer: "go-on", says: "The campaigns carry their own days, so the lines are drawn up without the plan's period." },
      notGoodEnough: { answer: "go-on", when: "the plan is still a draft", says: "The lines are drawn up from the campaigns alone." },
      changed: { answer: "start-again", says: "A new period can move a campaign, so its lines are looked at again." },
      takenBack: { answer: "go-on", says: "The campaigns stand by themselves." },
    }),
  ],
  writes: [writes(modify(Campaign, ["schedule"]), Campaign, {
    schedule: { by: "worker", from: ["campaign.kind", "campaign.starts", "campaign.ends", "campaign.channels", "campaign.owner", "campaign.schedule", "marketing-plan.period"], says: "On every campaign that is not a trade program, one line for each message or act: its day, its channel, what it is and who prepares it, which is whoever answers for the campaign unless a line says otherwise. Code refuses a day outside the campaign and a channel the campaign does not use." },
  })],
  closes: [
    "Each planned message with its day and its channel",
  ],
  example: {
    business: [rec(Campaign, openDay), rec(Campaign, trade), rec(MarketingPlan, plan)],
    leaves: [rec(Campaign, { ...openDay, schedule }), rec(Campaign, trade)],
    missing: [
      { input: Campaign, set: null },
      { input: MarketingPlan, set: null, leaves: [rec(Campaign, { ...openDay, schedule })] },
    ],
    notGoodEnough: [
      { input: Campaign, set: { starts: undefined, channels: [] } },
      { input: MarketingPlan, set: { status: "draft" }, leaves: [rec(Campaign, { ...openDay, schedule })] },
    ],
    changed: [
      { input: MarketingPlan, set: { period: "2026-04" }, leaves: [rec(Campaign, { ...openDay, schedule })] },
      { input: Campaign, set: { starts: "2026-04-13" }, leaves: [rec(Campaign, { ...openDay, starts: "2026-04-13", schedule: later }), rec(Campaign, { ...trade, starts: "2026-04-13" })] },
    ],
    takenBack: [
      { input: Campaign, set: { status: "cancelled" } },
      { input: MarketingPlan, set: { status: "retired" }, leaves: [rec(Campaign, { ...openDay, schedule })] },
    ],
  },
};
