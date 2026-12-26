// A stand-in for the `openshell` command line, held to NVIDIA's documentation for OpenShell 0.1.11. It proves what the
// bridge sends and what it does with an answer, and nothing about a real OpenShell. openshell-real.ts runs the bridge
// against a real one.
//
//   DOCUMENTED               every command and flag it knows, each with the page that documents it
//   undocumented(args)       why the documentation has no such command, or null
//   openshell(host, args)    one command against the sandboxes kept as files in the folder `host`
//   node openshell-for-tests.ts <host> <args...>   the same, for a test that puts a program on the PATH
//
// A command or flag that is not in DOCUMENTED is refused the way the real program refuses one, with exit code 2. To add
// a row, find it on the page first. Answers are worded as OpenShell 0.1.11 words them.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CommandResult } from "../../core/runtime.ts";

/** The documentation the pages below are under. The policy schema in runtime-policy.ts is from the same version. */
export const DOCS = "https://docs.nvidia.com/openshell/v0.1.11/how-it-works";

type Flag = { readonly page: string; readonly takes: "value" | "nothing" };
type Command = { readonly page: string; readonly names: readonly [least: number, most: number]; readonly flags: Readonly<Record<string, Flag>>; readonly needs?: readonly string[] };

const SANDBOXES = "sandboxes/overview", POLICIES = "policies/manage-policies", ADVISOR = "policies/advisor", PROFILES = "providers/profiles";
const value = (page: string): Flag => ({ page, takes: "value" });
const alone = (page: string): Flag => ({ page, takes: "nothing" });

export const DOCUMENTED: Readonly<Record<string, Command>> = {
  "sandbox create": { page: SANDBOXES, names: [0, 0], flags: {
    "--name": value(SANDBOXES), "--detach": alone(SANDBOXES), "--annotation": value(SANDBOXES), "--label": value(SANDBOXES), "--from": value(SANDBOXES), "--output": value(SANDBOXES),
    "--policy": value(POLICIES), "--provider": value(PROFILES), "--approval-mode": value(ADVISOR),
  } },
  "sandbox stop": { page: SANDBOXES, names: [0, 1], flags: {} },
  "sandbox delete": { page: SANDBOXES, names: [1, Infinity], flags: {} },
  "sandbox provider attach": { page: PROFILES, names: [2, 2], flags: { "--wait": alone(PROFILES), "--timeout": value(PROFILES) } },
  "sandbox provider detach": { page: PROFILES, names: [2, 2], flags: { "--wait": alone(PROFILES), "--timeout": value(PROFILES) } },
  "sandbox provider list": { page: PROFILES, names: [0, 1], flags: { "--output": value(PROFILES) } },
  "policy set": { page: POLICIES, names: [0, 1], flags: { "--policy": value(POLICIES), "--wait": alone(POLICIES) }, needs: ["--policy"] },
  "settings get": { page: ADVISOR, names: [0, 1], flags: {} },
  "rule get": { page: ADVISOR, names: [0, 1], flags: { "--status": value(ADVISOR) } },
  "rule approve": { page: ADVISOR, names: [0, 1], flags: { "--chunk-id": value(ADVISOR) }, needs: ["--chunk-id"] },
  "rule reject": { page: ADVISOR, names: [0, 1], flags: { "--chunk-id": value(ADVISOR), "--reason": value(ADVISOR) }, needs: ["--chunk-id"] },
};

type Parsed = { readonly command: string; readonly names: readonly string[]; readonly flags: ReadonlyMap<string, readonly string[]> };

function parse(args: readonly string[]): Parsed | string {
  const command = [3, 2].map((n) => args.slice(0, n).join(" ")).find((c) => Object.hasOwn(DOCUMENTED, c));
  if (!command) return `unrecognized subcommand '${args.find((_, i) => !Object.keys(DOCUMENTED).some((c) => c.startsWith(args.slice(0, i + 1).join(" ")))) ?? args.at(-1) ?? ""}'`;
  const known = DOCUMENTED[command]!, names: string[] = [], flags = new Map<string, string[]>();
  const rest = args.slice(command.split(" ").length);
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]!;
    if (!arg.startsWith("-")) { names.push(arg); continue; }
    const flag = known.flags[arg];
    if (!flag) return `unexpected argument '${arg}' found`;
    const given = flag.takes === "value" ? rest[++i] : "";
    if (given === undefined) return `a value is required for '${arg}' but none was supplied`;
    flags.set(arg, [...flags.get(arg) ?? [], given]);
  }
  const absent = known.needs?.find((flag) => !flags.has(flag));
  if (absent) return `the following required arguments were not provided: ${absent}`;
  if (names.length > known.names[1]) return `unexpected argument '${names[known.names[1]]}' found`;
  if (names.length < known.names[0]) return "the following required arguments were not provided: <NAME>";
  return { command, names, flags };
}

