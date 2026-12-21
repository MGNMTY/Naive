// Lifecycle-phase roadmap schema, V-Model exit gates, and consumer starter scaffolding (D12, groundwork-and-who-runs-it,
// testing-and-releases). Ships with Daedalus so every consumer repository gets the lifecycle roadmap model out of the box.
// Imports only Effect and packages/effect-core; zero packages/naive imports (EE-479).
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { Refused, type IoError } from "../../effect-core/src/errors.ts";
import { VentureFs } from "../../effect-core/src/fs.ts";

/** Canonical iterative lifecycle phases mapped onto ISO/IEC/IEEE 15288 technical processes. */
export const LIFECYCLE_PHASES = ["inception", "elaboration", "construction", "transition"] as const;
export const LifecyclePhase = Schema.Literals(LIFECYCLE_PHASES);
export type LifecyclePhase = typeof LifecyclePhase.Type;

/** Display labels for lifecycle phases in reports and critical-path output. */
export const LIFECYCLE_PHASE_LABELS: Readonly<Record<LifecyclePhase, string>> = {
  inception: "Inception",
  elaboration: "Elaboration",
  construction: "Construction",
  transition: "Transition",
};

/** ISO/IEC/IEEE 15288 technical processes covered by each lifecycle phase. */
export const LIFECYCLE_15288_PROCESSES: Readonly<Record<LifecyclePhase, readonly string[]>> = {
  inception: ["6.4.1 business or mission analysis", "6.4.2 stakeholder needs and requirements definition"],
  elaboration: [
    "6.4.3 system requirements definition",
    "6.4.4 architecture definition",
    "6.4.5 design definition",
    "6.4.8 integration",
    "6.4.9 verification",
  ],
  construction: ["6.4.6 implementation", "6.4.8 integration", "6.4.9 verification"],
  transition: ["6.4.10 transition", "6.4.11 validation"],
};

/** V-Model verification levels paired with design levels. */
export const VERIFICATION_LEVELS = ["unit", "integration", "system_verification", "acceptance_validation"] as const;
export const VerificationLevel = Schema.Literals(VERIFICATION_LEVELS);
export type VerificationLevel = typeof VerificationLevel.Type;

/** Human-readable labels for V-Model verification levels. */
export const VERIFICATION_LEVEL_LABELS: Readonly<Record<VerificationLevel, string>> = {
  unit: "unit testing",
  integration: "integration testing",
  system_verification: "system verification (WSV)",
  acceptance_validation: "acceptance validation",
};

/** Exit gate definition for one lifecycle phase. */
export interface LifecycleExitGate {
  readonly verificationLevel: VerificationLevel;
  readonly exitGate: string;
  readonly cadence: string;
}

/** Default V-Model exit gate and cadence for each lifecycle phase. */
export const LIFECYCLE_EXIT_GATES: Readonly<Record<LifecyclePhase, LifecycleExitGate>> = {
  inception: {
    verificationLevel: "system_verification",
    exitGate: "purpose, scope and first named consumer agreed (portfolio decision 6.2.3)",
    cadence: "once per release",
  },
  elaboration: {
    verificationLevel: "system_verification",
    exitGate: "Walking Skeleton (Executable Architecture Baseline) and pre-build WSV pass",
    cadence: "once before feature builds",
  },
  construction: {
    verificationLevel: "integration",
    exitGate: "automated CI, preflight, unit and integration tests, independent verifier and deliberate-break proof",
    cadence: "every pull request",
  },
  transition: {
    verificationLevel: "acceptance_validation",
    exitGate: "pinned release validated on a real external consumer repository",
    cadence: "once per release reaching a consumer",
  },
};

/** Optional lifecycle fields mixed into roadmap items (existing items stay valid; declared values are strictly validated). */
export const LifecycleItemFields = Schema.Struct({
  lifecycle_phase: Schema.optionalKey(LifecyclePhase),
  verification_level: Schema.optionalKey(VerificationLevel),
});
export type LifecycleItemFields = typeof LifecycleItemFields.Type;

/** Default V-Model verification level derived from a declared lifecycle phase. Pure. */
export function defaultVerificationLevel(phase: LifecyclePhase): VerificationLevel {
  return LIFECYCLE_EXIT_GATES[phase].verificationLevel;
}

