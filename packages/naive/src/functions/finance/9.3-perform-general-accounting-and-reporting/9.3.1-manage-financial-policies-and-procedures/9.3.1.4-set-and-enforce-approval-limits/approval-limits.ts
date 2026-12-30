// 9.3.1.4: which limits of an agreed policy are for a kind of decision the business set apart, and the request for the right to approve up to each one.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { requestOf, type Guarded } from "../../../asks-for-records.ts";
import { amountInWords, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";

type Limit = NonNullable<Policy["limits"]>[number];
type Kind = DecisionRights["classes"][number];
interface Matched { readonly limit: Limit; readonly kind: Kind }
const kindsOf = (f: Facts): readonly Kind[] => kept(f, DecisionRights).flatMap((r) => r.value.classes);
const agreed = (f: Facts): readonly Kept<Policy>[] => kept(f, Policy).filter((p) => p.value.status === "approved" && p.value.limits?.length);
/** Each limit of a policy that is for a kind of decision, beside that kind. A limit on anything else is not a right to approve. */
const matched = (f: Facts, p: Kept<Policy>): readonly Matched[] => (p.value.limits ?? []).flatMap((limit) => kindsOf(f).filter((k) => k.id === limit.id).map((kind) => ({ limit, kind })));
const rightsOf = (f: Facts, p: Kept<Policy>): readonly string[] => matched(f, p).flatMap(({ limit, kind }) =>
  limit.amount && kind.owner ? [`Give a right to approve ${limit.name} (${limit.id}) up to ${amountInWords(limit.amount)}. Above that, ${kind.owner} decides.`] : []);

const isUnclear = (f: Facts): boolean => kept(f, Constraints).some((c) => c.value.must_not.some((line) => !line.statement.trim()));
/** What the business must never do goes into every request. That nobody has listed it is said too, because it is not the same as there being nothing. */
const linesToKeep = (f: Facts): readonly string[] => kept(f, Constraints).length
  ? kept(f, Constraints).flatMap((c) => c.value.must_not.map((line) => `It must keep to this line: ${line.statement.trim().replace(/\.$/, "")}.`))
  : ["Nobody has yet listed what the business must never do."];

export const missingForLimits = (f: Facts): readonly string[] => {
  const pairs = agreed(f).flatMap((p) => matched(f, p));
  return [
    ...(agreed(f).length ? [] : ["a policy that is approved and sets a limit"]),
    ...kindsOf(f).filter((k) => !k.owner).map((k) => `who owns ${k.id} in decision-rights`),
    ...pairs.filter((x) => !x.limit.amount).map((x) => `the amount of the limit ${x.limit.id} in its policy`),
    ...(agreed(f).length && !pairs.length ? ["a policy with a limit for one of the kinds in decision-rights"] : []),
    ...(isUnclear(f) ? ["what a line in constraints rules out"] : []),
  ];
};

const wantFor = (p: Kept<Policy>) => ({ type: Delegation, subject: { type: Policy, id: p.id }, basis: [p.id] });
export const rightsWanted: Guarded = {
  from: "9.3.1.4", types: [Delegation], reads: [Policy, DecisionRights], mayRead: [Constraints],
  ready: goodEnough({ says: "an approved policy sets a limit with an amount for a kind of decision that has an owner", needs: [Policy, DecisionRights], weighs: [Constraints], lacking: missingForLimits, opens: (f) => !isUnclear(f) && agreed(f).some((p) => rightsOf(f, p).length > 0) }),
  wants: (f) => agreed(f).filter((p) => rightsOf(f, p).length).map((p) => ({ ...wantFor(p), about: [...rightsOf(f, p), ...linesToKeep(f)].join(" ") })),
  // The policy no longer stands, or no kind of decision is left that its limits are for.
  over: (r, f) => !agreed(f).some((p) => requestOf(wantFor(p)) === r.id && matched(f, p).length > 0),
};
export const kindsWithoutLimit = (f: Facts): Figures => ({
  "Kinds of approval that have no limit, or no role above the limit": kindsOf(f).filter((k) => !k.owner || !agreed(f).some((p) => p.value.limits?.some((l) => l.id === k.id && l.amount))).map((k) => k.id),
});