/** Why the documentation has no such command, in the words the real program refuses it with, or null. */
export function undocumented(args: readonly string[]): string | null {
  const parsed = parse(args);
  return typeof parsed === "string" ? parsed : null;
}

/** A network rule a sandbox asked for. `endpoints` and `binaries` are as `rule get` prints them. */
export type Chunk = { id: string; status: "pending" | "approved" | "rejected"; rule: string; endpoints: string; binaries: string; rationale?: string; reason?: string };
export type Box = { phase: "Ready" | "Stopped" | "Error"; policy: string; providers: string[]; annotations: string[]; chunks: Chunk[] };

const fileOf = (host: string, name: string): string => join(host, `${name}.sandbox.json`);
export const boxes = (host: string): Record<string, Box> => (existsSync(host)
  ? Object.fromEntries(readdirSync(host).filter((f) => f.endsWith(".sandbox.json")).toSorted().map((f) => [f.slice(0, -".sandbox.json".length), JSON.parse(readFileSync(join(host, f), "utf8")) as Box])) : {});
export const putBox = (host: string, name: string, box: Box): void => { mkdirSync(host, { recursive: true }); writeFileSync(fileOf(host, name), JSON.stringify(box)); };
/** Turns on, for every sandbox of the gateway, approval of network rules with no person. */
export const approvesByItself = (host: string, on: boolean): void => { mkdirSync(host, { recursive: true }); if (on) writeFileSync(join(host, "auto"), ""); else rmSync(join(host, "auto"), { force: true }); };

