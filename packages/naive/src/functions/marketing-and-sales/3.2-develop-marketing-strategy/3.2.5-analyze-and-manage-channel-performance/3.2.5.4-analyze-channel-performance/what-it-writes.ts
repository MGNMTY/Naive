// What 3.2.5.4 "Analyze channel performance" is to write. It is specified and not built: the element still works out how
// far each channel is from its target and writes nothing, so nobody is asked what to do with one that falls short.
import { create } from "../../../../../engine/program/acts.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { ChannelPerformance } from "../../../../shared/owed.ts";
import { E3_2_5_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const shut: NonNullable<Channel["influences"]>[number] = { id: "test-roadworks", happened_on: "2026-04-06", what: "The road past the test market was shut", origin: "outside", metric: "test-stall-sales", direction: "down", weight: "main" };
const stall: Channel = { id: "test-stall", name: "Test market stall", kind: "owned", status: "active", objectives: [{ id: "sell", statement: "Sell to people who walk past", metric: "test-stall-sales" }], influences: [shut] };
const sales: Metric = { id: "test-stall-sales", status: "active", name: "Test stall sales", information_need: "Does the stall sell enough to be kept?", kind: "base", attribute: "loaves sold in a month", unit: "loaves", target: { value: 100, direction: "up" } };
const month = (id: string, as_of: string, value: number): MetricReading => ({ id, metric: "test-stall-sales", as_of, value, scenario: "actual" });
const expected: MetricReading = { ...month("test-month-4-expected", "2026-04-30", 95), scenario: "forecast" };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const keep = { id: "keep", label: "Keep the stall as it is", why: "The road past the test market was shut, and sales may come back once it opens", proposed_by: by, evidence: ["test-stall"] };
const improve = (march = 80) => ({ id: "improve", label: "Keep the stall and change how it is run", why: `It sold ${march} loaves in March, so there are buyers to win back`, proposed_by: by, evidence: ["test-month-3"] });
const close = (april = 40) => ({ id: "close", label: "Close the stall", why: `It sold only ${april} loaves in April, and closing it frees the time it takes`, proposed_by: by, evidence: ["test-month-4"] });
const short = (april = 40, target = 100) => ({ claim: `It sold ${april} loaves in April against a target of ${target}`, kind: "against" as const, citations: [{ ref: "test-month-4", locator: "value" }, { ref: "test-stall-sales", locator: "target.value" }] });
const fell = { claim: "It sold 40 loaves in April and 80 in March", kind: "against" as const, citations: [{ ref: "test-month-4", locator: "value" }, { ref: "test-month-3", locator: "value" }] };
const cause = { claim: "The road past the test market was shut in April, which is judged the main cause", kind: "for" as const, citations: [{ ref: "test-stall", locator: "influences" }] };
const future: DecisionRecord = { id: "channel-future-test-stall-2026-04", question: "Test market stall falls short. Keep it, change it or close it?", status: "open", candidates: [keep, improve(), close()], reasons: [short(), cause] };
const noTarget: DecisionRecord = { ...future, reasons: [fell, cause] };
const moved = { influences: [{ ...shut, id: "test-move", what: "The test market moved to a side street" }] };
const movedAway: DecisionRecord = {
  ...future, candidates: [{ ...keep, why: "The test market only just moved, and buyers may still find the stall" }, improve(), close()],
  reasons: [short(), { ...cause, claim: "The test market moved to a side street in April, which is judged the main cause" }],
};
const answer = { status: "decided" as const, answer: "close", decided_by: "Test founder", decided_at: "2026-05-05T09:00:00Z" };

export const specification: Specification = {
  activity: E3_2_5_4,
  says: "When a channel falls short of its target, Naive opens a decision that asks whether to keep it, change it or close it, with the reasons on both sides, and a person answers it; how far short it falls is worked out each time and stored nowhere else.",
  inputs: [
    input(Channel, ["id", "name", "objectives", "influences", "status"], {
      missing: { answer: "stop", says: "With no channel there is nothing to judge." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "no aim of the channel names the figure that shows it", says: "Without a figure any judgment would be a guess, so whoever sets the channel's aims is asked for one. Other channels go on." },
      changed: { answer: "start-again", says: "A new cause or a new aim changes the reasons, so an open question is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "stop", says: "A retired channel is closed already." },
    }),
    input(Metric, ["id", "name", "target", "unit", "attribute", "status"], {
      missing: { answer: "use-another", says: "The channel's own earlier readings are used in place of a target, so the question is asked only when results fell." },
      notGoodEnough: { answer: "use-another", when: "it has no target", says: "The channel's own earlier readings are used in its place, as when it is missing." },
      changed: { answer: "start-again", says: "The channel is judged against the new target, and an open question is drawn up again. An answer stands, and what would now be proposed waits on the same record, such as keeping a channel that meets its new target." },
      takenBack: { answer: "use-another", says: "A target nobody holds to any more is not used, and earlier readings take its place." },
    }),
    input(MetricReading, ["metric", "as_of", "value", "scenario"], {
      missing: { answer: "wait", days: 30, says: "What the channel did is not known, so it waits for the first reading and asks for it after 30 days." },
      notGoodEnough: { answer: "wait", days: 30, when: "it is a forecast or a budget and not what happened", says: "A channel is not judged on what was expected of it. Such a reading is left out, and when none of what happened is left it waits for one." },
      changed: { answer: "start-again", says: "The corrected figure goes into an open question. An answer stands, and the new wording waits on the same record for a person. A reading of a later month is a new occasion with a question of its own." },
      takenBack: { answer: "wait", days: 30, says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: ChannelPerformance, meanwhile: "It compares the readings with the target itself, which is what the channel's performance is worked out from." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["channel-future-"] }), DecisionRecord, {
    id: { by: "code", from: ["channel.id", "metric-reading.as_of"], says: "channel-future, the channel's id and the month of the latest real reading. A channel whose question is still open gets no second one: the open one is brought up to date." },
    question: { by: "code", from: ["channel.name"], says: "One question for each channel that falls short, with its name in it." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["channel.influences[].what", "metric-reading.value"], says: "Keep, change and close, each with the case for it. The plan for a change is drawn up afterwards, by 3.2.5.5." },
    reasons: { by: "worker", from: ["metric.target.value", "metric-reading.value", "channel.influences[].what", "channel.influences[].weight"], says: "Code gives the result and the target. A worker says what speaks for the channel and what against, each naming its record." },
  }, {
    fields: ["question", "candidates", "reasons"], until: "a person has answered it",
    after: { field: "proposed", says: "The answer stays in force, and what would now be proposed waits beside it on the same record until a person takes it up or not, named by the id of its option. Keep, change and close are there already, so no option is added." },
  })],
  closes: ["The judgment on each channel and the reasons for it"],
  example: {
    now: "2026-05-01T09:00:00Z",
    business: [rec(Channel, stall), rec(Metric, sales), rec(MetricReading, month("test-month-3", "2026-03-31", 80)), rec(MetricReading, month("test-month-4", "2026-04-30", 40)), rec(MetricReading, expected)],
    leaves: [rec(DecisionRecord, future)],
    missing: [
      { input: Channel, set: null },
      { input: Metric, set: null, leaves: [rec(DecisionRecord, noTarget)] },
      { input: MetricReading, set: null },
    ],
    notGoodEnough: [
      { input: Channel, set: { objectives: [{ id: "sell", statement: "Sell to people who walk past" }] } },
      { input: Metric, set: { target: undefined }, leaves: [rec(DecisionRecord, noTarget)] },
      { input: MetricReading, set: { scenario: "forecast" } },
    ],
    changed: [
      { input: Channel, set: moved, leaves: [rec(DecisionRecord, movedAway)] },
      { input: Metric, set: { target: { value: 60, direction: "up" } }, leaves: [rec(DecisionRecord, { ...future, reasons: [short(40, 60), cause] })] },
      { input: MetricReading, set: { value: 90 }, leaves: [rec(DecisionRecord, { ...future, candidates: [keep, improve(90), close(90)], reasons: [short(90), cause] })] },
    ],
    takenBack: [
      { input: Channel, set: { status: "retired" } },
      { input: Metric, set: { status: "retired" }, leaves: [rec(DecisionRecord, noTarget)] },
      { input: MetricReading, set: null },
    ],
    answered: [{
      record: DecisionRecord, set: answer,
      then: { input: Metric, set: { target: { value: 30, direction: "up" } }, now: "2026-05-10T09:00:00Z", leaves: [rec(DecisionRecord, { ...future, ...answer, proposed: { answer: keep.id, drafted_by: by } })] },
    }],
  },
};
