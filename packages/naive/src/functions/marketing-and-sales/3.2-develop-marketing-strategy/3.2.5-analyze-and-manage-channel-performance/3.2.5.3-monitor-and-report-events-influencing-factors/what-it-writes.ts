// What 3.2.5.3 "Monitor and report events influencing factors" writes. A channel's results are not
// copied, and the channel says which events may have moved them.
import { modify } from "../../../../../engine/program/acts.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { ChannelPerformance } from "../../../../shared/owed.ts";
import { E3_2_5_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const stall: Channel = { id: "test-stall", name: "Test market stall", kind: "owned", status: "active", objectives: [{ id: "sell", statement: "Sell to people who walk past", metric: "test-stall-sales" }] };
const openDay: Campaign = { id: "test-open-day", name: "Test open day", kind: "event", status: "active", starts: "2026-04-18", ends: "2026-04-19", channels: ["test-stall"] };
const roadworks: Interaction = { id: "test-visit-1", happened_at: "2026-04-22T09:00:00Z", kind: "visit", about: "The road past the test market", channel: "test-stall", outcome: "The road is shut, so few people walk past" };
const week = (id: string, as_of: string, value: number): MetricReading => ({ id, metric: "test-stall-sales", as_of, value });
type Influence = NonNullable<Channel["influences"]>[number];
const ours: Influence = { id: "test-open-day", happened_on: "2026-04-18", until: "2026-04-19", what: "The test open day ran at the stall", origin: "ours", metric: "test-stall-sales", direction: "up", weight: "part", evidence: "test-open-day" };
const outside: Influence = { id: "test-visit-1", happened_on: "2026-04-22", what: "The road is shut, so few people walk past", origin: "outside", metric: "test-stall-sales", direction: "down", weight: "main", evidence: "test-visit-1" };
const unjudged = (i: Influence): Influence => ({ ...i, direction: "unclear", weight: "not-judged" });
const unnamed = ({ metric: _metric, ...i }: Influence): Influence => unjudged(i);
/** The figures did not move, so an event explains no change. */
const nothing = (i: Influence): Influence => ({ ...i, direction: "unclear", weight: "none" });
const left = (...influences: Influence[]) => rec(Channel, { ...stall, influences });
const NAME = "Test stall by the bridge", half = { ...outside, what: "The road is half shut, so fewer people walk past" };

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
      changed: { answer: "start-again", says: "The event it stands behind gets the corrected day and words, and is judged again." },
      takenBack: { answer: "go-on", says: "An exchange recorded by mistake is no event, so it is not put on the list. One that was listed before stays, with the judgment it had." },
    }),
    input(Campaign, ["name", "channels", "starts", "ends", "status"], {
      missing: { answer: "go-on", says: "Outside events still move results when the business runs no campaign, so those are listed alone." },
      notGoodEnough: { answer: "go-on", when: "it has no first day", says: "An event with no day cannot be set beside a change in results, so it is left out." },
      changed: { answer: "start-again", says: "The event gets the days on which the campaign really ran, and is judged again. When the campaign is cancelled after its event was listed, the event stays on the list, says that the campaign was called off, and is not judged, because no record says how much of it took place." },
      takenBack: { answer: "go-on", says: "A campaign cancelled before its event was listed explains nothing, so it is not put on the list." },
    }),
    input(MetricReading, ["metric", "as_of", "value", "scenario"], {
      missing: { answer: "go-on", says: "The events are listed while they are fresh, and how much each mattered waits until there is a figure." },
      notGoodEnough: { answer: "go-on", when: "fewer than two readings are of what really happened, so nothing can be seen to move", says: "The events are listed and none is judged yet." },
      changed: { answer: "start-again", says: "An event is judged again when the corrected figure moved another way around it than its judgment says." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: ChannelPerformance, meanwhile: "It reads the readings of the figure that each aim of the channel names, which is what the channel's performance is worked out from." }],
  writes: [writes(modify(Channel, ["influences"]), Channel, {
    influences: { by: "worker", from: ["interaction.happened_at", "interaction.outcome", "interaction.channel", "campaign.starts", "campaign.ends", "campaign.channels", "channel.objectives[].metric", "metric-reading.value", "metric-reading.as_of"], says: "Code finds the events, their days, the figure and whether each was ours. What happened is the outcome of the exchange as it was noted, or one line on the campaign. A worker judges which way it pushed and how much. One judged to have had no effect stays on the list, and an entry already there is never dropped. An entry made here has the id of its campaign or exchange both as its own id and as its evidence. Any other entry was added by hand, and code leaves it as it is." },
  })],
  stillNeeds: [{ type: "channel.influences[].judged_by", says: "Who made the judgment on an event, a person or an agent. Until it is there nothing tells the two apart, so a judgment a person corrected is made again when a record behind it changes. Once it is there, a person's judgment stays." }],
  closes: [
    "Dated list of events that could have moved the result, ours and outside",
    "How much each event pushed the result, set beside the channel's own work",
  ],
  example: {
    now: "2026-04-27T09:00:00Z",
    business: [rec(Channel, stall), rec(Interaction, roadworks), rec(Campaign, openDay), rec(MetricReading, week("test-week-15", "2026-04-12", 60)), rec(MetricReading, week("test-week-16", "2026-04-19", 90)), rec(MetricReading, week("test-week-17", "2026-04-26", 20))],
    leaves: [left(ours, outside)],
    missing: [
      { input: Channel, set: null },
      { input: Interaction, set: null, leaves: [left(ours)] },
      { input: Campaign, set: null, leaves: [left(outside)] },
      { input: MetricReading, set: null, leaves: [left(unjudged(ours), unjudged(outside))] },
    ],
    notGoodEnough: [
      { input: Channel, set: { objectives: undefined }, leaves: [rec(Channel, { ...stall, objectives: undefined, influences: [unnamed(ours), unnamed(outside)] })] },
      { input: Interaction, set: { channel: undefined }, leaves: [left(ours)] },
      { input: Campaign, set: { starts: undefined }, leaves: [left(outside)] },
      { input: MetricReading, set: { scenario: "forecast" }, leaves: [left(unjudged(ours), unjudged(outside))] },
    ],
    changed: [
      { input: Channel, set: { name: NAME }, leaves: [rec(Channel, { ...stall, name: NAME, influences: [ours, outside] })] },
      { input: Interaction, set: { outcome: "The road is half shut, so fewer people walk past" }, leaves: [left(ours, half)] },
      { input: Campaign, set: { starts: "2026-04-17" }, leaves: [left({ ...ours, happened_on: "2026-04-17" }, outside)] },
      { input: Campaign, set: { status: "completed" }, leaves: [left(ours, outside)] },
      { input: Campaign, set: { status: "cancelled" }, leaves: [left({ ...unjudged(ours), what: "The test open day was called off" }, outside)] },
      { input: MetricReading, set: { value: 60 }, leaves: [left(nothing(ours), nothing(outside))] },
    ],
    takenBack: [
      { input: Channel, set: { status: "retired" } },
      { input: Interaction, set: null, leaves: [left(ours)] },
      { input: Campaign, set: { status: "cancelled" }, leaves: [left(outside)] },
      { input: MetricReading, set: null, leaves: [left(unjudged(ours), unjudged(outside))] },
    ],
  },
};
