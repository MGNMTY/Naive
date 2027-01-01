// What Daedalus's rules establish, worked out as an assurance case from the rule registry and the SARIF log of the
// rule runs (EE-757, EE-728). The names are those of OMG's Structured Assurance Case Metamodel 2.3 (formal/23-05-08),
// with the clause beside each. The case is a reading of the log and is never stored. The standard writes an argument
// down and leaves judging it to its user (7.3), so which declaration a claim gets is our rule, stated in `declared`.
import type { Log, Result } from "sarif";
import { Refused } from "../../../effect-base/src/errors.ts";
import type { Rule } from "./schema.ts";

/** SACM 11.8. A log gives only `asserted`, `needsSupport` and `defeated`: it does not say that a run used a stand-in. A build's case gives `assumed` too (./build-case.ts). Nothing is taken as axiomatic or cited. */
export type AssertionDeclaration = "asserted" | "needsSupport" | "assumed" | "axiomatic" | "defeated" | "asCited";

/** SACM 8.2 and 8.6: every element has an identifier unique in the case and a name, and may carry notes (8.11). */
interface Element { readonly gid: string; readonly name: string; readonly note?: readonly string[] }

/** SACM 11.11. `description` is the proposition. */
export interface Claim extends Element { readonly type: "Claim"; readonly description: string; readonly assertionDeclaration: AssertionDeclaration }
/** SACM 11.9: the citation of an artifact inside the argument. */
export interface ArtifactReference extends Element { readonly type: "ArtifactReference"; readonly referencedArtifactElement: readonly string[] }
/** SACM 11.15 and 11.13: the cited artifacts help establish the claim, or count against it when `isCounter`. Every source is an ArtifactReference. */
export interface AssertedEvidence extends Element { readonly type: "AssertedEvidence"; readonly source: readonly string[]; readonly target: string; readonly isCounter: boolean; readonly assertionDeclaration: "asserted" }
/** SACM 11.12: why the premises are enough for the conclusion. */
export interface ArgumentReasoning extends Element { readonly type: "ArgumentReasoning"; readonly description: string }
/** SACM 11.14 and 11.13: the truth of the source claims is said to infer the truth of the target claim. `reasoning` is an ArgumentReasoning. */
export interface AssertedInference extends Element { readonly type: "AssertedInference"; readonly source: readonly string[]; readonly target: string; readonly isCounter: false; readonly reasoning?: string; readonly assertionDeclaration: "asserted" }
export type ArgumentationElement = Claim | ArtifactReference | ArgumentReasoning | AssertedEvidence | AssertedInference;

/** SACM 12.7. */
export interface Artifact extends Element { readonly type: "Artifact"; readonly version: string; readonly date: string }
/** SACM 12.10. */
export interface Resource extends Element { readonly type: "Resource"; readonly location: string }
/** SACM 12.11: the work that made an artifact. */
export interface Activity extends Element { readonly type: "Activity"; readonly startTime: string; readonly endTime: string }
/** SACM 12.12: the method an artifact was made with. */
export interface Technique extends Element { readonly type: "Technique" }
/** SACM 12.13: the person, organization or tool that made it. */
export interface Participant extends Element { readonly type: "Participant" }
/** SACM 12.14: its name says what the relationship means. */
export interface ArtifactAssetRelationship extends Element { readonly type: "ArtifactAssetRelationship"; readonly source: readonly string[]; readonly target: readonly string[] }
export type ArtifactElement = Artifact | Resource | Activity | Technique | Participant | ArtifactAssetRelationship;

/** SACM 9.2, with one argument package (11.4) and one artifact package (12.2). */
export interface AssuranceCase extends Element {
  readonly type: "AssuranceCasePackage";
  readonly argumentPackage: Element & { readonly type: "ArgumentPackage"; readonly argumentationElement: readonly ArgumentationElement[] };
  readonly artifactPackage: Element & { readonly type: "ArtifactPackage"; readonly artifactElement: readonly ArtifactElement[] };
}

/** The claim a build makes when it merges, written by hand (EE-757). */
export interface TopClaim { readonly gid: string; readonly name: string; readonly description: string }

export interface AssuranceOptions {
  /** When the log was read, written as each artifact's date. */
  readonly at: string;
  /** Where the log is kept, written into each resource's location before the result's JSON pointer. */
  readonly logLocation: string;
}

const refuse = (message: string): never => { throw new Refused({ rule: "daedalus:rule-registry", message }); };

