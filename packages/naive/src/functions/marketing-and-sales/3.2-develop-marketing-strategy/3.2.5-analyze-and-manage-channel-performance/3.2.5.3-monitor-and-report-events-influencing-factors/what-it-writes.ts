// What 3.2.5.3 "Monitor and report events influencing factors" is to write. It is specified and not built: the element
// still works out a channel's results and writes nothing, so no record says which events may have moved them.
import { modify } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { ChannelPerformance } from "../../../../shared/owed.ts";
import { E3_2_5_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const stall: Channel = { id: "test-stall", name: "Test market stall", kind: "owned", status: "active", objectives: [{ id: "sell", statement: "Sell to people who walk past", metric: "test-stall-sales" }] };
const openDay: Campaign = { id: "test-open-day", name: "Test open day", kind: "event", status: "completed", starts: "2026-04-18", ends: "2026-04-19", channels: ["test-stall"] };
const roadworks: Interaction = { id: "test-visit-1", happened_at: "2026-04-22T09:00:00Z", kind: "visit", about: "The road past the test market", channel: "test-stall", outcome: "The road is shut, so few people walk past" };
const week = (id: string, as_of: string, value: number): MetricReading => ({ id, metric: "test-stall-sales", as_of, value });
type Influence = NonNullable<Channel["influences"]>[number];
const ours: Influence = { id: "test-open-day", happened_on: "2026-04-18", until: "2026-04-19", what: "The test open day ran at the stall", origin: "ours", metric: "test-stall-sales", direction: "up", weight: "part", evidence: "test-open-day" };
const outside: Influence = { id: "test-visit-1", happened_on: "2026-04-22", what: "The road past the test market was shut", origin: "outside", metric: "test-stall-sales", direction: "down", weight: "main", evidence: "test-visit-1" };
const unjudged = (i: Influence): Influence => ({ ...i, direction: "unclear", weight: "not-judged" });
const left = (...influences: Influence[]) => rec(Channel, { ...stall, influences });

export const specification: Specification = {
  activity: E3_2_5_3,
  says: "Naive keeps on each channel a dated list of the events that may have moved its results, ours and outside, with which way each pushed and how much it is judged to have mattered; the results themselves are read from the figures and not copied.",
  inputs: [
    input(Channel, ["name", "objectives", "influences", "status"], {
      missing: { answer: "stop", says: "With no channel there are no results to explain and nowhere to keep the list." },
      notGoodEnough: { answer: "go-on", when: "no aim of the channel names the figure that shows it", says: "The events are dated and listed all the same, and none is judged." },
      changed: { answer: "go-on", says: "Events that happened do not change when the channel's description does. A new figure is used for the events that follow." },
      takenBack: { answer: "stop", says: "Nobody acts on the results of a retired channel. The list it has stays." },
    }),
    input(Interaction, ["happened_at", "about", "channel", "outcome"], {
      missing: { answer: "go-on", says: "What the business did itself is known from its campaigns, so those events are listed alone." },
      notGoodEnough: { answer: "go-on", when: "it names no channel", says: "It cannot be tied to one channel's results, so it is left out." },
      changed: { answer: "start-again", says: "The event it stands behind gets the corrected day and words. A judgment a person made on it stays." },
      takenBack: { answer: "go-on", says: "An exchange recorded by mistake is no event, so it is left out." },
    }),
    input(Campaign, ["name", "channels", "starts", "ends", "changes", "status"], {
      missing: { answer: "go-on", says: "Outside events still move results when the business runs no campaign, so those are listed alone." },
      notGoodEnough: { answer: "go-on", when: "it has no first day", says: "An event with no day cannot be set beside a change in results, so it is left out." },
      changed: { answer: "start-again", says: "The event gets the days on which the campaign really ran. A judgment a person made on it stays." },
      takenBack: { answer: "go-on", says: "A cancelled campaign did not happen, so it explains nothing and is left out." },
    }),
    input(MetricReading, ["metric", "as_of", "period_start", "value"], {
      missing: { answer: "go-on", says: "The events are listed while they are fresh, and how much each mattered waits until there is a figure." },
      notGoodEnough: { answer: "go-on", when: "there is only one reading, so nothing can be seen to move", says: "The events are listed and none is judged yet." },
      changed: { answer: "start-again", says: "How much each event mattered is judged again on the corrected figure. A judgment a person made stays." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: ChannelPerformance, meanwhile: "It reads the readings of the figure that each aim of the channel names, which is what the channel's performance is worked out from." }],
  writes: [writes(modify(Channel, ["influences"]), Channel, {
    influences: { by: "worker", from: ["interaction.happened_at", "interaction.outcome", "interaction.channel", "campaign.starts", "campaign.ends", "campaign.channels", "campaign.changes[].on", "channel.objectives[].metric", "metric-reading.value", "metric-reading.as_of"], says: "Code finds the events, their days, the figure and whether each was ours. A worker writes what happened in one line and judges which way it pushed and how much. One judged to have had no effect stays on the list, and an entry already there is never dropped." },
  })],
  closes: [
    "Dated list of events that could have moved the result, ours and outside",
    "How much each event pushed the result, set beside the channel's own work",
    "Other explanations looked at and ruled out, with the evidence",
  ],
  example: {
    business: [rec(Channel, stall), rec(Interaction, roadworks), rec(Campaign, openDay), rec(MetricReading, week("test-week-16", "2026-04-19", 90)), rec(MetricReading, week("test-week-17", "2026-04-26", 20))],
    leaves: [left(ours, outside)],
    missing: [
      { input: Channel, set: null },
      { input: Interaction, set: null, leaves: [left(ours)] },
      { input: Campaign, set: null, leaves: [left(outside)] },
      { input: MetricReading, set: null, leaves: [left(unjudged(ours), unjudged(outside))] },
    ],
    notGoodEnough: [{ input: Interaction, set: { channel: undefined }, leaves: [left(ours)] }],
    changed: [{ input: Campaign, set: { starts: "2026-04-17" }, leaves: [left({ ...ours, happened_on: "2026-04-17" }, outside)] }],
    takenBack: [
      { input: Campaign, set: { status: "cancelled" }, leaves: [left(outside)] },
      { input: Channel, set: { status: "retired" } },
    ],
  },
};
