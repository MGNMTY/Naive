import type { CodeStep } from "../../../../../engine/program/code.ts";
import { hasIdeas } from "../../has-ideas.ts";

/** The rule element 1.2.3.4 runs. */
export const developInnovationStrategyRule: CodeStep = { element: "1.2.3.4", from: "strategy/1-2-3-set-develop-long-term-enterprise-strategy", step: "develop-innovation-strategy", kind: "test", run: hasIdeas };
