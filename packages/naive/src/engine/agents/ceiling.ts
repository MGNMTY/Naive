// What Naive's own library says a role may reach, read once when a business's registry is built, so the permission
// kind's guard reads the business off the graph and no file while the door judges (EE-308, EE-500).
//
//   const measure = yield* libraryCeiling()     // hand it to registryFor([], { measure })

import { Effect } from "effect";
import type { IoError, ParseError } from "../../core/effect/errors.ts";
import type { Role } from "../../records/types/records.d.ts";
import { loadRoles } from "../../roles/roles.ts";
import { catalog } from "../departments.ts";
import type { Measure } from "../kinds/permission.ts";
import { ceilingOver } from "../permissions.ts";
import { readFunctionTools, toolsFrom } from "../role-tools.ts";
import { deriveReach } from "./reach.ts";

/** The measure of a permission record over the graph, with the roles, functions and tools Naive ships. */
export const libraryCeiling = Effect.fnUntraced(function* (): Effect.fn.Return<Measure, IoError | ParseError, "kernel/Files"> {
  const functions = catalog().map((d) => d.id), shipped = loadRoles(), tools = yield* readFunctionTools(functions);
  // Each function's reach is read from the data model the first time it is asked, and kept.
  for (const f of functions) deriveReach(`${f}-agent`, shipped);
  const over = (own: ReadonlyMap<string, Role>): ReadonlyMap<string, Role> => new Map([...shipped, ...own]);
  return ceilingOver({
    reachOf: (role, own) => deriveReach(role, over(own)),
    toolsOf: (role, own) => toolsFrom(role, over(own).get(role), tools),
  });
});
