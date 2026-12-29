// The contents of IT's register that wait for a record type somebody else drafted. Its owner decides each type.
import { E8_1_1_1, E8_1_1_2, E8_1_2_4, E8_1_3_4, E8_1_3_5, E8_1_4_1, E8_1_4_2, E8_1_4_4, E8_1_4_5, E8_1_4_6, E8_1_4_7, E8_1_4_9, E8_1_5_2, E8_1_5_5, E8_1_5_6, E8_1_5_7, E8_1_6_1, E8_1_6_3, E8_1_6_4, E8_1_7_2, E8_1_7_3, E8_2_1_1, E8_2_1_2, E8_2_1_3, E8_2_1_4, E8_2_2_1, E8_2_2_3, E8_2_2_4, E8_2_2_5, E8_2_3_3, E8_2_3_4, E8_2_4_4, E8_2_4_5, E8_2_5_3, E8_2_5_4, E8_2_5_5, E8_2_5_6, E8_2_5_7, E8_2_5_8, E8_2_5_9, E8_2_6_1, E8_2_6_2, E8_2_6_3, E8_2_7_1, E8_2_7_2, E8_2_7_3, E8_2_7_6, E8_2_7_7, E8_3_1_1, E8_3_1_2, E8_3_2_3, E8_3_3_1, E8_3_3_3, E8_3_3_4, E8_3_3_5, E8_3_5_1, E8_3_5_3, E8_3_5_6, E8_3_6_1, E8_3_6_5, E8_3_7_1, E8_3_7_3, E8_3_7_5, E8_4_3_2, E8_4_4_1, E8_4_4_3, E8_5_1_1, E8_5_1_3, E8_5_1_5, E8_5_2_1, E8_5_2_3, E8_5_2_4, E8_6_2_1, E8_6_2_5, E8_6_2_6, E8_6_2_7, E8_6_3_1, E8_6_3_2, E8_6_3_3, E8_6_3_5, E8_6_3_7, E8_6_5_1, E8_6_5_2, E8_6_5_3, E8_7_1_1, E8_7_1_2, E8_7_1_3, E8_7_1_5, E8_7_2_1, E8_7_2_3, E8_7_2_4, E8_7_2_6, E8_7_4_2, E8_7_4_5, E8_7_5_6, E8_7_5_8, E8_7_5_10, E8_7_6_3, E8_7_6_5, E8_7_7_4, E8_7_7_5, E8_7_8_3, E8_7_8_5, E8_7_8_6 } from "../handles.ts";
import type { OwnedElsewhere } from "./shape.ts";

