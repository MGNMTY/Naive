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
import { KindRegistry, type AnyKind, type Holds, type KindsRefused, type Product } from "../../../../kernel/src/registry/kind-registry.ts";
import type { UnknownWord, VocabularyClash } from "../../../../kernel/src/vocabulary/vocabulary.ts";
import { productOf, type Extension } from "../../platform/extensions/extension.ts";
import { NAIVE_WORDS } from "../../platform/graph/naive-words.ts";
/** The words those kinds are written in (`kindProblems`). */
export { WORDS } from "../../platform/graph/naive-words.ts";
import { classesOver, decidesAlone } from "../../records/decision-rights.ts";
import type { DecisionRights } from "../../records/types/records.d.ts";
import { BLOCKS, KEPT, KEPT_RECORDS } from "./blocks.ts";
import { bet } from "./bet.ts";
import { box } from "./box.ts";
import { build } from "./build.ts";
import { claimKind } from "./claim.ts";
import { connection } from "./connection.ts";
import { copyElement } from "./copy-element.ts";
import { decision } from "./decision.ts";
import { document, documentOver, type Ladder } from "./document.ts";
import { element } from "./element.ts";
import { extensionInstall } from "./extension-install.ts";
import { elementSlot } from "./element-slot.ts";
import { gap } from "./gap.ts";
import { ideaSlot } from "./idea-slot.ts";
import { loopOccurrence, loopOccurrenceOver, type ModeRule } from "./loop-occurrence.ts";
import { metricStateKind } from "./metric-state.ts";
import { permission, permissionOver, type Measure } from "./permission.ts";
import { phase } from "./phase.ts";
import { preRegistration } from "./pre-registration.ts";
import { publication } from "./publication.ts";
import { reasoningLoopKind } from "./reasoning-loop.ts";
import { recipe } from "./recipe.ts";
import { roadmapItem } from "./roadmap-item.ts";
import { keptBlock, kindFrom } from "./record-kind.ts";
import { role } from "./role.ts";
import { route } from "./route.ts";
import { signingKey } from "./signing-key.ts";
import { start } from "./start.ts";
import { targetPart, targetPartOver, type Slots } from "./target-part.ts";
import { worker } from "./worker.ts";
import { workflowRun, workflowRunOver, type Lock } from "./workflow-run.ts";

/** The kinds written by hand, each in its own module, in id order. */
const HAND = [bet, box, build, claimKind, connection, copyElement, decision, document, element, elementSlot, extensionInstall, gap, ideaSlot, loopOccurrence, metricStateKind, permission, phase, preRegistration, publication, reasoningLoopKind, recipe, roadmapItem, role, route, signingKey, start, targetPart, worker, workflowRun] as const;

/** The kinds generated from the record schemas' transitions blocks, in id order. */
export const BLOCK_KINDS = BLOCKS.map(kindFrom);

/** The kinds of the records with no status of their own, all on the one lifecycle `kept`. */
export const KEPT_KINDS = KEPT_RECORDS.map((k) => kindFrom(keptBlock(KEPT, k)));

/** The lifecycle those kinds share, as one kind named for it. It is in no registry: a proof, a contract or a table of
 *  questions about it answers for each of them. */
export const KEPT_LIFECYCLE: RegisteredKind = describe(kindFrom(keptBlock(KEPT, { record: "kept", schema: "", key: "id" })));

/** Every kind layer B defines, hand-written and generated alike, in id order. */
export const KINDS = [...HAND, ...BLOCK_KINDS, ...KEPT_KINDS].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** Every kind of `KINDS` with its table and version, by id: what a check reads when it needs no extension's kinds. */
export const REGISTERED: ReadonlyMap<KindId, RegisteredKind> = new Map(KINDS.map((k) => [k.id, describe(k as Parameters<typeof describe>[0])]));

/** The kinds a check asks something of once for each lifecycle: `REGISTERED`, with `kept` for the records that share it. */
export const LIFECYCLES: ReadonlyMap<KindId, RegisteredKind> = (() => {
  const shared = new Set<KindId>(KEPT_KINDS.map((k) => k.id));
  return new Map([...[...REGISTERED].filter(([id]) => !shared.has(id)), [KEPT_LIFECYCLE.id, KEPT_LIFECYCLE] as const].sort(([a], [b]) => (a < b ? -1 : 1)));
})();

/** Naive as one product of an executable model: its words and its kinds. */
export const NAIVE: Product = { ...NAIVE_WORDS, kinds: KINDS as readonly unknown[] as readonly AnyKind[] };

/** A business's rights as its own `decision-rights` node says them, over the classes Naive ships. An agent signs as its role. */
const holdsOver = (shipped: DecisionRights["classes"]): Holds => (right, actor, nodes) => {
  const own = nodes("decision-rights").filter((n) => n.stage === "open").flatMap((n) => (n.own.data as Partial<DecisionRights>).classes ?? []);
  return decidesAlone(classesOver(shipped, own), right, actor.id);
};

/** What Naive ships that a guard reads and no file is opened for while the door judges: a role's ceiling, the documents' ladder, what each program needs first, how far the loop goes with it on its own, the slots a target has, and which role decides what. */
export interface Library { readonly measure?: Measure; readonly ladder?: Ladder; readonly lock?: Lock; readonly mode?: ModeRule; readonly slots?: Slots; readonly rights?: DecisionRights["classes"] }
/**
 * Naive as a product of the kernel, on what a business's library says. With no `measure` no permission is activated,
 * with no `ladder` no document of a known kind is drafted, with no `lock` no program runs, with no `mode` the loop
 * starts none on its own, with no `slots` no target gains a part, and with no `rights` every move that is a person's waits for one.
 */
export const naiveOver = ({ measure, ladder, lock, mode, slots, rights }: Library = {}): Product => {
  const over = new Map<KindId, unknown>([...(measure ? [[permission.id, permissionOver(measure)] as const] : []), ...(ladder ? [[document.id, documentOver(ladder)] as const] : []), ...(lock ? [[workflowRun.id, workflowRunOver(lock)] as const] : []), ...(mode ? [[loopOccurrence.id, loopOccurrenceOver(mode)] as const] : []), ...(slots ? [[targetPart.id, targetPartOver(slots)] as const] : [])]);
  return { ...NAIVE, kinds: NAIVE.kinds.map((k) => (over.get(k.id) ?? k) as AnyKind), ...(rights ? { holds: holdsOver(rights) } : {}) };
};
/** The registry of one business's executable model: Naive's kinds, and those of the extensions a person switched on for it. */
export const registryFor = (enabled: readonly Extension[] = [], library: Library = {}): Layer.Layer<KindRegistry, KindsRefused | VocabularyClash | UnknownWord> =>
  KindRegistry.layer([naiveOver(library), ...enabled.map(productOf)]);
