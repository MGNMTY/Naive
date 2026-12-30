// Consumer-readiness check (docs/master/daedalus/consumer-readiness/README.md, EE-437 to EE-444).
// Evaluates named-first-consumer (inverted uses edges from check-view-interfaces) and readiness from real use.
//
//   node packages/daedalus/src/consumer-readiness/check.ts [--root <dir>] [--json] [--fix] [--max-releases <N>] [--require-proven]

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { edgesOf, readFaces, type Edge } from "../checks/check-view-interfaces.ts";
import { RULES } from "../rules/registry.ts";
import {
  evaluateConsumerReadiness,
  invertUsesEdges,
  lowerUnusedList,
} from "./rules.ts";
import {
  capabilityNodeId,
  ListedUnused,
  RealUse,
  RUNGS,
  type CapabilityFacts,
  type ConsumerReadinessReport,
} from "./schema.ts";
import { listAt } from "../where.ts";

export const LIST = listAt("packages/daedalus/src/consumer-readiness/unused.json");
export const DEFAULT_MAX_RELEASES = 2;

const BUILTIN_KINDS = ["module", "view", "check", "standard"] as const;
const BUILTIN_PROGRAMS = ["plan", "placement", "deletions", "builds", "citations"] as const;

const PinFile = Schema.Struct({
  release: Schema.optional(Schema.String),
  version: Schema.optional(Schema.String),
  daedalusVersion: Schema.optional(Schema.String),
});

const UseRecord = RealUse;

const AcceptancesFile = Schema.Struct({
  acceptances: Schema.Record(Schema.String, Schema.String),
});

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) =>
  new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

function readOptionalJson<A>(
  path: string,
  schema: Schema.Decoder<A, never>,
): Effect.Effect<A | null, CannotRun, "kernel/Files"> {
  return Effect.gen(function* () {
    const fs = yield* Files;
    if (!(yield* fs.exists(path))) return null;
    const raw = yield* readJson(path).pipe(Effect.mapError(cannot(path)));
    return yield* Schema.decodeUnknownEffect(schema)(raw).pipe(
      Effect.mapError((e) => new CannotRun({ message: `${path}: ${e.message}`, cause: e })),
    );
  });
}

function readRealUseRecords(
  rootDir: string,
): Effect.Effect<readonly RealUse[], CannotRun, "kernel/Files"> {
  return Effect.gen(function* () {
    const fs = yield* Files;
    const dir = join(rootDir, "docs/master/daedalus/consumer-readiness/uses");
    if (!(yield* fs.exists(dir))) return [];
    const entries = yield* fs.listEntries(dir).pipe(Effect.mapError(cannot(dir)));
    const out: RealUse[] = [];
    for (const entry of entries) {
      if (entry.isDirectory || !entry.name.endsWith(".json")) continue;
      const p = join(dir, entry.name);
      const raw = yield* readJson(p).pipe(Effect.mapError(cannot(p)));
      const decoded = yield* Schema.decodeUnknownEffect(UseRecord)(raw).pipe(
        Effect.mapError((e) => new CannotRun({ message: `${p}: ${e.message}`, cause: e })),
      );
      out.push(decoded);
    }
    return out;
  });
}

function readCapabilityUses(
  rootDir: string,
): Effect.Effect<readonly Edge[], CannotRun, "kernel/Files"> {
  return Effect.gen(function* () {
    const fs = yield* Files;
    const edges: Edge[] = [];
    // Include view-interface uses edges when running against the repository root.
    if (rootDir === process.cwd()) {
      const facesOpt = yield* readFaces().pipe(Effect.option);
      if (facesOpt._tag === "Some") edges.push(...edgesOf(facesOpt.value));
    }
    // Also read optional consumer-declared uses.json in consumer repositories.
    const consumerUsesPath = join(rootDir, "company/daedalus-uses.json");
    if (yield* fs.exists(consumerUsesPath)) {
      const raw = yield* readJson(consumerUsesPath).pipe(Effect.mapError(cannot(consumerUsesPath)));
      const ConsumerUses = Schema.Struct({
        consumer: Schema.String,
        uses: Schema.Array(Schema.String),
      });
      const decoded = yield* Schema.decodeUnknownEffect(ConsumerUses)(raw).pipe(
        Effect.mapError((e) => new CannotRun({ message: `${consumerUsesPath}: ${e.message}`, cause: e })),
      );
      for (const member of decoded.uses) {
        edges.push({ from: decoded.consumer, to: "daedalus", member });
      }
    }
    return edges;
  });
}

export interface CheckOptions {
  readonly root: string;
  readonly maxReleasesWithoutConsumer?: number;
  readonly requireProven?: boolean;
}

