import type { CodeStep } from "../../../../../engine/program/code.ts";
import { heardSinceLastRun } from "../heard-since-last-run.ts";

/** The rule element 1.1.1.7 runs. */
export const identifySocialAndCulturalChangesRule: CodeStep = { element: "1.1.1.7", from: "strategy/1-1-1-assess-the-external-environment", step: "identify-social-and-cultural-changes", kind: "test", run: heardSinceLastRun };