const said = (stdout: string): CommandResult => ({ status: 0, stdout: `${stdout}\n`, stderr: "" });
const refused = (stderr: string, status = 1): CommandResult => ({ status, stdout: "", stderr: `${stderr}\n` });
/** The providers a policy's credential bindings name. A gateway refuses a policy that names one the sandbox does not have. */
const bound = (policy: string): string[] => [...new Set([...policy.matchAll(/credential_binding:\n\s*provider: "([^"]+)"/g)].map((m) => m[1]!))];
const unbound = (policy: string, providers: readonly string[]): string | undefined => bound(policy).find((p) => !providers.includes(p));
const notAttached = (provider: string): CommandResult => refused(`Error:   × credential_binding references provider '${provider}', but that provider is not attached to the sandbox`);

/** One command against the sandboxes in `host`. */
export function openshell(host: string, args: readonly string[]): CommandResult {
  const parsed = parse(args);
  if (typeof parsed === "string") return refused(`error: ${parsed}`, 2);
  const { command, names, flags } = parsed, one = (flag: string): string => flags.get(flag)?.at(-1) ?? "";
  if (command === "sandbox create") {
    const name = one("--name") || `unnamed-${Object.keys(boxes(host)).length + 1}`;
    if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(name)) return refused("Error:   × name must contain only lowercase alphanumeric characters or hyphens");
    if (name.length > 19) return refused(`Error:   × name exceeds maximum length (${name.length} > 19)`);
    if (boxes(host)[name]) return refused(`Error:   × sandbox '${name}' already exists`);
    const policy = one("--policy") ? readFileSync(one("--policy"), "utf8") : "", providers = [...flags.get("--provider") ?? []], absent = unbound(policy, providers);
    if (absent) return notAttached(absent);
    putBox(host, name, { phase: "Ready", policy, providers, annotations: [...flags.get("--annotation") ?? []], chunks: [] });
    return said(`\nCreated sandbox: ${name}\n`);
  }
  if (command === "sandbox delete") {
    return said(names.map((name) => {
      if (!boxes(host)[name]) return `✓ Sandbox ${name} already deleted`;
      rmSync(fileOf(host, name));
      return `✓ Deleted sandbox ${name}`;
    }).join("\n"));
  }
  // The documentation has a command with no sandbox name act on the last one used, which no caller of ours may mean.
  const name = names[0] ?? "", box = boxes(host)[name];
  if (!box) return refused(`Error:   × code: 'Some requested entity was not found', message: "sandbox not found"`);
  const keep = (over: Partial<Box>): void => putBox(host, name, { ...box, ...over });
  if (command === "sandbox stop") { keep({ phase: "Stopped" }); return said(`✓ Stopped sandbox ${name}`); }
  if (command === "sandbox provider list") return said(JSON.stringify({ next_page_token: "", providers: box.providers.map((p) => ({ config_keys: [], credential_keys: [], name: p, type: p })) }, null, 2));
  if (command === "sandbox provider attach") {
    const provider = names[1]!;
    keep({ providers: [...new Set([...box.providers, provider])] });
    // The real one says a credential no policy uses yet is withheld, and a wait for it fails.
    if (flags.has("--wait") && !bound(box.policy).includes(provider)) return refused("Error:   × provider readiness wait did not complete for every selected sandbox;");
    return said(`${name} / ${provider}: persisted`);
  }
  if (command === "sandbox provider detach") {
    const provider = names[1]!;
    if (bound(box.policy).includes(provider)) return refused("Error:   × provider detachment failed (The system is not in a state required for the operation's execution)");
    keep({ providers: box.providers.filter((p) => p !== provider) });
    return said(`${name} / ${provider}: revoked (unspecified)`);
  }
  if (command === "policy set") {
    const policy = readFileSync(one("--policy"), "utf8"), absent = unbound(policy, box.providers);
    if (absent) return notAttached(absent);
    // The whole policy is replaced, and with it every rule that was approved. The rules keep the status they had.
    keep({ policy });
    return said("✓ Policy version 2 loaded (active version: 2)");
  }
  if (command === "settings get") {
    const mode = existsSync(join(host, "auto")) ? "auto (global)" : "<unset> (unset)";
    return said(`Sandbox:       ${name}\nPolicy Source: sandbox\nSettings:\n  agent_policy_proposals_enabled = <unset> (unset)\n  proposal_approval_mode = ${mode}`);
  }
  if (command === "rule get") {
    const rows = box.chunks.filter((c) => !one("--status") || c.status === one("--status"));
    if (!rows.length) return said(`No network rules for sandbox '${name}'`);
    return said(`Network Rules:  (version 1, ${rows.length} chunk${rows.length === 1 ? "" : "s"})\n\n${rows.map((c) => [
      `  Chunk: ${c.id}`, `  Status: ${c.status}`, `  Rule: ${c.rule}`, `  Binary: ${c.binaries.split(", ")[0]}`, "  Confidence: 65%", `  Rationale: ${c.rationale ?? "Asked for by the agent."}`,
      "  Prover: prover: no new findings", "  Candidate: 5d6f1587cca4", `  Endpoints: ${c.endpoints}`, `  Binaries: ${c.binaries}`, ""].join("\n")).join("\n")}`);
  }
  const chunk = box.chunks.find((c) => c.id === one("--chunk-id"));
  if (!chunk) return refused(`Error:   × draft chunk '${one("--chunk-id")}' not found`);
  if (command === "rule approve") {
    if (chunk.status === "approved") return refused(`Error:   × chunk status is 'approved', expected 'pending' or 'rejected'`);
    keep({ policy: `${box.policy}  ${chunk.rule}: # ${chunk.endpoints}\n`, chunks: box.chunks.map((c) => (c === chunk ? { ...c, status: "approved" } : c)) });
    return said("OK Chunk approved. Policy version: 2, hash: 5d6f1587cca4");
  }
  keep({ policy: box.policy.replace(`  ${chunk.rule}: # ${chunk.endpoints}\n`, ""), chunks: box.chunks.map((c) => (c === chunk ? { ...c, status: "rejected", reason: one("--reason") } : c)) });
  return said("OK Chunk rejected.");
}

if (import.meta.main) {
  const [host = "", ...args] = process.argv.slice(2), result = openshell(host, args);
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exitCode = result.status ?? 1;
}
