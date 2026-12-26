// The one list of the venture graph's node kinds (EE-300, EE-305). What an executable model of a
// business registers (`registryFor`), the Lean generator (packages/daedalus/scripts/graph-lean.ts) and the coverage check (checks/check-graph-coverage.ts) read this list, so a
// kind is added in one place and none of the three can miss it.
//
// Two sorts of kind sit in it. A hand-written kind is a module beside this one, for a lifecycle whose guards read
// records. A generated kind comes from a record schema's `transitions` block, resolved into blocks.ts by
// `node packages/naive/importers/record-kinds.ts` and turned into a kind here by `kindFrom`; adding one of those is a data-only
// change to a schema, never a line here (packages/naive/src/engine/kinds/README.md).

import type { Layer } from "effect";
import { describe, type KindId, type RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { KindRegistry, type AnyKind, type KindsRefused, type Product } from "../../../../kernel/src/registry/kind-registry.ts";
import type { UnknownWord, VocabularyClash } from "../../../../kernel/src/vocabulary/vocabulary.ts";
import { productOf, type Extension } from "../../platform/extensions/extension.ts";
import { NAIVE_WORDS } from "../../platform/graph/naive-words.ts";
/** The words those kinds are written in (`kindProblems`). */
export { WORDS } from "../../platform/graph/naive-words.ts";
import { BLOCKS } from "./blocks.ts";
import { box } from "./box.ts";
import { build } from "./build.ts";
import { claimKind } from "./claim.ts";
import { connection } from "./connection.ts";
import { component } from "./component.ts";
import { copyElement } from "./copy-element.ts";
import { decision } from "./decision.ts";
import { document } from "./document.ts";
import { element } from "./element.ts";
import { extensionInstall } from "./extension-install.ts";
import { elementSlot } from "./element-slot.ts";
import { gap } from "./gap.ts";
import { ideaSlot } from "./idea-slot.ts";
import { loopOccurrence } from "./loop-occurrence.ts";
import { metricStateKind } from "./metric-state.ts";
import { permission } from "./permission.ts";
import { phase } from "./phase.ts";
import { publication } from "./publication.ts";
import { reasoningLoopKind } from "./reasoning-loop.ts";
import { recipe } from "./recipe.ts";
import { roadmapItem } from "./roadmap-item.ts";
import { kindFrom } from "./record-kind.ts";
import { role } from "./role.ts";
import { route } from "./route.ts";
import { signingKey } from "./signing-key.ts";
import { start } from "./start.ts";
import { targetPart } from "./target-part.ts";
import { worker } from "./worker.ts";
import { workflowRun } from "./workflow-run.ts";

/** The kinds written by hand, each in its own module, in id order. */
const HAND = [box, build, claimKind, component, connection, copyElement, decision, document, element, elementSlot, extensionInstall, gap, ideaSlot, loopOccurrence, metricStateKind, permission, phase, publication, reasoningLoopKind, recipe, roadmapItem, role, route, signingKey, start, targetPart, worker, workflowRun] as const;

/** The kinds generated from the record schemas' transitions blocks, in id order. */
export const BLOCK_KINDS = BLOCKS.map(kindFrom);

/** Every kind layer B defines, hand-written and generated alike, in id order. */
export const KINDS = [...HAND, ...BLOCK_KINDS].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** Every kind of `KINDS` with its table and version, by id: what a check reads when it needs no extension's kinds. */
export const REGISTERED: ReadonlyMap<KindId, RegisteredKind> = new Map(KINDS.map((k) => [k.id, describe(k as Parameters<typeof describe>[0])]));

/** Naive as one product of an executable model: its words and its kinds. */
export const NAIVE: Product = { ...NAIVE_WORDS, kinds: KINDS as readonly unknown[] as readonly AnyKind[] };

/** The registry of one business's executable model: Naive's kinds, and those of the extensions a person switched on for it. */
export const registryFor = (enabled: readonly Extension[] = []): Layer.Layer<KindRegistry, KindsRefused | VocabularyClash | UnknownWord> =>
  KindRegistry.layer([NAIVE, ...enabled.map(productOf)]);
