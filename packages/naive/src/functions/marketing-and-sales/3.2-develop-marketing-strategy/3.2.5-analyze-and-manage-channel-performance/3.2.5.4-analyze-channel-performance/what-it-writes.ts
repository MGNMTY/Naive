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

const stall: Channel = { id: "test-stall", name: "Test market stall", kind: "owned", status: "active", objectives: [{ id: "sell", statement: "Sell to people who walk past", metric: "test-stall-sales" }], influences: [{ id: "test-roadworks", happened_on: "2026-04-22", what: "The road past the test market was shut", origin: "outside", direction: "down", weight: "main" }] };
const sales: Metric = { id: "test-stall-sales", name: "Test stall sales", information_need: "Does the stall sell enough to be worth the day?", kind: "base", attribute: "loaves sold in a month", unit: "loaves", target: { value: 100, direction: "up" } };
const month = (id: string, as_of: string, value: number): MetricReading => ({ id, metric: "test-stall-sales", as_of, value });
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const keep = { id: "keep", label: "Keep the stall as it is", why: "The road was shut, and sales may come back when it opens", proposed_by: by, evidence: ["test-stall"] };
const improve = { id: "improve", label: "Keep the stall and change how it is run", why: "It sold more in March, so buyers are there to be won back", proposed_by: by, evidence: ["test-month-3"] };
const close = { id: "close", label: "Close the stall", why: "The day it takes could go to a channel that sells more", proposed_by: by, evidence: ["test-month-4"] };
const short = { claim: "It sold 40 loaves in April against a target of 100", kind: "against" as const, citations: [{ ref: "test-month-4", locator: "value" }, { ref: "test-stall-sales", locator: "target.value" }] };
const fell = { claim: "It sold 40 loaves in April and 80 in March", kind: "against" as const, citations: [{ ref: "test-month-4", locator: "value" }, { ref: "test-month-3", locator: "value" }] };
const cause = { claim: "The road past the test market was shut in April", kind: "for" as const, citations: [{ ref: "test-stall", locator: "influences" }] };
const future: DecisionRecord = { id: "channel-future-test-stall", question: "Test market stall falls short. Keep it, change it or close it?", status: "open", candidates: [keep, improve, close], reasons: [short, cause] };

export const specification: Specification = {
  activity: E3_2_5_4,
  says: "When a channel falls short of its target, Naive opens a decision that asks whether to keep it, change it or close it, with the reasons on both sides, and a person answers it; how far short it falls is worked out each time and stored nowhere else.",
  inputs: [
    input(Channel, ["name", "objectives", "influences", "status"], {
      missing: { answer: "stop", says: "With no channel there is nothing to judge." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "no aim of the channel names the figure that shows it", says: "Without a figure any judgment would be a guess, so whoever sets the channel's aims is asked for one." },
      changed: { answer: "start-again", says: "A new cause or a new aim changes the reasons, so an open question is drawn up again. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "stop", says: "A retired channel is closed already." },
    }),
    input(Metric, ["name", "target", "unit", "attribute"], {
      missing: { answer: "use-another", says: "The channel's own earlier readings are used in place of a target, so the question is asked only when results fell." },
      notGoodEnough: { answer: "use-another", when: "it has no target", says: "The channel's own earlier readings are used in its place, as when it is missing." },
      changed: { answer: "start-again", says: "The channel is judged against the new target. An open question is drawn up again, or says that the target is now met. One a person has answered stays." },
      takenBack: { answer: "use-another", says: "A target nobody holds to any more is not used, and earlier readings take its place." },
    }),
    input(MetricReading, ["metric", "as_of", "value"], {
      missing: { answer: "wait", days: 30, says: "What the channel did is not known, so it waits for the first reading and asks for it after 30 days." },
      notGoodEnough: { answer: "wait", days: 30, when: "the readings are all of a forecast and none is of what happened", says: "A channel is not judged on what was expected of it, so it waits for a real figure." },
      changed: { answer: "start-again", says: "The corrected figure goes into an open question. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "wait", days: 30, says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: ChannelPerformance, meanwhile: "It compares the readings with the target itself, which is what the channel's performance is worked out from." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["channel-future-"] }), DecisionRecord, {
    question: { by: "code", from: ["channel.name"], says: "One question for each channel that falls short, with its name in it." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["channel.influences[].what", "metric-reading.value"], says: "Keep, change and close, each with the case for it. The plan for a change is drawn up afterwards, by 3.2.5.5." },
    reasons: { by: "worker", from: ["metric.target.value", "metric-reading.value", "channel.influences[].weight"], says: "Code gives the result and the target. A worker says what speaks for the channel and what against, each naming its record." },
  })],
  closes: ["The judgment on each channel and the reasons for it"],
  example: {
    business: [rec(Channel, stall), rec(Metric, sales), rec(MetricReading, month("test-month-3", "2026-03-31", 80)), rec(MetricReading, month("test-month-4", "2026-04-30", 40))],
    leaves: [rec(DecisionRecord, future)],
    missing: [
      { input: Channel, set: null },
      { input: Metric, set: null, leaves: [rec(DecisionRecord, { ...future, reasons: [fell, cause] })] },
      { input: MetricReading, set: null },
    ],
    notGoodEnough: [
      { input: Metric, set: { target: undefined }, leaves: [rec(DecisionRecord, { ...future, reasons: [fell, cause] })] },
      { input: MetricReading, set: { scenario: "forecast" } },
    ],
    changed: [{ input: Metric, set: { target: { value: 60, direction: "up" } }, leaves: [rec(DecisionRecord, { ...future, reasons: [{ ...short, claim: "It sold 40 loaves in April against a target of 60" }, cause] })] }],
    takenBack: [{ input: Channel, set: { status: "retired" } }],
  },
};
