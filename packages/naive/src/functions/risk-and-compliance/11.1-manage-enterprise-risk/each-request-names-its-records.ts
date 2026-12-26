// The exit check of an activity whose rule raises requests: 11.1.1.4, 11.1.1.5 and 11.1.3.5.

import { Predicate } from "effect";
import type { ElementId } from "../../../core/element-id.ts";
import { placeOf } from "../../../engine/program/acts.ts";
import { every, type Check } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Request } from "../../../records/types/request.record.ts";

/**
 * Passes when every request the activity's rule raised names a record of each type it rests on. None raised passes, because
 * a business may owe none. The runner asks for a missing record in the activity's name too, as `wants-<type>` with nothing
 * after it, and that request is not the rule's.
 */
export const eachRequestNames = (from: ElementId, wants: RecordHandle, ...types: readonly [RecordHandle, ...RecordHandle[]]): Check =>
  every(placeOf(Request), `request ${from} raised for a ${wants.id} names the ${types.map((t) => t.id).join(" and the ")} it rests on`, ({ id, value }) => {
    if (value["from"] !== from || !id.startsWith(`wants-${wants.id}-`)) return null;
    const basis = Array.isArray(value["basis"]) ? value["basis"].filter(Predicate.isString) : [];
    const left = types.filter((t) => !basis.some((b) => b.startsWith(`${t.id}/`)));
    return left.length ? `it names no ${left.map((t) => t.id).join(" and no ")}` : null;
  }, 0);
