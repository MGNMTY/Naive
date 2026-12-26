// OpenShell policy proposals as Naive decisions. Pure: no files, no clock, no network. The bridge in
// openshell-bridge.ts reads the pending rules, files the decisions and applies a person's answer.
//
//   proposalClass(target, connections)   the decision class for one blocked request
//   parsePending(stdout)                  the rules `openshell rule get <sandbox>` printed
//   decisionIdFor(worker, hash)           sandbox-<worker>-<hash>
//   proposalNote(evidence, rule)          the decision note: the prover verdict, then the rule
//   applyChoice(decision)                 approve, reject, wait or skip
//   approvalIsManual(stdout)              whether `openshell settings get <sandbox>` says a person approves each rule
//
// The class is spend-money for a payment host or a payment action, public-commitment for a send,
// post or publish, and legal-or-terms for a signature or a terms acceptance. Anything else is
// security-loosening, the class governance/decision-rights.json uses for widening permissions.
// Where a connection's endpoints name the host, the class is that connection's action instead.
// The connection record stores endpoints (EE-304). This function reads them.
//
// `rule get` prints text and has no JSON form. The agent writes the rationale in it, line breaks included, so a rule is
// read only when the count in the first line and one of each field hold, and a listing an agent has written fields into
// is refused whole. A rule names one host here: one that names more is left for a person to answer in OpenShell.
//
// A pending rule is a REST rule (an action and a path) or an MCP rule (protocol mcp, an MCP method and, for
// tools/call, a tool name when OpenShell prints one). An MCP rule's tool is read as words too, so a tool named send_email is a
// public-commitment, and its candidate policy for the prover is an mcp endpoint allowing that method and tool.
//
// An approved rule widens network reach only. Nothing here changes worker.writes.

/** Widening permissions. governance/decision-rights.json, class security-loosening. */
export const REACH_CLASS = "security-loosening";

export type ProposalDecisionClass = "spend-money" | "public-commitment" | "legal-or-terms" | typeof REACH_CLASS;

export type ProposalTarget = {
  readonly host: string;
  readonly action: string;
  readonly path?: string;
  /** The MCP tool a tools/call rule names. */
  readonly tool?: string;
};

export type ConnectionAction = {
  readonly kind: string;
  readonly approval?: string | null;
};

/** A connection as this function reads it. endpoints come from the connection record. */
export type ConnectionForClass = {
  readonly endpoints?: readonly { readonly host: string }[];
  readonly actions: readonly ConnectionAction[];
};

export type PendingRule = {
  /** OpenShell's id of the rule, its `Chunk`, which approve and reject take. */
  readonly hash: string;
  readonly status: string;
  readonly host: string;
  readonly port: number;
  /** rest for an HTTP rule or a plain connection, mcp for an MCP rule (OpenShell's `protocol: mcp`). */
  readonly protocol: "rest" | "mcp";
  /** The HTTP method of a rule that allows one, the MCP method of an mcp rule, or what OpenShell printed of the rest. */
  readonly action: string;
  readonly path: string;
  /** The tool an mcp tools/call rule names, else empty. OpenShell drops a tool an agent names and lists the rule for any tool. */
  readonly tool: string;
  /** Everything the rule allows, as OpenShell printed it: the host, the requests and the programs. */
  readonly rule: string;
  readonly binaries: readonly string[];
};

export type ApplyChoice =
  | { readonly act: "wait" }
  | { readonly act: "skip" }
  | { readonly act: "approve" }
  | { readonly act: "reject"; readonly reason: string };

const CLASSES: readonly { readonly decision: ProposalDecisionClass; readonly words: readonly string[] }[] = [
  { decision: "spend-money", words: ["payment", "pay", "charge", "checkout", "billing"] },
  { decision: "public-commitment", words: ["send", "post", "publish"] },
  { decision: "legal-or-terms", words: ["signature", "sign", "terms"] },
];

function tokens(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((token) => token.length > 0);
}

function wordMatches(token: string, word: string): boolean {
  if (token === word) return true;
  return word.length >= 7 && token.startsWith(word);
}

/** The class the words name, or null when they name none. */
export function classFromText(text: string): ProposalDecisionClass | null {
  const parts = tokens(text);
  for (const row of CLASSES) {
    if (row.words.some((word) => parts.some((token) => wordMatches(token, word)))) return row.decision;
  }
  return null;
}

function hostKey(host: string): string {
  return host.toLowerCase().replace(/\.$/, "").split(":")[0] ?? "";
}

function classFromConnection(target: ProposalTarget, connections: readonly ConnectionForClass[]): string | null {
  const host = hostKey(target.host);
  if (!host) return null;
  const wanted = new Set(tokens(`${target.action} ${target.tool ?? ""}`));
  for (const connection of connections) {
    const named = (connection.endpoints ?? []).some((endpoint) => hostKey(endpoint.host) === host);
    if (!named) continue;
    const actions = connection.actions;
    if (actions.length === 0) return REACH_CLASS;
    const matched = actions.find((action) => tokens(action.kind).some((token) => wanted.has(token)));
    const chosen = matched ?? actions.find((action) => typeof action.approval === "string" && action.approval.trim() !== "") ?? actions[0];
    if (!chosen) return REACH_CLASS;
    const approval = typeof chosen.approval === "string" ? chosen.approval.trim() : "";
    if (approval) return approval;
    return classFromText(chosen.kind) ?? REACH_CLASS;
  }
  return null;
}

