import { Effect } from "effect";
import type { CodeStep } from "../../../../../engine/program/code.ts";
import { atLeastPeople } from "../what-the-rules-read.ts";

/** Three or more people work in the venture, so a design team has members. */
export const threeOrMorePeople = Effect.fn("threeOrMorePeople")(atLeastPeople(3));

/** The rule element 13.4.1.4 runs. */
export const formDesignTeamRule: CodeStep = { element: "13.4.1.4", from: "capabilities/13-4-1-plan-for-change", step: "form-design-team", kind: "test", run: threeOrMorePeople };
