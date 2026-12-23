// What names one run of a program: the cause on the timeline that started it. Never a random id, so a retry, a
// replay or a second alarm finds the run that is there (models/timer, models/side-effect).

import { createHash } from "node:crypto";
import { Schema } from "effect";
import { nodeId, type KindId, type NodeId } from "../machine/machine.ts";
import { canonical } from "../ports/timeline.ts";

/** An event of a line, by the line's envelope and the event's place in it. */
const FromLine = Schema.TaggedStruct("Line", { envelope: Schema.String, index: Schema.Int });
/** A timer that fired: the node's last line before it, and its date, because a repeating timer fires many times after one line. */
const FromTimer = Schema.TaggedStruct("Timer", { timer: Schema.String, after: Schema.Int, due: Schema.Int });

export const RunKey = Schema.Struct({
  /** The executable model. */
  source: Schema.String,
  node: Schema.String,
  /** The program's name. One event may start two programs, and each is its own run. */
  program: Schema.String,
  cause: Schema.Union([FromLine, FromTimer]),
  /** The version of the kind's table when it started, which the run keeps to its end. */
  table: Schema.String,
});
export type RunKey = typeof RunKey.Type;

export const RUN = "run" as KindId;
export const idOf = (key: RunKey): string => createHash("sha256").update(canonical(key)).digest("hex");
/** The node a run is. */
export const runNode = (key: RunKey): NodeId => nodeId(RUN, idOf(key));
