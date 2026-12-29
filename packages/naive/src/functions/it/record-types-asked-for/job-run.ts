import { E8_3_7_6, E8_7_3_1, E8_7_6_2, E8_7_6_8 } from "../handles.ts";
import type { AskedFor } from "./shape.ts";

export const jobRun: AskedFor = {
  type: "job-run",
  fact: "One job that was due at this hour ran and ended this way, or never started.",
  class: "transactional",
  why_class: "It happened once at one hour. The next night's run is another record.",
  writers: [E8_7_6_2],
  lifecycle: null,
  folder: "it/job-runs",
  standard: "ISO/IEC 20000-1:2018 clause 8.1, operational planning and control",
  required: ["job", "due", "outcome"],
  fields: {
    "job": [{ id: "it-calendar-entry" }, "The job or backup on the calendar that ran, or that should have"],
    "due": ["moment", "When it should have started"],
    "began": ["moment", "When it began. Left out when it never started"],
    "ended": ["moment", "When it ended. Left out when it never started"],
    "outcome": [{ one_of: ["completed", "failed", "stopped", "never-started"] }, "How it ended"],
    "whole": [{ one_of: ["yes", "no", "not-checked"] }, "Whether what it made was opened after the run and is complete and readable. Left out when it made nothing"],
  },
  holds: [
    { activity: E8_3_7_6, at: 1, fields: ["job", "due", "outcome", "whole"] },
    { activity: E8_7_3_1, at: 5, fields: ["outcome", "began", "ended"] },
    { activity: E8_7_6_2, at: 2, fields: ["outcome", "whole"] },
    { activity: E8_7_6_8, at: 2, fields: ["job", "due", "outcome", "whole"] },
  ],
  computed: {
    "tries": "The tries are the runs of the same job that were due at the same hour, counted.",
    "checked_by": "A copy that is brought back to prove that it works is an exercise of a continuity plan, and that record says what was opened.",
    "done": "What was done about a run that hurt a service is on the incident it opened.",
    "incident": "The incident says what raised it and which systems it touched, so it is found from there.",
  },
  not_instead: {
    "trace-span": "It is one step of an agent's own work. It cannot say that something was due and never started.",
    "metric-reading": "It holds one figure for one day or period. It cannot say that a run failed, or that what it made is broken.",
    "evidence": "It is the result of a check on a piece of work, a product or a skill, and it cannot be about a job on the calendar.",
    "exercise": "It is a planned trial of a continuity plan, such as bringing one backup back, and not the backup that ran last night.",
    "work-order": "It is work that people do on one thing the business owns, with a cost and a yes from a person. Upkeep on the calendar ends there, and a job that runs by itself does not.",
  },
  inputs: {
    missing: "When a job runs that is on no calendar, no run is recorded, and whoever plans the jobs is told that it ran without an entry.",
    poor: "When the tool says that a job ended and not whether its result is good, the run is recorded as completed and its result as not checked.",
    changed: "When a job is given another hour, the runs that follow are held against the new hour, and those before it keep the hour they were due at.",
    taken_back: "When a job leaves the calendar, nothing falls due any more, and the runs from before still show how it did.",
  },
};
