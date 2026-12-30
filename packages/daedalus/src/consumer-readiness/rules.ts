// Pure rules for named first consumer and readiness from real use (consumer-readiness/README.md, EE-437 to EE-444).
import { createHash } from "node:crypto";
import type { Edge } from "../checks/check-view-interfaces.ts";
import { listAt } from "../where.ts";
import {
  RUNGS,
  type CapabilityFacts,
  type CapabilityRegisterEntry,
  type ConsumerReadinessReport,
  type ConsumerStage,
  type ListedUnused,
  type RealUse,
  type Rung,
} from "./schema.ts";

const PERSON_MESSAGE_ID = /^cmsg_[0-9A-Za-z]+$/;

function canonicalize(value: unknown): unknown {
  if (typeof value === "string") return value.replace(/\r\n/g, "\n");
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const v = (value as Record<string, unknown>)[key];
      if (v !== undefined) out[key] = canonicalize(v);
    }
    return out;
  }
  return value;
}

/** Deterministic 12-character hex SHA-256 hash of a published interface member or capability payload. Pure. */
export function memberHash(value: unknown): string {
  const payload = typeof value === "string"
    ? value.replace(/\r\n/g, "\n")
    : JSON.stringify(canonicalize(value));
  return createHash("sha256").update(payload, "utf8").digest("hex").slice(0, 12);
}

/** True when an acceptance id has the required person message id shape (EE-440). Pure. */
export function isWellFormedAcceptance(id: string | null): boolean {
  return id !== null && PERSON_MESSAGE_ID.test(id);
}

/** Maps kitRun provenance into RealUse.from so Fact 1 stays delegated to kit.ts. Pure. */
export function realUseFromKitRun(
  kitRunResult: { readonly from: "release" | "branch" },
  releaseTag: string | null,
): string | null {
  return kitRunResult.from === "release" ? releaseTag : null;
}

/** Pure. Four facts, no model, no person's word. */
export function counts(u: RealUse, f: CapabilityFacts): boolean {
  return (
    u.from !== null &&
    u.from === f.released &&
    u.subject.kind === "repository" &&
    u.run.required &&
    u.run.merged &&
    u.consumer !== "daedalus" &&
    f.consumers.includes(u.consumer)
  );
}

/** Pure. Derives a capability's rung as the last gate passed, enforcing LadderOrdered by construction. */
export function rung(f: CapabilityFacts): Rung {
  if (f.consumers.length === 0) return "unasked";
  if (!f.specified) return "asked";
  if (!f.tests) return "specified";
  if (!f.canary) return "built";
  if (f.released === null) return "canaried";
  const real = f.realUses.filter((u) => counts(u, f));
  return real.length > 0 && isWellFormedAcceptance(f.accepted) ? "proven" : "released";
}

/** Pure. Lists every fact still missing for a capability to reach proven, so --json always explains a low rung. */
export function missingFacts(f: CapabilityFacts): readonly string[] {
  const missing: string[] = [];
  if (f.consumers.length === 0) missing.push("consumer-uses-edge");
  if (!f.specified) missing.push("frozen-spec-build-record");
  if (!f.tests) missing.push("passing-acceptance-tests");
  if (!f.canary) missing.push("corpus-canary-coverage");
  if (f.released === null) missing.push("release-tag");
  const real = f.realUses.filter((u) => counts(u, f));
  if (real.length === 0) missing.push("counted-real-use");
  if (!isWellFormedAcceptance(f.accepted)) missing.push("person-acceptance-id");
  return missing;
}

/** Pure. Derives the five consumer stages: none, asked, built, released, gone. */
export function consumerStage(f: CapabilityFacts, retired = false): ConsumerStage {
  if (retired) return "gone";
  if (f.released !== null) return "released";
  if (f.tests) return "built";
  if (f.consumers.length > 0) return "asked";
  return "none";
}

/**
 * Pure. Named first consumer filter: a capability with no consumer, released,
 * and sitting through at least n releases is flagged unused. Never flags a capability with a consumer.
 */
export function unused(caps: readonly CapabilityFacts[], n: number): readonly CapabilityFacts[] {
  const threshold = Math.max(0, Math.floor(n));
  return caps.filter(
    (c) => c.consumers.length === 0 && c.released !== null && c.releasesSince >= threshold,
  );
}