/** Runs the consumer-readiness check against a repository root. */
export const checkConsumerReadiness = Effect.fn("daedalus.checkConsumerReadiness")(function* (
  options: CheckOptions,
): Effect.fn.Return<
  { readonly report: ConsumerReadinessReport; readonly listed: ListedUnused },
  CannotRun,
  "kernel/Files"
> {
  const maxN = options.maxReleasesWithoutConsumer ?? DEFAULT_MAX_RELEASES;
  const listAbs = join(options.root, LIST);
  const listed =
    (yield* readOptionalJson(listAbs, ListedUnused)) ?? { unused: [] };

  const pin = yield* readOptionalJson(join(options.root, "company/daedalus.json"), PinFile);
  const releaseTag = pin?.release ?? (pin?.version ? `daedalus-v${pin.version}` : pin?.daedalusVersion ? `daedalus-v${pin.daedalusVersion}` : null);

  const edges = yield* readCapabilityUses(options.root);
  const consumersByTarget = invertUsesEdges(edges);
  const uses = yield* readRealUseRecords(options.root);
  const acceptancesFile = yield* readOptionalJson(
    join(options.root, "docs/master/daedalus/consumer-readiness/acceptances.json"),
    AcceptancesFile,
  );
  const acceptances = acceptancesFile?.acceptances ?? {};

  const caps: CapabilityFacts[] = [];

  for (const r of RULES) {
    const shortName = r.id.startsWith("daedalus:") ? r.id.slice("daedalus:".length) : r.id;
    const id = capabilityNodeId("rule", shortName);
    const consumers = [
      ...new Set([
        ...(consumersByTarget.get(id) ?? []),
        ...(consumersByTarget.get(r.id) ?? []),
      ]),
    ].sort();
    caps.push({
      id,
      sort: "rule",
      name: shortName,
      consumers,
      specified: true,
      tests: true,
      canary: r.lands === "required",
      released: r.lands === "required" ? releaseTag : null,
      releasesSince: 0,
      realUses: uses.filter((u) => u.capability === id || u.capability === r.id),
      accepted: acceptances[id] ?? acceptances[r.id] ?? null,
    });
  }

  for (const kind of BUILTIN_KINDS) {
    const id = capabilityNodeId("kind", kind);
    caps.push({
      id,
      sort: "kind",
      name: kind,
      consumers: consumersByTarget.get(id) ?? [],
      specified: true,
      tests: true,
      canary: true,
      released: releaseTag,
      releasesSince: 0,
      realUses: uses.filter((u) => u.capability === id),
      accepted: acceptances[id] ?? null,
    });
  }

  for (const program of BUILTIN_PROGRAMS) {
    const id = capabilityNodeId("program", program);
    caps.push({
      id,
      sort: "program",
      name: program,
      consumers: consumersByTarget.get(id) ?? [],
      specified: true,
      tests: true,
      canary: true,
      released: releaseTag,
      releasesSince: 0,
      realUses: uses.filter((u) => u.capability === id),
      accepted: acceptances[id] ?? null,
    });
  }

  const report = evaluateConsumerReadiness(caps, {
    maxReleasesWithoutConsumer: maxN,
    listed,
    requireProven: options.requireProven ?? false,
    listPath: LIST,
  });

  return { report, listed };
});

function parseNumberFlag(args: readonly string[], flag: string, fallback: number): number {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1] !== undefined) {
    const n = Number(args[idx + 1]);
    if (Number.isFinite(n) && n >= 0) return Math.floor(n);
  }
  const eq = args.find((a) => a.startsWith(`${flag}=`));
  if (eq) {
    const n = Number(eq.slice(flag.length + 1));
    if (Number.isFinite(n) && n >= 0) return Math.floor(n);
  }
  return fallback;
}

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const rootDir = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  const maxReleasesWithoutConsumer = parseNumberFlag(args, "--max-releases", DEFAULT_MAX_RELEASES);
  const requireProven = args.includes("--require-proven");

  await runMain(
    Effect.gen(function* () {
      const { report, listed } = yield* checkConsumerReadiness({
        root: rootDir,
        maxReleasesWithoutConsumer,
        requireProven,
      });

      if (args.includes("--fix")) {
        const lowered = lowerUnusedList(report.unused, listed);
        yield* writeJson(join(rootDir, LIST), lowered).pipe(Effect.mapError(cannot(LIST)));
        console.log(`consumer-readiness: --fix lowered ${LIST} to what is still unused; it never adds an entry`);
        return;
      }

      if (handOver(report.findings, `${report.capabilities.length} capabilities`)) return;
      if (args.includes("--json")) {
        console.log(JSON.stringify(report, null, 2));
      } else {
        const summary = RUNGS.map((r) => `${report.counts[r]} ${r}`).join(", ");
        console.log(
          `consumer-readiness: ${report.capabilities.length} capabilities (${summary}); ${report.findings.length ? "findings below" : "ok"}`,
        );
        for (const f of report.findings) console.log(`  ${f}`);
      }

      process.exitCode = report.findings.length > 0 ? 1 : 0;
    }),
  );
}
