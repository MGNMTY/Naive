// When a record Human Capital's activities read is good enough to work from, for each type more than one of them reads. A
// type that is not here is good enough as soon as it is there, or its one activity says when.
import type { Budget } from "../../records/types/budget.record.ts";
import type { Goal } from "../../records/types/goal.record.ts";
import type { Obligation } from "../../records/types/obligation.record.ts";
import type { Policy } from "../../records/types/policy.record.ts";
import type { TrainingPlan } from "../../records/types/training-plan.record.ts";
import type { TrainingRecord } from "../../records/types/training-record.record.ts";

export const goalInForce = { says: "a goal in force", good: (g: Goal): boolean => g.status === "active" };
export const lineOfMoney = { says: "at least one line", good: (b: Budget): boolean => b.lines.length > 0 };
export const policyInForce = { says: "a policy that is approved", good: (p: Policy): boolean => p.status === "approved" };
export const dutyThatApplies = { says: "a duty that applies", good: (o: Obligation): boolean => o.status !== "not-applicable" };
export const planInForce = { says: "a training plan in force", good: (p: TrainingPlan): boolean => p.status === "approved" };
export const trainingFinished = { says: "a training somebody finished", good: (t: TrainingRecord): boolean => t.verb !== "failed" };