/** Resolves an item's effective V-Model verification level: declared value, or derived from lifecycle_phase. Pure. */
export function resolveVerificationLevel(item: {
  readonly lifecycle_phase?: LifecyclePhase;
  readonly verification_level?: VerificationLevel;
}): VerificationLevel | undefined {
  if (item.verification_level !== undefined) return item.verification_level;
  if (item.lifecycle_phase !== undefined) return defaultVerificationLevel(item.lifecycle_phase);
  return undefined;
}

/** Canonical sort rank for a lifecycle phase (0..3); items with no lifecycle phase sort last (4). Pure. */
export function lifecycleRank(phase: LifecyclePhase | undefined): number {
  if (phase === undefined) return LIFECYCLE_PHASES.length;
  return LIFECYCLE_PHASES.indexOf(phase);
}

/** Validates arbitrary lifecycle_phase and verification_level values on an item and returns human-readable errors. Pure. */
export function validateLifecycleFields(item: {
  readonly id: string;
  readonly lifecycle_phase?: unknown;
  readonly verification_level?: unknown;
}): string[] {
  const errors: string[] = [];
  if (
    item.lifecycle_phase !== undefined &&
    !(LIFECYCLE_PHASES as readonly unknown[]).includes(item.lifecycle_phase)
  ) {
    errors.push(
      `${item.id} has invalid lifecycle_phase ${JSON.stringify(item.lifecycle_phase)}: expected one of ${LIFECYCLE_PHASES.join(", ")}`,
    );
  }
  if (
    item.verification_level !== undefined &&
    !(VERIFICATION_LEVELS as readonly unknown[]).includes(item.verification_level)
  ) {
    errors.push(
      `${item.id} has invalid verification_level ${JSON.stringify(item.verification_level)}: expected one of ${VERIFICATION_LEVELS.join(", ")}`,
    );
  }
  return errors;
}

/** Input for generating a starter lifecycle roadmap for any repository adopting Daedalus. */
export interface StarterRoadmapInput {
  readonly productId: string;
  readonly productTitle: string;
  readonly releaseTitle?: string;
  readonly agreedBy: string;
  readonly says?: string;
}

/** Starter plan.json shape matching roadmap-state.ts Plan schema. */
export interface StarterPlan {
  readonly says: string;
  readonly products: readonly { readonly id: string; readonly title: string }[];
  readonly phases: readonly {
    readonly product: string;
    readonly phase: number;
    readonly title: string;
    readonly exit: readonly { readonly capability: string; readonly level: number; readonly evidence: string }[];
  }[];
  readonly agreed_by: string;
}

/** Starter item JSON shape matching roadmap-state.ts Item schema. */
export interface StarterItem {
  readonly id: string;
  readonly product: string;
  readonly phase: number;
  readonly lifecycle_phase: LifecyclePhase;
  readonly verification_level: VerificationLevel;
  readonly title: string;
  readonly after: readonly string[];
  readonly builds: readonly string[];
  readonly scope: string;
  readonly agreed_by: string;
}

/** Starter roadmap bundle (plan + four canonical lifecycle items) for a Daedalus consumer repository. */
export interface StarterRoadmap {
  readonly plan: StarterPlan;
  readonly items: readonly StarterItem[];
}

const PRODUCT_ID_RE = /^[a-z][a-z0-9-]*$/;

