// What the silent activities of 13.1.4 "Manage process performance" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.1.4.1": {
    leaves: "The training one process needs is asked for, with who needs it and which step they cannot do yet, and once it has been given, so is a line for each person who did it.",
    writes: [
      asks({
        from: "13.1.4.1", wants: TrainingPlan, subject: "steps-nobody-can-do-alone", of: { field: "process.id", id: "test-onboarding" }, closes: [1, 2, 4, 6, 7],
        drawn: ["process.name", "process.steps", "process.owner", "skill.name", "skill.held_by", "skill.needed_by", "metric-reading.value"], basis: ["process/test-onboarding", "skill/test-checking-an-order", "metric-reading/test-orders-redone-2026-01-01"],
        saying: "which steps of which process someone cannot do yet, who they are, the level they need, a way to teach it with its dates, hours and cost, and the figure on that process to read before and after",
        about: "Test value: the helper cannot yet check an order alone, a step of test onboarding, and level 2 is needed. Teach it on the job from January 5 to 16, three hours in all, at no cost. 20 in 100 orders are redone today, so read that figure again afterwards.",
      }),
      asks({
        from: "13.1.4.1", wants: TrainingRecord, subject: "steps-now-done-alone", of: { field: "process.id", id: "test-onboarding" }, closes: [8], only_when: "a person says that someone has done the training", due: { in_order: true, by: "person" }, drawn: ["process.name", "skill.id", "skill.needed_by"], basis: ["process/test-onboarding", "skill/test-checking-an-order"],
        saying: "one line for each person taught: the day, whether they finished, and whether they can now do the step alone",
        asked: "Who has done the training, on what day did they finish, and can they do the step alone now?",
        about: "Test value: the helper finished on January 16 and has checked three orders alone since.",
      }),
    ],
    reads: [
      {
        record: Process, for: "the steps to be taught, and the role that does each one", needed: true,
        missing: { wait: "Training teaches the steps of a process. It opens once a process is written down." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          steps: [{ id: "check-the-order", do: "Check the order against the contract", by: "test-operations" }],
        },
        poor: { when: "it has no steps", like: { steps: [] }, then: { ask: "What are the steps of this process, and who does each one?" } },
        changed: { propose_again: "A step that is new or done differently is compared with what people can do. If someone cannot do it, a new request is raised for that step alone." },
        taken_back: { mark: "The request is marked, so nobody is taught a process the business does not run." },
      },
      {
        record: Skill, for: "what the steps need, who can do it now and at what level", needed: true,
        missing: { ask: "Is there a step in this process that someone who does it cannot do alone yet? Which step, and who?" },
        good: {
          id: "test-checking-an-order", name: "Test value: checking an order", status: "active",
          held_by: [{ person: "test-helper", level: 1 }], needed_by: [{ role: "test-operations", level: 2 }],
        },
        poor: {
          when: "everyone who needs the skill already has it at the level the work needs", like: { held_by: [{ person: "test-helper", level: 2 }] },
          then: { wait: "There is nothing to teach. It opens when a role needs a skill at a level nobody in it has." },
        },
        changed: { propose_again: "If more people need it or the level goes up, the request is raised again for the difference. If the gap has closed, the request is withdrawn before money is spent." },
        taken_back: { mark: "The request is marked, because the gap it named is no longer known to be there." },
      },
      {
        record: MetricReading, for: "how the process runs today, to compare with after the training", needed: false,
        missing: { go_on: "The request says there is no figure yet, and asks for the step to be watched once before and once after.", leaves: [{ write: 0, is: { about: "Test value: the helper cannot yet check an order alone, a step of test onboarding, and level 2 is needed. Teach it on the job from January 5 to 16, three hours in all, at no cost. There is no figure on this step yet, so watch it once before and once after.", basis: ["process/test-onboarding", "skill/test-checking-an-order"] } }] },
        good: { id: "test-orders-redone-2026-01-01", metric: "test-orders-redone", as_of: "2026-01-01", value: 20, count: 25 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: { go_on: "One run shows nothing, so the figure is left out, the request says so, and it does not rest on that reading.", leaves: [{ write: 0, is: { about: "Test value: the helper cannot yet check an order alone, a step of test onboarding, and level 2 is needed. Teach it on the job from January 5 to 16, three hours in all, at no cost. No figure is given, because nothing but a single run has been counted.", basis: ["process/test-onboarding", "skill/test-checking-an-order"] } }] } },
        changed: { go_on: "Later readings are what the training is judged by. The request keeps the one from before it, so there is something to compare with." },
        taken_back: { mark: "The request is marked to have another figure from before the training put in its place." },
      },
    ],
    tries: [
      {
        when: "another process, another skill and another figure", reads: { process: { id: "test-packing" }, skill: { id: "test-reading-a-label" }, "metric-reading": { id: "test-orders-redone-2025-12-15", as_of: "2025-12-15" } },
        leaves: [
          { write: 0, is: { id: "wants-training-plan--training-plan--steps-nobody-can-do-alone-test-packing", basis: ["process/test-packing", "skill/test-reading-a-label", "metric-reading/test-orders-redone-2025-12-15"] } },
          { write: 1, is: { id: "wants-training-record--training-record--steps-now-done-alone-test-packing", basis: ["process/test-packing", "skill/test-reading-a-label"] } },
        ],
      },
    ],
    left: [{ contents: [3, 5], why: "A need in a training plan names the process it is for. This activity asks for the plan and does not write it, and the words of the request name the process. A training plan has no field yet for who in the business gives the training." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