/**
 * Pure. Inverts declared uses edges (from check-view-interfaces.ts) into a map of
 * target member/capability id -> sorted unique consumer ids, excluding "daedalus" itself.
 */
export function invertUsesEdges(
  edges: readonly Edge[],
  aliases?: ReadonlyMap<string, string>,
): ReadonlyMap<string, readonly string[]> {
  const byTarget = new Map<string, Set<string>>();
  for (const e of edges) {
    if (!e.from || e.from === "daedalus") continue;
    const targets = new Set<string>([e.member]);
    const mapped = aliases?.get(e.member);
    if (mapped) targets.add(mapped);
    for (const t of targets) {
      let set = byTarget.get(t);
      if (!set) {
        set = new Set<string>();
        byTarget.set(t, set);
      }
      set.add(e.from);
    }
  }
  const out = new Map<string, readonly string[]>();
  for (const [target, consumers] of byTarget.entries()) {
    out.set(target, [...consumers].sort());
  }
  return out;
}

export interface EvaluateOptions {
  readonly maxReleasesWithoutConsumer: number;
  readonly listed: ListedUnused;
  readonly requireProven?: boolean;
  readonly listPath?: string;
}

/** Pure. Evaluates every capability's rung, unused status, and findings against the shrink-only list. */
export function evaluateConsumerReadiness(
  caps: readonly CapabilityFacts[],
  options: EvaluateOptions,
): ConsumerReadinessReport {
  const listPath = options.listPath ?? listAt("packages/daedalus/src/consumer-readiness/unused.json");
  const unusedSet = new Set(unused(caps, options.maxReleasesWithoutConsumer).map((c) => c.id));
  const listedSet = new Set(options.listed.unused);

  const entries: CapabilityRegisterEntry[] = [...caps]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((c) => {
      const r = rung(c);
      const countedUses = c.realUses.filter((u) => counts(u, c)).length;
      const hash = memberHash({ id: c.id, sort: c.sort, name: c.name });
      return {
        id: c.id,
        sort: c.sort,
        name: c.name,
        rung: r,
        stage: consumerStage(c),
        consumers: [...c.consumers].sort(),
        releasesSince: c.releasesSince,
        countedUses,
        unused: unusedSet.has(c.id),
        memberHash: hash,
        missing: missingFacts(c),
      };
    });

  const rungCounts = Object.fromEntries(RUNGS.map((r) => [r, 0])) as Record<Rung, number>;
  for (const e of entries) rungCounts[e.rung] += 1;

  const findings: string[] = [];
  const unusedIds = entries.filter((e) => e.unused).map((e) => e.id);

  for (const id of unusedIds) {
    if (!listedSet.has(id)) {
      findings.push(
        `unused ${id}: released with no consumer uses edge for >= ${options.maxReleasesWithoutConsumer} releases and not listed in ${listPath}`,
      );
    }
  }
  for (const id of [...listedSet].sort()) {
    if (!unusedSet.has(id)) {
      findings.push(
        `unused ${id}: listed in ${listPath} but now used or no longer flagged; lower the list (it only shrinks, --fix does it)`,
      );
    }
  }

  if (options.requireProven) {
    for (const e of entries) {
      if (e.rung !== "proven") {
        findings.push(
          `readiness ${e.id} ${e.rung}: missing ${e.missing.join(", ")}`,
        );
      }
    }
  }

  const readyForRelease = findings.length === 0 && (!options.requireProven || entries.every((e) => e.rung === "proven"));

  return {
    capabilities: entries,
    counts: rungCounts,
    unused: unusedIds,
    findings,
    readyForRelease,
  };
}

/** Pure. Shrink-only list updater for --fix: removes ids no longer unused, never adds a new id. */
export function lowerUnusedList(unusedIds: readonly string[], listed: ListedUnused): ListedUnused {
  const current = new Set(unusedIds);
  const kept = [...new Set(listed.unused)].filter((id) => current.has(id)).sort();
  return {
    ...(listed.says !== undefined ? { says: listed.says } : {}),
    unused: kept,
  };
}
