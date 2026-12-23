// Versioned work-instruction registry and loader for packages/daedalus/skills/ (EE-413, EE-447).
// Imports Effect and neutral primitives from packages/kernel only; zero packages/naive imports.
import { createHash } from "node:crypto";
import { join } from "node:path";
import { Effect } from "effect";
import { NotFound, Refused, type IoError } from "../../../kernel/src/ports/errors.ts";
import { VentureFs } from "../../../kernel/src/ports/fs.ts";
import type { LiveMethodStage, WorkInstructionMeta, WorkInstructionStatus } from "./schema.ts";

/** Canonical declaration of a shipped work instruction before its content hash is computed. */
export interface WorkInstructionSpec {
  readonly id: string;
  readonly file: string;
  readonly status: WorkInstructionStatus;
  readonly extendsPstackPrinciple: string;
  readonly stages: readonly LiveMethodStage[];
}

/** Loaded work instruction with verified sha256 version and immutable prompt text. */
export interface LoadedWorkInstruction extends WorkInstructionMeta {
  readonly text: string;
}

/** Immutable prompt bundle pinned at method-run start (MethodRun.tla PinnedInstructionsImmutable). */
export interface PromptBundle {
  readonly daedalusVersion: string;
  readonly pstackVersion: string;
  readonly bundleHash: string;
  readonly instructions: Readonly<Record<string, LoadedWorkInstruction>>;
}

/** Relative directory inside the repository holding Daedalus work instructions. */
export const WORK_INSTRUCTIONS_DIR = "packages/daedalus/skills";

/** Default pinned pstack version metadata carried in releases (EE-369). */
export const DEFAULT_PSTACK_VERSION = "0.15.51";

/** Default Daedalus release version metadata carried in prompt bundles. */
export const DEFAULT_DAEDALUS_VERSION = "0.2.0";

/**
 * Canonical registry of work instructions shipped in packages/daedalus/skills/ (EE-413, EE-447).
 * Every entry names the pstack principle it extends and the method stages that declare it.
 */
export const WORK_INSTRUCTION_SPECS: readonly WorkInstructionSpec[] = [
  {
    id: "gap-hunt",
    file: "gap-hunt/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "attack-the-premise",
    stages: ["ground"],
  },
  {
    id: "concept-family",
    file: "concept-family/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "model-the-domain",
    stages: ["ground", "sketch"],
  },
  {
    id: "runtime-view",
    file: "runtime-view/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "model-the-domain",
    stages: ["sketch"],
  },
  {
    id: "master-design",
    file: "master-design/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "foundational-thinking",
    stages: ["sketch", "agree"],
  },
  {
    id: "master-build",
    file: "master-build/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "sequence-verifiable-units",
    stages: ["build", "verify", "ship"],
  },
  {
    id: "state-machines-and-effect",
    file: "state-machines-and-effect/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "model-the-domain",
    stages: ["sketch", "build"],
  },
  {
    id: "decision-record",
    file: "decision-record/SKILL.md",
    status: "in-force",
    extendsPstackPrinciple: "encode-lessons-in-structure",
    stages: ["agree"],
  },
];

/** Pure sha256 hex digest of prompt text (EE-413). */
export function sha256Text(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/**
 * Pure bundle hash over sorted (id, version) pairs of all in-force instructions
 * plus the pinned pstack version (build-method-program/README.md Derivation).
 */
export function computeBundleHash(
  entries: readonly Pick<WorkInstructionMeta, "id" | "version" | "status">[],
  pstackVersion: string,
): string {
  const inForce = entries
    .filter((entry) => entry.status === "in-force")
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id));
  const payload = JSON.stringify({
    pstackVersion,
    instructions: inForce.map((e) => [e.id, e.version]),
  });
  return sha256Text(payload);
}

/**
 * Pure orphan-instruction detector (EE-447): returns any instruction declared by no method stage.
 */
export function findOrphanInstructions(
  specs: readonly Pick<WorkInstructionSpec, "id" | "stages">[],
): readonly string[] {
  return specs.filter((spec) => spec.stages.length === 0).map((spec) => spec.id);
}

