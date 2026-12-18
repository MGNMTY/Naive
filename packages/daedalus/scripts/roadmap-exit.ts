// Reading a phase's exit rows (D12 "The master roadmap" point 3, EE-418, docs/master/models/roadmap-exit). A phase is
// done only when its items are done and every exit row holds; with its items done and a row not holding it reads
// exit-unmet. Until a reader per readiness level is built, a row holds when it names `met_by`: a person's message id
// or an EE id attesting the evidence. Readers that check evidence on their own (a consumer's uses edge, a timeline
// count) are not built.
import type { RoadmapState } from "../../../packages/naive/src/engine/kinds/roadmap-item.ts";
import type { ExitRow } from "./roadmap-state.ts";

/** What a phase reads: its items' rolled-up state, or exit-unmet. */
export type PhaseRead = RoadmapState | "exit-unmet";

/** The rows that do not hold: those with no `met_by`. Pure. */
export function unmet(exit: readonly ExitRow[]): ExitRow[] {
  return exit.filter((r) => !r.met_by);
}

/** The phase's read from its items' rolled-up state and its exit rows: exit-unmet when the items are done and a row does not hold. Pure. */
export function phaseRead(items: RoadmapState, exit: readonly ExitRow[]): PhaseRead {
  return items === "done" && unmet(exit).length > 0 ? "exit-unmet" : items;
}
