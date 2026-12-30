// Finds what one activity is to write in what its process states (./writing.ts).
import { Refused } from "../../core/effect/errors.ts";
import type { ElementId } from "../../core/element-id.ts";
import type { ProcessWriting, Writing } from "./writing.ts";

export const specOf = (p: ProcessWriting, activity: ElementId): Writing => {
  const s = p.writes.find((w) => w.activity === activity);
  if (!s) throw new Refused({ rule: "program-definition", message: `nothing says what ${activity} is to write` });
  return s;
};
