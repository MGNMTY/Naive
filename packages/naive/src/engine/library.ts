// What Naive ships that the kernel's door asks a rule of, read once when a business's registry is built, so no guard
// opens a file while the door judges (EE-308, EE-500).
//
//   const library = yield* shipped()     // hand it to registryFor(extensions, library)

import { join } from "node:path";
import { Effect } from "effect";
import type { IoError, NotFound, ParseError } from "../core/effect/errors.ts";
import { readJson } from "../core/effect/fs.ts";
import type { DocumentCatalog } from "../records/types/records.d.ts";
import { libraryCeiling } from "./agents/ceiling.ts";
import { CATALOG, root } from "./documents.ts";
import { ladderOf } from "./kinds/document.ts";
import type { Library } from "./kinds/index.ts";
import { lockOver, type OwnGround } from "./prerequisites.ts";

/** The ceiling a role's permissions are measured against, the ladder a document climbs, and what a program needs first, as this business loosened it. */
export const shipped = Effect.fnUntraced(function* (own: OwnGround = {}): Effect.fn.Return<Required<Library>, IoError | NotFound | ParseError, "kernel/Files"> {
  const documents = (yield* readJson(join(root, CATALOG))) as DocumentCatalog;
  return { measure: yield* libraryCeiling(), ladder: ladderOf(documents), lock: lockOver(own) };
});
