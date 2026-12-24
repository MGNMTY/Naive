import { Effect } from "effect";
import type { CodeStep } from "../../../../../engine/program/code.ts";
import { atLeastPeople } from "../what-the-rules-read.ts";

/** More than one person does the work, so somebody can champion the change. */
export const moreThanOnePerson = Effect.fn("moreThanOnePerson")(atLeastPeople(2));

/** The rule element 13.4.1.3 runs. */
export const identifyChangeChampionsRule: CodeStep = { element: "13.4.1.3", from: "capabilities/13-4-1-plan-for-change", step: "identify-change-champions", kind: "test", run: moreThanOnePerson };