/**
 * The decision class for one blocked request. A connection whose endpoints name the host wins,
 * and its action's approval is the class. Otherwise the host, the action and the path are read
 * as words. A request those words do not name is reach.
 */
export function proposalClass(target: ProposalTarget, connections: readonly ConnectionForClass[] = []): string {
  return classFromConnection(target, connections) ?? classFromText(`${target.host} ${target.action} ${target.path ?? ""} ${target.tool ?? ""}`) ?? REACH_CLASS;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/** sandbox-<worker>-<hash>. The hash is lower-case hex, so the id matches a decision id. */
export function decisionIdFor(worker: string, hash: string): string {
  return `sandbox-${worker}-${slug(hash)}`;
}

const FIELD = /^ {2}(Chunk|Status|Rule|Endpoints|Binaries): (.*)$/;
/** An action that is a plain connection, whose requests OpenShell does not read. */
const ANY_REQUEST = "any request";

/** One rule of a listing, or why it cannot be read. `id` is its chunk and `fields` its other lines. */
function ruleOf(id: string, fields: ReadonlyMap<string, readonly string[]>): PendingRule | string {
  const one = (name: string): string | null => (fields.get(name)?.length === 1 ? fields.get(name)?.[0] ?? null : null);
  const status = one("Status"), endpoints = one("Endpoints"), binaries = one("Binaries");
  if (!/^[0-9a-f-]{1,64}$/.test(id) || status === null || one("Rule") === null || endpoints === null || binaries === null) return `network rule ${id} does not read as one rule: an agent may have written into it. Read it with openshell rule get`;
  const only = /\], \S+:\d+ \[/.test(endpoints) ? null : /^(\S+):(\d+) \[(.*)\]$/.exec(endpoints);
  if (!only) return `network rule ${id} does not name one host: ${endpoints}. Answer it with openshell rule approve or reject`;
  const [, host = "", port = "", allows = ""] = only;
  const [, kind = "", said = ""] = /^(L4|L7 [a-z-]+|mcp)(?:, (.*))?$/.exec(allows) ?? [], mcp = kind === "mcp";
  const request = (mcp ? /^allow (\S+) ([^\s,]+)$/ : /^allow ([A-Z]+) (\/[^\s,]*)$/).exec(said);
  return {
    hash: id, status, host, port: Number(port), protocol: mcp ? "mcp" : "rest",
    action: request?.[1] ?? (kind === "L4" ? ANY_REQUEST : said || allows), path: mcp ? "" : request?.[2] ?? "", tool: mcp && request?.[2] !== "*" ? request?.[2] ?? "" : "",
    rule: `${endpoints} for ${binaries}`, binaries: binaries.split(", "),
  };
}

/**
 * The rules `openshell rule get <sandbox>` printed, with or without --status, and a line for each it holds that cannot be
 * read as one rule. A listing whose own count does not match its rules is refused whole.
 */
export function parsePending(stdout: string): { ok: true; rules: PendingRule[]; unread: string[] } | { ok: false; error: string } {
  const [first = "", ...lines] = stdout.trimEnd().split("\n");
  if (first.startsWith("No network rules for sandbox ")) return { ok: true, rules: [], unread: [] };
  const count = /^Network Rules:\s+\(version \d+, (\d+) chunks?\)$/.exec(first)?.[1];
  if (count === undefined) return { ok: false, error: `openshell rule get printed no list of rules: ${JSON.stringify(first.slice(0, 80))}` };
  const blocks: { id: string; fields: Map<string, string[]> }[] = [];
  for (const line of lines) {
    const [, name = "", value = ""] = FIELD.exec(line) ?? [];
    if (name === "Chunk") blocks.push({ id: value, fields: new Map() });
    else if (name) blocks.at(-1)?.fields.set(name, [...blocks.at(-1)?.fields.get(name) ?? [], value]);
  }
  if (blocks.length !== Number(count)) return { ok: false, error: `openshell rule get says it lists ${count} network rules and ${blocks.length} read as one: an agent may have written into the list, so none is taken from it` };
  const read = blocks.map((b) => ruleOf(b.id, b.fields));
  return { ok: true, rules: read.filter((r) => typeof r !== "string"), unread: read.filter((r) => typeof r === "string") };
}

const RULE_MARK = "Rule: ";

/** The note a filed decision carries: the prover verdict on the first line, then the rule. */
export function proposalNote(evidence: string, rule: PendingRule): string {
  const body = { hash: rule.hash, host: rule.host, port: rule.port, ...(rule.protocol === "mcp" ? { protocol: rule.protocol, tool: rule.tool } : {}), action: rule.action, path: rule.path, rule: rule.rule, binaries: rule.binaries };
  return `Evidence: ${evidence}\n${RULE_MARK}${JSON.stringify(body)}`;
}

/** The prover verdict a decision note carries, or empty when the note has none. */
export function evidenceOfNote(note: string): string {
  const line = note.split("\n").find((row) => row.startsWith("Evidence: "));
  return line ? line.slice("Evidence: ".length) : "";
}

/** The rule a decision note carries, or null when the note has none. */
export function ruleFromNote(note: string): PendingRule | null {
  const line = note.split("\n").find((row) => row.startsWith(RULE_MARK));
  if (!line) return null;
  let parsed: unknown;
  try { parsed = JSON.parse(line.slice(RULE_MARK.length)); } catch { return null; }
  if (!isRecord(parsed) || !text(parsed.hash) || !text(parsed.host)) return null;
  return {
    hash: text(parsed.hash), status: "pending", host: text(parsed.host), port: typeof parsed.port === "number" ? parsed.port : 443,
    protocol: parsed.protocol === "mcp" ? "mcp" : "rest", action: text(parsed.action), path: text(parsed.path), tool: text(parsed.tool), rule: text(parsed.rule),
    binaries: Array.isArray(parsed.binaries) ? parsed.binaries.filter((b) => typeof b === "string") : [],
  };
}

/** What the bridge does with a decision. A recorded one is skipped. An open one waits. */
export function applyChoice(input: {
  readonly status: string;
  readonly answer?: string | null;
  readonly approvedBy?: string | null;
  readonly recorded: boolean;
  readonly reasons?: readonly { readonly claim: string; readonly kind: string }[];
}): ApplyChoice {
  if (input.recorded) return { act: "skip" };
  if (input.status !== "decided" || !input.approvedBy) return { act: "wait" };
  if (input.answer === "allow") return { act: "approve" };
  if (input.answer === "deny") {
    const reason = input.reasons?.find((row) => row.kind === "against")?.claim.trim() || "denied";
    return { act: "reject", reason };
  }
  return { act: "skip" };
}

/** The verdict the decision's evidence carries. No verdict is "not checked". */
export function proverEvidence(verdict: string | null | undefined): string {
  const text = verdict?.replace(/\s+/g, " ").trim();
  return text ? text : "not checked";
}

/** Whether `openshell settings get <sandbox>` says that a person approves each network rule. Anything it does not say is no. */
export function approvalIsManual(stdout: string): boolean {
  const modes = [...stdout.matchAll(/^\s*proposal_approval_mode = (\S+) \(/gm)].map((m) => m[1]);
  return modes.length === 1 && (modes[0] === "manual" || modes[0] === "<unset>");
}

/** A policy with this rule alone, for the prover, or null for a rule whose requests are not one method and path. */
export function candidateYaml(rule: PendingRule): string | null {
  const allow = rule.protocol === "mcp"
    ? ["        rules:", "          - allow:", `              method: ${JSON.stringify(rule.action)}`, ...(rule.tool ? [`              tool: ${JSON.stringify(rule.tool)}`] : [])]
    : ["        rules:", "          - allow:", `              method: ${JSON.stringify(rule.action)}`, `              path: ${JSON.stringify(rule.path)}`];
  const access = /^access=([a-z-]+)$/.exec(rule.action)?.[1];
  const read = [`        protocol: ${rule.protocol}`, "        enforcement: enforce"];
  const requests = rule.action === ANY_REQUEST ? [] : access ? [...read, `        access: ${access}`] : rule.path || (rule.protocol === "mcp" && !/\s/.test(rule.action)) ? [...read, ...allow] : null;
  if (!requests) return null;
  return [
    "version: 1", "network_policies:", "  proposed:", "    endpoints:", `      - host: ${JSON.stringify(rule.host)}`, `        port: ${rule.port}`,
    ...requests,
    ...(rule.binaries.length ? ["    binaries:", ...rule.binaries.map((b) => `      - path: ${JSON.stringify(b)}`)] : []), "",
  ].join("\n");
}

/** A connection record, read loosely so a file from before endpoints still parses. */
export function connectionFrom(value: unknown): ConnectionForClass | null {
  if (!isRecord(value) || !Array.isArray(value.actions)) return null;
  const endpoints: { host: string }[] = [];
  if (Array.isArray(value.endpoints)) {
    for (const endpoint of value.endpoints) {
      const host = isRecord(endpoint) ? text(endpoint.host) : text(endpoint);
      if (host) endpoints.push({ host });
    }
  }
  const actions: ConnectionAction[] = [];
  for (const action of value.actions) {
    if (!isRecord(action) || !text(action.kind)) continue;
    const approval = text(action.approval);
    actions.push({ kind: text(action.kind), ...(approval ? { approval } : { approval: null }) });
  }
  return { ...(endpoints.length ? { endpoints } : {}), actions };
}
