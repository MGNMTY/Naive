// What 8.1.3's own activity adds to what a person agreed it writes (./what-it-writes.ts): which figures the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activity from the two.
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_1_3_3 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { AIM, inUse, ownFirst, stands } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

/** The figures the business judges its IT as a whole by. The one about cost needs a bill to count. */
const TIME_DOWN = "it-time-down", FAULTS = "it-faults", COST = "it-cost";

export const figures: readonly [Writing, How] = [specOf(writing, E8_1_3_3), {
  title: "Determine IT performance indicators",
  parts: {
    [Metric.id]: {
      named: ["it-cost", "it-faults", "it-time-down"],
      prompt: `Define one figure the business judges its IT as a whole by. The id says which: ${TIME_DOWN} is the time its services were down, ${FAULTS} is how many faults there were, and ${COST} is what IT costs beside what the business earns. It covers all the services together, so do not define a figure for one of them. In the sum, name any service with no hours and any bill with no clear period, and say how each is counted or that it is left out.`,
      items: (read) => {
        const services = read(Service).filter(inUse), goals = ownFirst(read(Goal).filter(stands), AIM), bills = read(SpendRegister).filter(stands);
        if (!services.length || !goals.length) return [];
        const rests: Item["from"] = [[Service, services], [Goal, goals]], settled = { entity: "it" };
        return [...[TIME_DOWN, FAULTS].map((about): Item => ({ about, from: rests, settled })), ...(bills.length ? [{ about: COST, from: [...rests, [SpendRegister, bills] as const], settled }] : [])];
      },
      question: "Is this figure worth watching? Say what you want to know from it, how often you would act on it, the number you want to reach, the reading that would make you do something else, and who reads it.",
      yes: () => ({ status: "active" }),
    },
  },
}];
