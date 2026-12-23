import type { CodeStep } from "../../../../../engine/program/code.ts";
import { hasIdeas } from "../../has-ideas.ts";

/** The rule element 1.2.2.7 runs. */
export const evaluateInnovationOptionsRule: CodeStep = { element: "1.2.2.7", from: "strategy/1-2-2-define-and-evaluate-strategic-options-to-achieve", step: "evaluate-innovation-options", kind: "test", run: hasIdeas };
