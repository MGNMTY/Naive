// A role's instructions, rendered from its role.json (EE-346, A3 part 3). role.json is the only source: what the role
// answers for (pcf), what it reads and makes (reads, artifacts), who verifies it, its tier, level and classes, and the
// guidance a rule cannot hold yet, kept as data in `guidance`. No role keeps a hand-written SKILL.md, so the text an
// agent reads cannot drift from the facts the door and the checks use.
//
// Pure: it takes the role and the PCF names and returns Markdown. The brief (engine/agents/brief.ts) serves it.

import type { Role } from "../records/types/records.d.ts";

/** The holder line each kind gets unless the role states its own (`holder`). */
export const HOLDER: Readonly<Record<Role["kind"], string>> = Object.freeze({
  agent: "An agent holds this role. Act only within the decision classes delegation grants you, never verify your own work, and hand anything outside your reach to the role that owns it.",
  person: "A person holds this role. Naive never deploys it as an agent. An agent working for the venture treats each decision this role owns as the person's: it drafts, checks and recommends, and the person decides.",
  either: "An agent or a person holds this role. When an agent holds it, the agent prepares and recommends, and the decisions in it stay with a person. Act only within the decision classes delegation grants you, never verify your own work, and hand anything outside your reach to the role that owns it.",
});

/** The rules every role keeps, rendered last. The door, the handoff reviewer rule and the harness deny rules hold them. */
export const ALWAYS: readonly string[] = Object.freeze([
  "Decide a class of decision that belongs to a person. You recommend, and a person decides.",
  "Read or print `.env*` files.",
]);

const ANSWER = "What you answer for", READS = "What you read and what you make", VERIFIES = "Who verifies you";
/** Guidance headings the renderer places itself: the derived sections it adds to, and the never list. */
const OWN = new Set([ANSWER, READS, VERIFIES, "never"]);

const list = (xs: readonly string[]): string => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const tick = (xs: readonly string[]): string[] => xs.map((x) => `\`${x}\``);

/** The role's instructions as Markdown. `pcfName` names an APQC element by its hierarchy id, or returns undefined. */
export function renderRole(r: Role, pcfName: (id: string) => string | undefined = () => undefined): string {
  const out: string[] = [`# ${r.name}`, "", r.description.trim(), "", r.holder ?? HOLDER[r.kind], ""];
  const facts = [
    r.function ? `Function: ${r.function}.` : "",
    r.portfolio?.length ? `Portfolio: ${list(r.portfolio)}.` : "",
    r.default_tier ? `Default tier: ${r.default_tier}.` : "",
    r.level ? `Level: SFIA ${r.level}.` : "",
    r.verified_by ? `Verified by: ${r.verified_by}${r.also_verified_by?.length ? `, and also ${list(r.also_verified_by)}` : ""}.` : "",
    r.grantable_classes?.length ? `Classes it may be granted: ${r.grantable_classes.join(", ")}.` : "",
  ].filter(Boolean);
  if (facts.length) out.push(facts.join(" "), "");
  for (const g of r.guidance ?? []) if (!g.heading) out.push(g.body.trim(), "");
  if (r.skill) out.push(`The role's work draws on \`${r.skill}\`.`, "");
  const answers = [
    ...(r.pcf ?? []).map((p) => `- APQC PCF ${p.id}${pcfName(p.id) ? `, ${pcfName(p.id)}` : ""}: ${p.raci}.`),
    ...(r.onet ?? []).map((o) => `- O*NET ${o.code}, ${o.title}, is the occupation the role is named after.`),
  ];
  const extra = (h: string): string[] => (r.guidance ?? []).filter((g) => g.heading === h).map((g) => g.body.trim());
  if (answers.length || extra(ANSWER).length) out.push(`## ${ANSWER}`, "", ...answers, ...extra(ANSWER), "");
  const makes = (r.artifacts ?? []).map((a) => ("record_type" in a ? a.record_type : a.document_kind));
  const reads = [
    ...(r.reads?.length ? [`- You read ${list(tick(r.reads))}.`] : []),
    makes.length ? `- You make ${list(tick(makes))}.` : "- You make no record type of your own yet. Your work lands as decisions and handoffs until Naive has a record type for it.",
  ];
  out.push(`## ${READS}`, "", ...reads, ...extra(READS), "");
  if (extra(VERIFIES).length) out.push(`## ${VERIFIES}`, "", ...extra(VERIFIES), "");
  const researchOwn = (r.guidance ?? []).some((g) => /^How (you|it) research/.test(g.heading ?? ""));
  if (r.research && !researchOwn) out.push("## How you research", "", `In this order: ${list(r.research.methods)}.${r.research.questions?.length ? " Ask first:" : ""}`, ...(r.research.questions?.length ? ["", ...r.research.questions.map((q) => `- ${q}`)] : []), "");
  for (const g of r.guidance ?? []) if (g.heading && !OWN.has(g.heading)) out.push(`## ${g.heading}`, "", g.body.trim(), "");
  const never = (r.guidance ?? []).filter((g) => g.heading === "never").map((g) => g.body.trim());
  out.push("## What you never do", "", ...never, ...ALWAYS.map((x) => `- ${x}`), "");
  return out.join("\n");
}
