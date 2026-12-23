// What Naive ships that the kernel's door asks a rule of, read once when a business's registry is built, so no guard
// opens a file while the door judges (EE-308, EE-500).
//
//   const library = yield* shipped()     // hand it to registryFor(extensions, library)

import { join } from "node:path";
import { Effect } from "effect";
import type { NaiveError } from "../core/effect/errors.ts";
import { readJson } from "../core/effect/fs.ts";
import type { DecisionRights, DocumentCatalog } from "../records/types/records.d.ts";
import { libraryCeiling } from "./agents/ceiling.ts";
import { CATALOG, root } from "./documents.ts";
import { ladderOf } from "./kinds/document.ts";
import type { Library } from "./kinds/index.ts";
import { modeOver, type LoopConfig } from "./loop-mode.ts";
import { lockOver, type OwnGround } from "./prerequisites.ts";
import { knownEffect, partErrors } from "./target.ts";
import { CONOPS_ID } from "./target-parts.ts";

/** The ceiling a role's permissions are measured against, the ladder a document climbs, what a program needs first and how far the loop goes with it on its own, as this business set them, the slots and blocks a target's part is checked against, and which role decides each class of decision. */
export const shipped = Effect.fnUntraced(function* (own: OwnGround & { readonly loops?: LoopConfig } = {}): Effect.fn.Return<Required<Library>, NaiveError, "kernel/Files"> {
  const documents = (yield* readJson(join(root, CATALOG))) as DocumentCatalog;
  const rights = (yield* readJson(join(root, "packages/naive/template/governance/decision-rights.json"))) as DecisionRights;
  const known = yield* knownEffect();
  return { measure: yield* libraryCeiling(), ladder: ladderOf(documents), lock: lockOver(own), mode: modeOver(own.loops), slots: (part, level) => partErrors(part, level, known, { conops: part.id === CONOPS_ID }), rights: rights.classes };
});