export const OWNED_ELSEWHERE: readonly OwnedElsewhere[] = [
  {
    type: "access-event", owner: "the whole business",
    contents: [{ activity: E8_4_4_3, at: 0 }, { activity: E8_4_4_3, at: 2 }],
  },
  {
    type: "audit-request", owner: "the whole business",
    contents: [{ activity: E8_3_6_5, at: 1 }, { activity: E8_3_6_5, at: 7 }],
  },
  {
    type: "capital-plan", owner: "assets",
    contents: [{ activity: E8_2_7_7, at: 1 }, { activity: E8_2_7_7, at: 7 }],
  },
  {
    type: "change-assessment", owner: "the whole business",
    contents: [{ activity: E8_1_2_4, at: 7 }, { activity: E8_1_5_7, at: 2 }, { activity: E8_1_5_7, at: 3 }, { activity: E8_3_7_3, at: 4 }, { activity: E8_6_2_1, at: 1 }, { activity: E8_6_2_1, at: 2 }, { activity: E8_6_2_1, at: 5 }, { activity: E8_6_2_7, at: 2 }, { activity: E8_6_3_1, at: 3 }, { activity: E8_6_3_2, at: 2 }, { activity: E8_6_3_3, at: 1 }, { activity: E8_6_3_3, at: 2 }, { activity: E8_6_3_3, at: 5 }, { activity: E8_6_3_7, at: 4 }],
  },
  {
    type: "change-plan", owner: "capabilities",
    contents: [{ activity: E8_6_5_3, at: 2 }],
  },
  {
    type: "data-erasure", owner: "the whole business",
    contents: [{ activity: E8_4_3_2, at: 0 }, { activity: E8_4_3_2, at: 1 }, { activity: E8_4_3_2, at: 2 }],
  },
  {
    type: "employee-communication", owner: "the whole business",
    contents: [{ activity: E8_1_1_1, at: 3 }, { activity: E8_1_3_5, at: 1 }, { activity: E8_1_3_5, at: 2 }, { activity: E8_1_3_5, at: 3 }, { activity: E8_6_2_6, at: 6 }],
  },
  {
    type: "employee-survey", owner: "the whole business",
    contents: [{ activity: E8_1_7_3, at: 1 }, { activity: E8_1_7_3, at: 4 }],
  },
  {
    type: "employee-survey-response", owner: "the whole business",
    contents: [{ activity: E8_1_7_3, at: 0 }, { activity: E8_1_7_3, at: 2 }, { activity: E8_2_5_3, at: 4 }, { activity: E8_2_6_3, at: 3 }, { activity: E8_7_1_1, at: 3 }, { activity: E8_7_5_10, at: 5 }, { activity: E8_7_8_3, at: 5 }, { activity: E8_7_8_5, at: 4 }],
  },
  {
    type: "framework-profile", owner: "the whole business",
    contents: [{ activity: E8_2_4_5, at: 1 }, { activity: E8_3_3_3, at: 0 }, { activity: E8_3_3_3, at: 1 }],
  },
  {
    type: "goal-fit", owner: "the whole business",
    contents: [{ activity: E8_1_6_3, at: 5 }, { activity: E8_7_1_1, at: 1 }, { activity: E8_7_1_2, at: 2 }, { activity: E8_7_2_1, at: 1 }, { activity: E8_7_4_2, at: 2 }],
  },
  {
    type: "internal-message", owner: "the whole business",
    contents: [{ activity: E8_1_3_4, at: 0 }, { activity: E8_1_3_4, at: 2 }, { activity: E8_1_3_4, at: 5 }, { activity: E8_6_2_6, at: 0 }, { activity: E8_6_2_6, at: 4 }, { activity: E8_6_3_5, at: 6 }, { activity: E8_6_5_2, at: 0 }, { activity: E8_6_5_2, at: 2 }, { activity: E8_7_6_5, at: 5 }, { activity: E8_7_8_6, at: 6 }],
  },
  {
    type: "message-receipt", owner: "the whole business",
    contents: [{ activity: E8_1_6_4, at: 7 }, { activity: E8_3_3_4, at: 6 }, { activity: E8_3_5_3, at: 7 }, { activity: E8_6_5_2, at: 5 }],
  },
  {
    type: "obligation-assessment", owner: "risk-and-compliance",
    contents: [{ activity: E8_2_7_2, at: 2 }, { activity: E8_3_1_1, at: 1 }, { activity: E8_3_3_1, at: 0 }, { activity: E8_3_3_1, at: 1 }, { activity: E8_3_5_1, at: 1 }],
  },
  {
    type: "performance-assessment", owner: "capabilities",
    contents: [{ activity: E8_1_1_2, at: 4 }, { activity: E8_2_5_8, at: 0 }],
  },
  {
    type: "project-dependency", owner: "the whole business",
    contents: [{ activity: E8_1_4_1, at: 4 }, { activity: E8_1_4_9, at: 4 }, { activity: E8_2_2_4, at: 3 }, { activity: E8_2_3_4, at: 6 }, { activity: E8_2_5_7, at: 0 }, { activity: E8_2_5_7, at: 1 }, { activity: E8_2_5_7, at: 2 }, { activity: E8_2_5_7, at: 3 }, { activity: E8_2_5_7, at: 6 }, { activity: E8_3_6_1, at: 4 }],
  },
  {
    type: "project-plan", owner: "capabilities",
    contents: [{ activity: E8_2_2_4, at: 5 }, { activity: E8_2_2_5, at: 1 }, { activity: E8_2_3_4, at: 4 }, { activity: E8_2_4_5, at: 0 }, { activity: E8_2_5_6, at: 2 }, { activity: E8_3_7_1, at: 2 }, { activity: E8_3_7_1, at: 6 }, { activity: E8_5_2_3, at: 0 }],
  },
  {
    type: "ranking", owner: "the whole business",
    contents: [{ activity: E8_1_4_4, at: 2 }, { activity: E8_1_4_4, at: 3 }, { activity: E8_1_4_4, at: 4 }, { activity: E8_1_4_5, at: 2 }, { activity: E8_1_4_5, at: 3 }, { activity: E8_1_4_6, at: 2 }, { activity: E8_1_4_6, at: 3 }, { activity: E8_1_5_7, at: 4 }, { activity: E8_1_7_2, at: 3 }, { activity: E8_2_2_1, at: 0 }, { activity: E8_2_2_1, at: 2 }, { activity: E8_2_2_1, at: 3 }, { activity: E8_2_2_1, at: 6 }, { activity: E8_2_2_3, at: 6 }, { activity: E8_2_2_4, at: 1 }, { activity: E8_2_2_4, at: 2 }, { activity: E8_2_2_5, at: 0 }, { activity: E8_2_5_6, at: 5 }, { activity: E8_2_5_9, at: 2 }, { activity: E8_2_6_1, at: 0 }, { activity: E8_2_6_1, at: 1 }, { activity: E8_2_6_2, at: 6 }, { activity: E8_2_7_1, at: 1 }, { activity: E8_2_7_7, at: 5 }, { activity: E8_3_2_3, at: 1 }, { activity: E8_3_2_3, at: 2 }, { activity: E8_4_4_1, at: 0 }, { activity: E8_5_1_1, at: 2 }, { activity: E8_7_1_5, at: 2 }, { activity: E8_7_2_4, at: 2 }, { activity: E8_7_2_6, at: 1 }, { activity: E8_7_2_6, at: 3 }, { activity: E8_7_6_3, at: 4 }],
  },
  {
    type: "regulatory-record", owner: "the whole business",
    contents: [{ activity: E8_3_1_1, at: 4 }],
  },
  {
    type: "role-activity-diagram", owner: "the whole business",
    contents: [{ activity: E8_1_4_2, at: 4 }, { activity: E8_1_6_3, at: 3 }, { activity: E8_2_1_3, at: 1 }],
  },
  {
    type: "rule-watch", owner: "risk-and-compliance",
    contents: [{ activity: E8_3_1_1, at: 6 }, { activity: E8_3_5_1, at: 6 }],
  },
  {
    type: "service-limit", owner: "the whole business",
    contents: [{ activity: E8_7_1_3, at: 5 }],
  },
  {
    type: "strategic-assessment", owner: "the whole business",
    contents: [{ activity: E8_1_4_7, at: 4 }, { activity: E8_1_4_7, at: 6 }, { activity: E8_2_2_3, at: 1 }, { activity: E8_2_3_3, at: 5 }, { activity: E8_2_5_5, at: 1 }, { activity: E8_2_6_2, at: 1 }, { activity: E8_2_7_6, at: 2 }, { activity: E8_2_7_6, at: 3 }, { activity: E8_2_7_7, at: 4 }],
  },
  {
    type: "supplier-contract", owner: "the whole business",
    contents: [{ activity: E8_1_5_5, at: 5 }, { activity: E8_1_5_5, at: 7 }, { activity: E8_7_2_3, at: 4 }, { activity: E8_7_4_5, at: 0 }, { activity: E8_7_5_6, at: 5 }, { activity: E8_7_5_8, at: 1 }, { activity: E8_7_7_4, at: 3 }, { activity: E8_7_7_5, at: 7 }],
  },
  {
    type: "technology-assessment", owner: "the whole business",
    contents: [{ activity: E8_2_1_1, at: 3 }, { activity: E8_2_1_1, at: 6 }, { activity: E8_2_1_2, at: 0 }, { activity: E8_2_1_2, at: 1 }, { activity: E8_2_2_3, at: 3 }, { activity: E8_2_3_3, at: 3 }, { activity: E8_2_7_2, at: 4 }, { activity: E8_2_7_3, at: 0 }, { activity: E8_2_7_3, at: 1 }, { activity: E8_2_7_3, at: 2 }, { activity: E8_2_7_3, at: 4 }, { activity: E8_2_7_3, at: 5 }, { activity: E8_5_1_3, at: 2 }, { activity: E8_5_1_5, at: 0 }, { activity: E8_5_1_5, at: 4 }, { activity: E8_5_2_1, at: 2 }, { activity: E8_5_2_1, at: 3 }, { activity: E8_5_2_1, at: 4 }, { activity: E8_5_2_4, at: 6 }],
  },
  {
    type: "tool-or-template", owner: "capabilities",
    contents: [{ activity: E8_2_4_4, at: 4 }],
  },
  {
    type: "training-material", owner: "the whole business",
    contents: [{ activity: E8_3_3_5, at: 1 }],
  },
  {
    type: "training-program", owner: "the whole business",
    contents: [{ activity: E8_3_3_5, at: 3 }, { activity: E8_3_7_5, at: 1 }, { activity: E8_3_7_5, at: 4 }, { activity: E8_6_2_5, at: 3 }, { activity: E8_6_5_1, at: 0 }],
  },
  {
    type: "unit-agreement", owner: "the whole business",
    contents: [{ activity: E8_1_5_6, at: 3 }, { activity: E8_1_6_1, at: 1 }, { activity: E8_2_1_4, at: 3 }, { activity: E8_2_1_4, at: 4 }],
  },
  {
    type: "unit-risk-tolerance", owner: "the whole business",
    contents: [{ activity: E8_3_1_2, at: 1 }, { activity: E8_3_1_2, at: 5 }],
  },
  {
    type: "variance-explanation", owner: "finance",
    contents: [{ activity: E8_1_5_2, at: 5 }, { activity: E8_2_5_4, at: 5 }],
  },
  {
    type: "workplace-check", owner: "assets",
    contents: [{ activity: E8_3_5_6, at: 0 }],
  },
];