/**
 * Pure helper to verify the gap-hunt prompt carries the required Concept families step.
 */
export function hasGapHuntConceptFamilies(text: string): boolean {
  return /concept families/i.test(text);
}

/**
 * Loads all registered work instructions from disk via VentureFs, verifies non-empty prompt text
 * and gap-hunt's concept-families coverage, computes sha256 versions, and builds an immutable PromptBundle.
 */
export const loadPromptBundle = (
  repoRoot: string,
  options?: {
    readonly specs?: readonly WorkInstructionSpec[];
    readonly daedalusVersion?: string;
    readonly pstackVersion?: string;
  },
): Effect.Effect<PromptBundle, IoError | NotFound | Refused, "naive/VentureFs"> =>
  Effect.gen(function* () {
    const fs = yield* VentureFs;
    const specs = options?.specs ?? WORK_INSTRUCTION_SPECS;
    const daedalusVersion = options?.daedalusVersion ?? DEFAULT_DAEDALUS_VERSION;
    const pstackVersion = options?.pstackVersion ?? DEFAULT_PSTACK_VERSION;

    const orphans = findOrphanInstructions(specs);
    if (orphans.length > 0) {
      return yield* Effect.fail(
        new Refused({
          rule: "EE-447:orphan-work-instruction",
          message: `Work instruction(s) declared by no stage: ${orphans.join(", ")}`,
        }),
      );
    }

    const loadedList: LoadedWorkInstruction[] = [];
    const instructions: Record<string, LoadedWorkInstruction> = {};

    for (const spec of specs) {
      const fullPath = join(repoRoot, WORK_INSTRUCTIONS_DIR, spec.file);
      const exists = yield* fs.exists(fullPath);
      if (!exists) {
        return yield* Effect.fail(new NotFound({ what: `work instruction ${spec.id}`, path: fullPath }));
      }
      const text = yield* fs.readText(fullPath);
      if (text.trim().length === 0) {
        return yield* Effect.fail(
          new Refused({
            rule: "EE-413:empty-work-instruction",
            message: `Work instruction ${spec.id} at ${fullPath} is empty`,
          }),
        );
      }
      if (spec.id === "gap-hunt" && !hasGapHuntConceptFamilies(text)) {
        return yield* Effect.fail(
          new Refused({
            rule: "EE-413:gap-hunt-concept-families",
            message: "gap-hunt work instruction must include the concept families step",
          }),
        );
      }
      const loaded: LoadedWorkInstruction = {
        ...spec,
        version: sha256Text(text),
        text,
      };
      loadedList.push(loaded);
      instructions[spec.id] = loaded;
    }

    const bundleHash = computeBundleHash(loadedList, pstackVersion);
    return {
      daedalusVersion,
      pstackVersion,
      bundleHash,
      instructions,
    };
  });

/**
 * Strictly resolves a work instruction from a pinned PromptBundle, refusing mid-run hash drift
 * or missing instructions (MethodRun.tla PinnedInstructionsImmutable).
 */
export const resolvePinnedPrompt = (
  bundle: PromptBundle,
  id: string,
  expectedBundleHash: string,
  expectedInstructionVersion?: string,
): Effect.Effect<LoadedWorkInstruction, NotFound | Refused> =>
  Effect.gen(function* () {
    if (bundle.bundleHash !== expectedBundleHash) {
      return yield* Effect.fail(
        new Refused({
          rule: "EE-413:pinned-instruction-drift",
          message: `Prompt bundle hash ${bundle.bundleHash} does not match pinned run hash ${expectedBundleHash}`,
        }),
      );
    }
    const entry = bundle.instructions[id];
    if (!entry) {
      return yield* Effect.fail(new NotFound({ what: `pinned work instruction ${id}` }));
    }
    if (expectedInstructionVersion !== undefined && entry.version !== expectedInstructionVersion) {
      return yield* Effect.fail(
        new Refused({
          rule: "EE-413:pinned-instruction-drift",
          message: `Work instruction ${id} version ${entry.version} does not match pinned version ${expectedInstructionVersion}`,
        }),
      );
    }
    return entry;
  });
