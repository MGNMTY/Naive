// Written by packages/naive/importers/record-type-modules.ts from the data model and construction-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ConstructionPlan as Record } from "./records.d.ts";

/** One plan for one build, whether a building, a fit-out, a machine or a tool: what it must do, the rules and permissions it needs, who builds it and how, what it takes, the dated pieces of work and the points at which it is judged. The designs compared are on the decision that chose one, the budget is on the project, the planned purchase is a line of the maintenance plan, each risk is on its risk, each permission is on its permit, and how far the work has come is worked out from the work orders and the site diary. */
export const ConstructionPlan = recordType<Record>()({
  id: "construction-plan",
  function: "assets",
  data: "transactional",
  route: "assets/construction-plans",
  paths: ["instance/**/assets/construction-plans/*.json"],
  schema: "construction-plan.schema.json",
  sourceRole: "of-record",
});
export type ConstructionPlan = Record;
