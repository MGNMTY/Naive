// Which programs a timeline owes. Pure: the same lines owe the same runs, whoever asks and however often.

import type { Line } from "../ports/timeline.ts";
import type { World } from "../reads/index.ts";
import type { RunKey } from "../runs/run-key.ts";

/** Every run the lines and the timers that fired have started. A line names its programs itself, so a release that adds one starts nothing for the past. */
export const runsOwed = (source: string, lines: readonly Line[], fired: World["fired"]): readonly RunKey[] => {
  const of = (l: Line, index: number, event: string) => {
    const e = l.envelope.events[index]!, moved = l.outcome._tag === "moved" ? l.outcome.events[index]! : null;
    return (moved?.starts?.[event] ?? []).map((program) => ({ source, node: e.node, program, table: l.tableVersions[index]! }));
  };
  return [
    ...lines.flatMap((l) => l.envelope.events.flatMap((e, index) => of(l, index, e.event).map((r): RunKey => ({ ...r, cause: { _tag: "Line", envelope: l.envelope.id, index } })))),
    ...fired.flatMap((f) => of(f.after, f.index, f.fires).map((r): RunKey => ({ ...r, cause: { _tag: "Timer", timer: f.timer, after: f.after.seq, due: Date.parse(f.due) } }))),
  ];
};
