// What the silent activities of 13.4.4 "Sustain improvement" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

export const writes: Specifications = {
  "13.4.4.1": {
    leaves: "One new reading says how each improved process does now, and its measure has a starting point and a figure at which a named person steps in.",
    writes: [
      {
        record: Metric, act: "modify", one: "the measure the change was meant to move, one for each improved process",
        only_when: "the measure has no starting point yet", due: { in_order: true, by: "rule" },
        fields: {
          entity: { copied: "process.id" },
          baseline: {
            computed: ["metric-reading.id", "metric-reading.as_of", "metric-reading.count", "project.ends"],
            by: "the last reading taken before the day the change ended, and why: the last reading before the change, over so many runs. With no such reading, the one taken now, and why: nothing was read before the change",
          },
          bands: { asked: "At what figure should somebody look closer, and at what figure must somebody act?" },
          decision_criteria: { asked: "What would you do differently if it reached that figure?" },
          response: { asked: "Who acts when it does, and what do they do first?" },
        },
        example: {
          entity: "test-onboarding",
          baseline: { reading: "test-onboarding-days-2025-10-31", why: "The last reading before the change, over 5 runs" },
          bands: { warning: 6, breach: 8 },
          decision_criteria: "Test value: above 8 days we take on no new client until those waiting have started",
          response: { do: "Test value: look at the last three clients and find the step that waited", by: "test-operations" },
        },
        closes: [1, 2, 5],
      },
      {
        record: MetricReading, act: "create", one: "one reading of each improved process, each time it is watched",
        fields: {
          id: { set: "the measure and the day" }, metric: { copied: "metric.id" }, as_of: { set: "the day of the reading" },
          value: { computed: ["process.measures", "metric.unit"], by: "the figure the process records about its own runs: the days one run takes when the unit is days, and the share that passed on the first try, as a percentage, when it is percent" },
          count: { computed: ["process.measures.runs"], by: "how many runs the figure rests on" },
          source: { set: "the process records" },
          inputs: { computed: ["process.id"], by: "each process read, with the version read" },
        },
        example: {
          id: "test-onboarding-days-2026-01-02", metric: "test-onboarding-days", as_of: "2026-01-02", value: 5, count: 6, source: "the process records",
          inputs: [{ route: "capabilities/processes/test-onboarding", version: "2" }],
        },
        closes: [4],
      },
      asks({
        from: "13.4.4.1", wants: Goal, subject: "improvement-that-holds", of: { field: "metric.id", id: "test-onboarding-days" }, closes: [3], drawn: ["project.benefits", "metric.name", "metric.unit"], basis: ["project/test-faster-onboarding", "metric/test-onboarding-days"],
        only_when: "the measure has no target yet", due: { in_order: true, by: "rule" },
        saying: "the figure the improved process is to reach and hold, and the day it should be there",
        about: "Test value: onboarding a client takes 4 days or fewer by March 31, and stays there.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the change that was made, when it ended and what it promised to move", needed: true,
        missing: { wait: "With no change made there is no improvement to watch. It opens once a change has been put in place." },
        good: {
          id: "test-faster-onboarding", name: "Test faster onboarding", purpose: "Test value", sponsor: "test-founder", status: "completed", ends: "2025-11-30",
          benefits: [{ what: "Clients start sooner", metric: "test-onboarding-days", target: 4, due: "2026-03-31" }],
        },
        poor: { when: "what it promised names no measure", like: { benefits: [{ what: "Clients start sooner" }] }, then: { ask: "What figure should this change have moved, and to what?" } },
        changed: { go_on: "A new promise only changes the figure the next reading is set beside. Readings already taken say what was true that day." },
        taken_back: { mark: "The starting point is marked, because without the change there is no before and after." },
      },
      {
        record: Process, for: "the improved process and what its runs show", needed: true,
        missing: { wait: "It opens once the changed way of working is written as a process." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          measures: { runs: 6, cycle_time_days: 5, rework_rate: 0, first_pass_yield: 1, as_of: "2026-01-02" },
        },
        poor: { when: "the new way is still a draft", like: { status: "draft" }, then: { wait: "Nobody works the new way yet. It opens once the process is active." } },
        changed: { mark: "When its steps change again, the starting point is marked: a later figure may be due to the newer change and not to this one." },
        taken_back: { wait: "Watching stops until a process stands in its place. The readings taken are kept." },
      },
      {
        record: Metric, for: "how the figure is worked out, which the change named", needed: true,
        missing: { wait: "It opens once 13.4.2.7 has said how the change is measured." },
        good: {
          id: "test-onboarding-days", name: "Days to onboard a client", information_need: "Test value: did the new onboarding make it faster?", kind: "derived",
          attribute: "days from trigger to done", unit: "days", measurement_function: "median days from a client signing to their first day", status: "active",
        },
        poor: { when: "it has been retired", like: { status: "retired" }, then: { ask: "Which measure now shows whether the change held?" } },
        changed: { propose_again: "A figure worked out another way cannot be set beside the old starting point, so a new starting point is proposed." },
        taken_back: { mark: "Its readings are marked, because what they measured no longer stands." },
      },
      {
        record: MetricReading, for: "the last figure before the change, and those taken since", needed: false,
        missing: { go_on: "The reading taken now becomes the starting point, and why says that nothing was read before the change.", leaves: [{ write: 0, is: { baseline: { reading: "test-onboarding-days-2026-01-02", why: "Nothing was read before the change" } } }] },
        good: { id: "test-onboarding-days-2025-10-31", metric: "test-onboarding-days", as_of: "2025-10-31", value: 9, count: 5 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: { go_on: "It is still the starting point, and why says it rests on one run.", leaves: [{ write: 0, is: { baseline: { reading: "test-onboarding-days-2025-10-31", why: "The last reading before the change, over 1 run" } } }] } },
        changed: { propose_again: "When the old figure is corrected, the starting point is worked out again." },
        taken_back: { propose_again: "The reading before it is proposed as the starting point." },
      },
    ],
    tries: [
      {
        when: "another process with another measure and other runs",
        reads: {
          project: { id: "test-faster-packing", benefits: [{ what: "Clients start sooner", metric: "test-packing-days", target: 4, due: "2026-03-31" }] },
          process: { id: "test-packing", measures: { runs: 8, cycle_time_days: 6, rework_rate: 0, first_pass_yield: 1, as_of: "2026-01-02" } },
          metric: { id: "test-packing-days" }, "metric-reading": { id: "test-packing-days-2025-10-31", metric: "test-packing-days" },
        },
        leaves: [
          { write: 0, is: { entity: "test-packing", baseline: { reading: "test-packing-days-2025-10-31", why: "The last reading before the change, over 5 runs" } } },
          { write: 1, is: { id: "test-packing-days-2026-01-02", metric: "test-packing-days", value: 6, count: 8, inputs: [{ route: "capabilities/processes/test-packing", version: "2" }] } },
          { write: 2, is: { id: "wants-goal--goal--improvement-that-holds-test-packing-days", basis: ["project/test-faster-packing", "metric/test-packing-days"] } },
        ],
      },
      {
        when: "the only reading there is was taken after the change ended", reads: { "metric-reading": { id: "test-onboarding-days-2025-12-15", as_of: "2025-12-15" } },
        leaves: [{ write: 0, is: { baseline: { reading: "test-onboarding-days-2026-01-02", why: "Nothing was read before the change" } } }],
      },
      {
        when: "the measure is a percentage and has its starting point and its target",
        reads: {
          project: { benefits: [{ what: "Clients start right the first time", metric: "test-started-right", target: 95 }] },
          process: { measures: { runs: 6, cycle_time_days: 5, rework_rate: 0.5, first_pass_yield: 0.5, as_of: "2026-01-02" } },
          metric: {
            id: "test-started-right", name: "Clients started right the first time", attribute: "runs that passed on the first try", unit: "percent", measurement_function: "runs that passed on the first try, over all runs",
            entity: "test-onboarding", baseline: { reading: "test-started-right-2025-10-31", why: "The last reading before the change, over 5 runs" }, target: { value: 95, direction: "up" },
          },
          "metric-reading": { id: "test-started-right-2025-10-31", metric: "test-started-right", value: 40 },
        },
        leaves: [{ write: 0, not_written: true }, { write: 1, is: { id: "test-started-right-2026-01-02", metric: "test-started-right", value: 50 } }, { write: 2, not_written: true }],
      },
    ],
    left: [{ contents: [6], why: "It is worked out whenever it is shown, by setting the latest reading beside the figure the change promised. Nothing stores it." }],
  },
  "13.4.4.2": {
    leaves: "The look back on a finished change holds what everyone in it had to say and what will be done about it, and any practice worth repeating stands as an article others can find.",
    writes: [
      {
        record: Postmortem, act: "modify", one: "the look back 13.4.3.5 started when the change ended. What it holds stays, and what the others say is added to it",
        fields: {
          impact: { written: ["project.problem", "project.benefits", "metric-reading.value"], saying: "who gained or lost by it, and by how much where there is a figure" },
          participants: { asked: "Who made this change, and who has to work with the result? Were they all asked?" },
          analysis: { asked: "How did you gather these lessons: a talk together, one to one, or from the records?" },
          went_well: { asked: "What worked that you would do the same way again?" },
          contributing_causes: { asked: "What else in the way you worked made the hard parts hard? Name the way of working, not a person." },
          lessons: { asked: "What else should somebody making the next change be told?" },
          actions: { asked: "What will be done about each lesson, by whom and by when?" },
        },
        example: {
          impact: "Test value: clients start 4 days sooner than the 9 days it took before",
          participants: ["test-founder", "test-operations"], analysis: { method: "a talk together after the last step", evidence: ["project/test-faster-onboarding"] },
          went_well: ["Trying it with one client first"], contributing_causes: ["The old form stayed open beside the new one", "Nobody was told on which day to stop using the old form"],
          lessons: ["Close the old way on the day the new one starts", "Name the day out loud, and say who closes the old way"],
          actions: [
            { action: "Test value: close the old form", kind: "corrective", owner: "test-operations", due: "2026-01-16", status: "open" },
            { action: "Test value: add closing the old way to the list for every change", kind: "preventive", owner: "test-operations", due: "2026-01-31", status: "open" },
          ],
        },
        closes: [2, 3, 4, 5, 8],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one article for each practice from the change that others could repeat",
        only_when: "a person says that a practice from the change is worth repeating elsewhere", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "the words practice-from, the change and the day" },
          title: { written: ["project.name", "project.method"], saying: "the practice, in the words somebody would search for" },
          issue: { written: ["project.problem", "project.issues"], saying: "the trouble the practice avoids" },
          environment: { written: ["project.kind", "project.method"], saying: "the kind of change it suits, and where it does not" },
          resolution: { asked: "How is it done, step by step, so somebody who was not there could do it?" },
          category: { asked: "Under which of your subjects would somebody look for this?" },
          keywords: { written: ["project.kind", "project.milestones"], saying: "the stage of a change it belongs to, and the words a person would search for" },
          status: { set: "draft" },
        },
        example: {
          id: "practice-from-test-faster-onboarding-2026-01-02", title: "Test value: try a change with one client first", issue: "A new way fails in front of every client at once",
          environment: "A change to work that clients see. It does not suit a change the law sets a date for.",
          resolution: "Pick one client who will tell you the truth. Run the new way with them. Fix what they trip on. Then move the rest.",
          category: "Making changes", keywords: ["trying out", "first client", "roll out"], status: "draft",
        },
        closes: [6, 7],
      },
    ],
    reads: [
      {
        record: Project, for: "the change the lessons come from, and what got in its way", needed: true,
        missing: { wait: "There is nothing to learn from until a change has been made." },
        good: {
          id: "test-faster-onboarding", name: "Test faster onboarding", purpose: "Test value", sponsor: "test-founder", status: "completed", kind: "process", ends: "2025-11-30",
          problem: "Test value: clients waited nine days", method: "Tried with one client, then moved the rest",
          issues: [{ id: "old-form", what: "Test value: staff kept using the old form", owner: "test-operations" }], benefits: [{ what: "Clients start sooner", metric: "test-onboarding-days", target: 4 }],
        },
        poor: { when: "the work is still going on", like: { status: "active" }, then: { wait: "It opens on the day the change ends, while people still remember it. A cancelled change is looked back on too." } },
        changed: { go_on: "The look back tells what happened up to its own date. Later edits to the project do not alter that." },
        taken_back: { mark: "The look back is marked, because the change it names is no longer on record." },
      },
      {
        record: MetricReading, for: "whether the change held, which 13.4.4.1 reads", needed: false,
        missing: { go_on: "The look back says no figure was taken, and rests on what people say.", leaves: [{ write: 0, is: { impact: "Test value: clients waited nine days before and were to wait four. No figure was taken since, so this rests on what people say" } }] },
        good: { id: "test-onboarding-days-2026-01-02", metric: "test-onboarding-days", as_of: "2026-01-02", value: 5, count: 6 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: { go_on: "The figure is given with the words that it is one run and proves little.", leaves: [{ write: 0, is: { impact: "Test value: one client started 4 days sooner than the 9 days it took before. It is one run and proves little" } }] } },
        changed: { mark: "A corrected figure marks the look back, because its impact quotes the old one." },
        taken_back: { mark: "The impact is marked, because the figure behind it is gone." },
      },
      {
        record: Postmortem, for: "the look back started when the change ended, and earlier ones, so that a lesson already learned is seen to come back", needed: true,
        missing: { wait: "It opens once 13.4.3.5 has ended the change and started the look back. A second one beside it would split the lessons in two." },
        good: {
          id: "looking-back-on-test-faster-onboarding", title: "Looking back on test faster onboarding", date: "2025-11-30", trigger: "requested", project: "test-faster-onboarding",
          summary: "Test value: onboarding moved to one shared list. The first two weeks were slow because the old form was still in use.",
          contributing_causes: ["The old form stayed open beside the new one"], lessons: ["Close the old way on the day the new one starts"],
          actions: [{ action: "Test value: close the old form", kind: "corrective", owner: "test-operations", due: "2026-01-16", status: "open" }], status: "draft",
        },
        poor: { when: "a person has already reviewed it", like: { status: "reviewed" }, then: { ask: "This look back was already read and agreed. Has something come up since that should be added?" } },
        changed: { propose_again: "When somebody edits it while the others are being asked, their words are kept and the additions are put forward again beside them." },
        taken_back: { mark: "Each article made from it is marked, because the change it was learned from is no longer looked back on." },
      },
    ],
    tries: [
      {
        when: "it is another change", reads: { project: { id: "test-faster-packing" }, postmortem: { id: "looking-back-on-test-faster-packing", project: "test-faster-packing" } },
        leaves: [{ write: 1, is: { id: "practice-from-test-faster-packing-2026-01-02" } }],
      },
    ],
    left: [{ contents: [1], why: "13.4.3.5 wrote on the look back which change it is about. This activity reads it there and does not change it." }],
  },
  "13.4.4.3": {
    leaves: "A plan to put right a process that slipped back is asked for, with its cause, its owner and the day it is checked, and if a step has to change there is a draft for a person to approve. What slipped and by how much stands as an improvement to make.",
    writes: [
      {
        record: Process, act: "create", one: "one draft that would take over from the process that slipped, which stands until a person approves the draft",
        only_when: "a look back that a person has reviewed names what let it slip", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["process.id"], by: "the id of the process it would replace with 2 after it, or with the next number when it already ends in one" },
          name: { copied: "process.name" }, purpose: { copied: "process.purpose" }, owner: { copied: "process.owner" }, trigger: { copied: "process.trigger" },
          steps: { written: ["process.steps", "postmortem.contributing_causes"], saying: "the same steps, with only the one that let it slip changed" },
          replaces: { copied: "process.id" },
          change_note: { written: ["metric-reading.value", "metric.bands", "metric.unit"], saying: "what slipped, by how much, and which step differs because of it" },
          status: { set: "draft" },
        },
        example: {
          id: "test-onboarding-2", name: "Test onboarding", purpose: "Test value", owner: "test-founder", trigger: "A client signs",
          steps: [{ id: "send-form", do: "Test value: send the new form. The old one is closed.", by: "test-operations" }, { id: "first-call", do: "Hold the first call", by: "test-founder" }],
          replaces: "test-onboarding", change_note: "Test value: onboarding went back to 9 days, past the 8 where we act. The old form is now closed.", status: "draft",
        },
        closes: [5],
      },
      asks({
        from: "13.4.4.3", wants: CorrectiveAction, subject: "improvement-slipped-back", of: { field: "metric-reading.id", id: "test-onboarding-days-2025-12-31" }, closes: [3, 4, 7], drawn: ["metric-reading.value", "metric.name", "metric.response", "postmortem.contributing_causes", "process.owner"],
        basis: ["metric-reading/test-onboarding-days-2025-12-31", "metric/test-onboarding-days", "postmortem/looking-back-on-test-faster-onboarding", "process/test-onboarding"],
        saying: "why it slipped as a condition and not a person, who answers for the plan, each step with its owner and day, and who looks again later to see that it worked",
        about: "Test value: onboarding is back to 9 days because the old form is still open. The founder answers for it. Operations closes the form by January 9. Somebody other than operations checks on February 5 that it takes 4 days again.",
      }),
      {
        record: ProcessImprovement, act: "create", one: "one for each reading that shows an improvement slipping back",
        fields: {
          id: { computed: ["process.id", "metric-reading.as_of"], by: "the words slipped-back, the process and the day of the reading" },
          title: { computed: ["process.name"], by: "the name of the process, then the words slipped back" },
          process: { copied: "process.id" },
          problem: { written: ["process.name", "metric.name", "metric.unit", "metric.bands", "metric-reading.value"], saying: "what is not good enough now, in figures, and what it costs where a record says so" },
          found_on: { set: "the day it was seen" },
          seen_in: { computed: ["metric-reading.id"], by: "the reading that showed it, as type/id" },
          metric: { copied: "metric.id" },
          status: { set: "proposed" },
        },
        example: {
          id: "slipped-back-test-onboarding-2025-12-31", title: "Test onboarding slipped back", process: "test-onboarding",
          problem: "Test value: onboarding takes 9 days again, past the 8 where we act and far from the 4 it is meant to take.",
          found_on: "2026-01-02", seen_in: ["metric-reading/test-onboarding-days-2025-12-31"], metric: "test-onboarding-days", status: "proposed",
        },
        closes: [1, 2, 6],
      },
    ],
    reads: [
      {
        record: MetricReading, for: "the figure that shows the improvement slipping", needed: true,
        missing: { wait: "It opens when 13.4.4.1 reads a figure past the point where somebody must act." },
        good: { id: "test-onboarding-days-2025-12-31", metric: "test-onboarding-days", as_of: "2025-12-31", value: 9, count: 6 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: { wait: "One slow run is not a slide. It opens once more runs show the same." } },
        changed: { propose_again: "When a corrected figure is back within bounds, the draft is proposed for withdrawal. When it is worse, the draft is written again." },
        taken_back: { mark: "The draft and the request are marked, because nothing now shows that it slipped." },
      },
      {
        record: Project, for: "the change that was to move the measure, so that only an improvement counts as one that slipped, and the look back on it is the one read", needed: true,
        missing: { wait: "With no change made, no improvement can slip back. It opens once a change has been put in place." },
        good: {
          id: "test-faster-onboarding", name: "Test faster onboarding", purpose: "Test value", sponsor: "test-founder", status: "completed", ends: "2025-11-30",
          benefits: [{ what: "Clients start sooner", metric: "test-onboarding-days", target: 4, due: "2026-03-31" }],
        },
        poor: { when: "it was to move another measure", like: { benefits: [{ what: "Fewer calls", metric: "test-calls", target: 4, due: "2026-03-31" }] }, then: { wait: "No change was to move this figure, so it is no improvement that slipped. It opens once the figure of a change slips." } },
        changed: { go_on: "The figure is judged by its measure. A new promise only decides whether that measure is one a change was to move." },
        taken_back: { mark: "The draft and the request are marked, because no change stands behind the figure any more." },
      },
      {
        record: Metric, for: "the figure at which somebody must act, and who that is", needed: true,
        missing: { wait: "It opens once 13.4.4.1 has said when to act on this process." },
        good: {
          id: "test-onboarding-days", name: "Days to onboard a client", information_need: "Test value: did the new onboarding make it faster?", kind: "derived", attribute: "days from trigger to done", unit: "days",
          target: { value: 4, direction: "down" }, bands: { warning: 6, breach: 8 }, response: { do: "Test value: find the step that waited", by: "test-operations" },
        },
        poor: { when: "no figure says when to act", like: { bands: {} }, then: { ask: "How far may this slip before it has to be put right?" } },
        changed: { propose_again: "The reading is set against the new figure. If it is no longer past it, the draft is proposed for withdrawal." },
        taken_back: { mark: "The draft is marked, because nothing says any longer that the process fell short." },
      },
      {
        record: Process, for: "the steps as they stand, to change only what let it slip", needed: true,
        missing: { wait: "There are no steps to put right until the process is written down." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          steps: [{ id: "send-form", do: "Send the form", by: "test-operations" }, { id: "first-call", do: "Hold the first call", by: "test-founder" }],
        },
        poor: { when: "it is already retired", like: { status: "retired" }, then: { wait: "Nobody works this way any more, so there is nothing to put right." } },
        changed: { propose_again: "The draft is written again from the steps as they now stand, so nobody's later edit is lost." },
        taken_back: { mark: "The draft is marked, because it would replace a process that is gone." },
      },
      {
        record: Postmortem, for: "why it slipped, when somebody has already looked back on the change", needed: false,
        missing: { go_on: "The request says the cause is not yet known, and finding it becomes the first step of the plan. No step is changed before then.", leaves: [
          { write: 0, not_written: true },
          { write: 1, is: {
            about: "Test value: onboarding is back to 9 days and the cause is not yet known. The founder answers for it. Operations first finds the step that waited, by January 9. Somebody other than operations checks on February 5 that it takes 4 days again.",
            basis: ["metric-reading/test-onboarding-days-2025-12-31", "metric/test-onboarding-days", "process/test-onboarding"],
          } },
        ] },
        good: {
          id: "looking-back-on-test-faster-onboarding", title: "Looking back on test faster onboarding", date: "2025-11-30", trigger: "requested", project: "test-faster-onboarding", summary: "Test value",
          contributing_causes: ["The old form stayed open beside the new one"], actions: [], status: "reviewed",
        },
        poor: { when: "no person has read it yet", like: { status: "draft" }, then: { go_on: "Its cause is given as likely and not as settled, and no step is changed until a person has read it.", leaves: [
          { write: 0, not_written: true },
          { write: 1, is: { about: "Test value: onboarding is back to 9 days, likely because the old form is still open, which nobody has confirmed. The founder answers for it. Operations checks that first, and closes the form by January 9. Somebody other than operations checks on February 5 that it takes 4 days again." } },
        ] } },
        changed: { propose_again: "When the cause turns out to be another, a different step is changed." },
        taken_back: { mark: "The draft is marked, because the reason for the changed step is gone." },
      },
    ],
    tries: [
      {
        when: "another process, which was replaced once before",
        reads: {
          process: { id: "test-welcome-2", name: "Test welcome", purpose: "Test value: a client feels at home", owner: "test-partner", trigger: "A client pays" },
          metric: { id: "test-welcome-days" }, "metric-reading": { id: "test-welcome-days-2025-12-31", metric: "test-welcome-days" }, postmortem: { id: "looking-back-on-test-faster-welcome", project: "test-faster-welcome" },
          project: { id: "test-faster-welcome", benefits: [{ what: "Clients start sooner", metric: "test-welcome-days", target: 4, due: "2026-03-31" }] },
        },
        leaves: [
          { write: 0, is: { id: "test-welcome-3", name: "Test welcome", purpose: "Test value: a client feels at home", owner: "test-partner", trigger: "A client pays", replaces: "test-welcome-2" } },
          { write: 1, is: {
            about: "Test value: onboarding is back to 9 days because the old form is still open. The partner answers for it. Operations closes the form by January 9. Somebody other than operations checks on February 5 that it takes 4 days again.",
            id: "wants-corrective-action--corrective-action--improvement-slipped-back-test-welcome-days-2025-12-31",
            basis: ["metric-reading/test-welcome-days-2025-12-31", "metric/test-welcome-days", "postmortem/looking-back-on-test-faster-welcome", "process/test-welcome-2"],
          } },
          { write: 2, is: { id: "slipped-back-test-welcome-2-2025-12-31", title: "Test welcome slipped back", process: "test-welcome-2", seen_in: ["metric-reading/test-welcome-days-2025-12-31"], metric: "test-welcome-days" } },
        ],
      },
    ],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