/** Creates a complete starter roadmap with Release 0 and all four lifecycle phases (Inception -> Elaboration -> Construction -> Transition). Pure. */
export function createStarterRoadmapPlan(input: StarterRoadmapInput): StarterRoadmap {
  const { productId, productTitle, agreedBy } = input;
  const releaseTitle = input.releaseTitle ?? `${productTitle} release 0`;
  const says = input.says ?? `Master roadmap for ${productTitle}, organized by release milestone and ISO/IEC/IEEE 15288 lifecycle phase.`;
  const inceptionId = `${productId}-inception`;
  const elaborationId = `${productId}-elaboration`;
  const constructionId = `${productId}-construction`;
  const transitionId = `${productId}-transition`;

  const plan: StarterPlan = {
    says,
    products: [{ id: productId, title: productTitle }],
    phases: [
      {
        product: productId,
        phase: 0,
        title: releaseTitle,
        exit: [
          {
            capability: `${productTitle} release 0 validated on a real consumer`,
            level: 7,
            evidence: "acceptance validation passed on a pinned release",
          },
        ],
      },
    ],
    agreed_by: agreedBy,
  };

  const items: readonly StarterItem[] = [
    {
      id: inceptionId,
      product: productId,
      phase: 0,
      lifecycle_phase: "inception",
      verification_level: defaultVerificationLevel("inception"),
      title: `${productTitle}: Inception (scope, purpose and first consumer)`,
      after: [],
      builds: [inceptionId],
      scope: "Agree purpose, scope, first named consumer and portfolio decision (ISO/IEC/IEEE 15288 6.4.1, 6.4.2).",
      agreed_by: agreedBy,
    },
    {
      id: elaborationId,
      product: productId,
      phase: 0,
      lifecycle_phase: "elaboration",
      verification_level: defaultVerificationLevel("elaboration"),
      title: `${productTitle}: Elaboration (architecture verification and Walking Skeleton)`,
      after: [inceptionId],
      builds: [elaborationId],
      scope: "Verify architecture views together and prove one thin end-to-end Walking Skeleton slice (ISO/IEC/IEEE 15288 6.4.3 to 6.4.5, 6.4.8, 6.4.9).",
      agreed_by: agreedBy,
    },
    {
      id: constructionId,
      product: productId,
      phase: 0,
      lifecycle_phase: "construction",
      verification_level: defaultVerificationLevel("construction"),
      title: `${productTitle}: Construction (incremental feature builds)`,
      after: [elaborationId],
      builds: [constructionId],
      scope: "Implement, integrate and verify feature builds with per-PR CI, unit/integration tests and deliberate-break proofs (ISO/IEC/IEEE 15288 6.4.6, 6.4.8, 6.4.9).",
      agreed_by: agreedBy,
    },
    {
      id: transitionId,
      product: productId,
      phase: 0,
      lifecycle_phase: "transition",
      verification_level: defaultVerificationLevel("transition"),
      title: `${productTitle}: Transition (pinned release and consumer validation)`,
      after: [constructionId],
      builds: [transitionId],
      scope: "Cut a pinned release and complete acceptance validation on a real consumer repository (ISO/IEC/IEEE 15288 6.4.10, 6.4.11).",
      agreed_by: agreedBy,
    },
  ];

  return { plan, items };
}

/** Files written by scaffoldRoadmap (empty when already present). */
export interface ScaffoldedRoadmap {
  readonly wrote: readonly string[];
}

const ROADMAP_PLAN_PATH = "docs/master/roadmap/plan.json";
const ROADMAP_ITEMS_DIR = "docs/master/roadmap/items";

/** Idempotently scaffolds docs/master/roadmap/plan.json and starter lifecycle items under root for a consumer repository. */
export const scaffoldRoadmap = Effect.fn("daedalus.scaffoldRoadmap")(function* (
  root: string,
  input: StarterRoadmapInput,
): Effect.fn.Return<ScaffoldedRoadmap, IoError | Refused, "naive/VentureFs"> {
  if (!PRODUCT_ID_RE.test(input.productId)) {
    return yield* new Refused({
      rule: "lifecycle-roadmap",
      message: `productId ${JSON.stringify(input.productId)} must match ${PRODUCT_ID_RE.source}`,
      hint: "use lowercase letters, digits and hyphens, starting with a letter",
    });
  }
  const starter = createStarterRoadmapPlan(input);
  const fs = yield* VentureFs;
  const files: readonly [string, string][] = [
    [ROADMAP_PLAN_PATH, `${JSON.stringify(starter.plan, null, 2)}\n`],
    ...starter.items.map(
      (item): [string, string] => [`${ROADMAP_ITEMS_DIR}/${item.id}.json`, `${JSON.stringify(item, null, 2)}\n`],
    ),
  ];
  const wrote: string[] = [];
  for (const [rel, text] of files) {
    const abs = join(root, rel);
    if (yield* fs.exists(abs)) continue;
    const dir = join(root, rel.split("/").slice(0, -1).join("/"));
    yield* fs.makeDirectory(dir);
    yield* fs.writeText(abs, text);
    wrote.push(rel);
  }
  return { wrote };
});
