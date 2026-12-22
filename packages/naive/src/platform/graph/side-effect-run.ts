/**
 * A side effect's run and a program's cancel, as pure steps. Design for the kernel's durable work, held to
 * models/side-effect and models/cancel.
 */

export type Run = "pending" | "held" | "running" | "done" | "failed" | "unknown" | "reconciling";
export type RunEvent =
  | { readonly kind: "start"; readonly irreversible: boolean; readonly approved: boolean; readonly alreadyStarted: boolean }
  | { readonly kind: "approve" }
  | { readonly kind: "outcome"; readonly result: "done" | "failed" | "unknown" }
  | { readonly kind: "read-back"; readonly happened: boolean };

/** Null when the event does not move the run. */
export const runStep = (r: Run, e: RunEvent): Run | null => {
  switch (e.kind) {
    // Keyed by the line that started it: a run already started is never started again (replay, a second alarm).
    case "start": return r !== "pending" || e.alreadyStarted ? null : e.irreversible && !e.approved ? "held" : "running";
    case "approve": return r === "held" ? "pending" : null;
    case "outcome": return r === "running" ? e.result : null;
    // An unknown outcome is read back, never retried: reconciling ends in what the world says happened.
    case "read-back": return r === "unknown" || r === "reconciling" ? (e.happened ? "done" : "failed") : null;
  }
};

export type ProgramRun = "running" | "cancelling" | "cancelled" | "done";

/** At every step boundary the program reads its run's state; only `running` may start the next step. */
export const mayStartStep = (run: ProgramRun): boolean => run === "running";

/** The steps to compensate when a cancel ends: finished reversible steps, newest first. Irreversible ones are listed, not undone. */
export const compensation = (finished: readonly { readonly step: number; readonly reversible: boolean }[]) => ({
  undo: finished.filter((f) => f.reversible).map((f) => f.step).sort((a, b) => b - a),
  stays: finished.filter((f) => !f.reversible).map((f) => f.step),
});