/**
 * Our rule for a rule's claim: a result that failed defeats it; else a result that passed asserts it;
 * with no result, because the rule could not run or did not run, it needs support.
 */
const declared = (results: readonly Result[]): AssertionDeclaration =>
  results.some((r) => r.kind === "fail") ? "defeated" : results.length > 0 ? "asserted" : "needsSupport";

/** Our rule for a claim that rests on others: one defeated premise defeats it; else one premise that needs support leaves it needing support. */
export const concluded = (premises: readonly AssertionDeclaration[]): AssertionDeclaration =>
  premises.includes("defeated") ? "defeated" : premises.every((p) => p === "asserted") ? "asserted" : "needsSupport";

/**
 * The assurance case of one SARIF log. `rules` is the registry the log was written from, and `top` the claim that
 * rests on the rules a change must pass. A log with no run, a result for a rule the registry does not hold in force,
 * and a result that neither passed nor failed are refused.
 */
export function assuranceCaseOf(log: Log, rules: readonly Rule[], top: TopClaim, options: AssuranceOptions): AssuranceCase {
  const run = log.runs[0] ?? refuse("the log holds no run, so there is nothing to read claims from");
  const live = rules.filter((r) => !r.retired);
  const inForce = new Set(live.map((r) => r.id));
  const version = run.tool.driver.version ?? refuse("the log does not say the tool's version, so its artifacts would have none");

  const byRule = new Map<string, { readonly result: Result; readonly index: number }[]>();
  (run.results ?? []).forEach((result, index) => {
    const id = result.ruleId ?? refuse(`result ${index} names no rule`);
    if (!inForce.has(id)) refuse(`result ${index} is for rule ${id}, which the registry does not hold in force`);
    if (result.kind !== "pass" && result.kind !== "fail") refuse(`result ${index} of rule ${id} is of kind ${String(result.kind)}, which neither passes nor fails`);
    byRule.set(id, [...(byRule.get(id) ?? []), { result, index }]);
  });

  const argument: ArgumentationElement[] = [];
  const artifacts: ArtifactElement[] = [];
  const stateOf = new Map<string, AssertionDeclaration>();
  for (const rule of live) {
    const found = byRule.get(rule.id) ?? [];
    const state = declared(found.map((f) => f.result));
    stateOf.set(rule.id, state);
    argument.push({ type: "Claim", gid: `claim:${rule.id}`, name: rule.id, description: rule.about, assertionDeclaration: state });
    for (const { index } of found) {
      artifacts.push(
        { type: "Artifact", gid: `artifact:${index}`, name: `SARIF result ${index} of ${rule.id}`, version, date: options.at },
        { type: "Resource", gid: `resource:${index}`, name: `where result ${index} is`, location: `${options.logLocation}#/runs/0/results/${index}` },
        { type: "ArtifactAssetRelationship", gid: `located:${index}`, name: "is located at", source: [`artifact:${index}`], target: [`resource:${index}`] },
      );
      argument.push({ type: "ArtifactReference", gid: `reference:${index}`, name: `result ${index} of ${rule.id}`, referencedArtifactElement: [`artifact:${index}`] });
    }
    if (found.length > 0) {
      argument.push({ type: "AssertedEvidence", gid: `evidence:${rule.id}`, name: state === "defeated" ? `what counts against ${rule.id}` : `what supports ${rule.id}`, source: found.map((f) => `reference:${f.index}`), target: `claim:${rule.id}`, isCounter: state === "defeated", assertionDeclaration: "asserted" });
    }
  }

  const premises = live.filter((r) => r.lands === "required");
  argument.push(
    { type: "Claim", gid: top.gid, name: top.name, description: top.description, assertionDeclaration: concluded(premises.map((r) => stateOf.get(r.id)!)) },
    { type: "AssertedInference", gid: `inference:${top.gid}`, name: "every rule a change must pass holds", source: premises.map((r) => `claim:${r.id}`), target: top.gid, isCounter: false, assertionDeclaration: "asserted" },
  );

  return {
    type: "AssuranceCasePackage", gid: `case:${top.gid}`, name: top.name,
    argumentPackage: { type: "ArgumentPackage", gid: `argument:${top.gid}`, name: `the argument for ${top.name}`, argumentationElement: argument },
    artifactPackage: { type: "ArtifactPackage", gid: `artifacts:${top.gid}`, name: `the results cited for ${top.name}`, artifactElement: artifacts },
  };
}
