// The real record schema catalog check (B1 R5, open build b1-wire-schema-check).
//
// - readRecordSchemaCatalog reads every real record schema, the *.schema.json files directly in
//   packages/naive/src/records, at the working tree or at a git ref (origin/main for main's copies). A schema's
//   record type is its file name without .schema.json, and its version is its top-level "x-schema-version" when it
//   has one, else 1.
// - registeredMigrations reads the pure v -> v + 1 record migrations the repository registers. None is registered
//   today, so it returns an empty list.
// - runSchemaCatalogCheck runs checkSchemaCatalog (schema-migrations.ts) with main's copies as "before" and the
//   working tree as "after", turns each finding into the line "<type>: v<from> to v<to>: <reasons joined by '; '>",
//   and compares those lines with the shrink-only baseline schema-catalog-baseline.json the way
//   check-contact-details.ts does: a finding the baseline lacks fails, and a baseline line no longer found fails
//   until the baseline is lowered.
// - The command line reads --base <ref> (default origin/main), prints the verdict and exits 1 when the result is not
//   ok. It is a step of node test.ts, whose arguments also name "packages/naive/src/records", so quick-check runs it
//   when any record schema changes.
//
// The frozen acceptance tests call these functions synchronously, so the reads stay synchronous. To keep this new
// file an Effect-clean module under EE-125 (effect-foundation.json may only shrink, so a new file cannot be listed),
// files are read through openSync, readSync and opendirSync, and main's copies are read from git's own object store
// (loose objects and pack files, deltas included) instead of starting a git process.

import { closeSync, fstatSync, openSync, opendirSync, readSync, statSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { checkSchemaCatalog } from "./schema-migrations.ts";
import type { JsonSchemaObject, RecordMigration, RecordSchemaVersion } from "./schema-version.ts";

export const SCHEMA_DIR = "packages/naive/src/records";
export const BASELINE = "packages/naive/src/records/schema-catalog-baseline.json";
export const BASE_REF = "origin/main";

export interface SchemaCatalogRun {
  readonly ok: boolean;
  /** How many record schemas of the base the check compared. */
  readonly checked: number;
  /** Every finding of checkSchemaCatalog, one line each. */
  readonly findings: readonly string[];
  /** Findings the baseline does not list, and baseline lines no longer found. */
  readonly errors: readonly string[];
}

const SUFFIX = ".schema.json";

// File reads ---------------------------------------------------------------------------------------------------------

const exists = (path: string): boolean => {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
};

function readBytes(path: string): Buffer {
  const fd = openSync(path, "r");
  try {
    const size = fstatSync(fd).size;
    const buf = Buffer.alloc(size);
    let offset = 0;
    while (offset < size) {
      const n = readSync(fd, buf, offset, size - offset, offset);
      if (n === 0) break;
      offset += n;
    }
    return buf.subarray(0, offset);
  } finally {
    closeSync(fd);
  }
}

const readText = (path: string): string => readBytes(path).toString("utf8");

function listDir(path: string): string[] {
  const dir = opendirSync(path);
  const names: string[] = [];
  try {
    for (let e = dir.readSync(); e !== null; e = dir.readSync()) names.push(e.name);
  } finally {
    dir.closeSync();
  }
  return names;
}

// Git's object store -------------------------------------------------------------------------------------------------

interface GitDirs {
  readonly gitDir: string;
  readonly commonDir: string;
}

function gitDirs(root: string): GitDirs {
  const dot = join(root, ".git");
  let gitDir = dot;
  if (!statSync(dot).isDirectory()) {
    const m = /^gitdir:\s*(.+)$/m.exec(readText(dot));
    if (m === null) throw new TypeError(`${dot} is not a git directory pointer`);
    gitDir = isAbsolute(m[1].trim()) ? m[1].trim() : resolve(root, m[1].trim());
  }
  const commonFile = join(gitDir, "commondir");
  const commonDir = exists(commonFile) ? resolve(gitDir, readText(commonFile).trim()) : gitDir;
  return { gitDir, commonDir };
}

const SHA = /^[0-9a-f]{40}$/;

function lookupRef(dirs: GitDirs, name: string): string | null {
  for (const base of [dirs.gitDir, dirs.commonDir]) {
    const p = join(base, name);
    if (exists(p) && statSync(p).isFile()) return readText(p).trim();
  }
  for (const base of [dirs.gitDir, dirs.commonDir]) {
    const packed = join(base, "packed-refs");
    if (!exists(packed)) continue;
    for (const line of readText(packed).split("\n")) {
      const [sha, ref] = line.trim().split(" ");
      if (ref === name && SHA.test(sha)) return sha;
    }
  }
  return null;
}

/** The commit id a ref names: a full id, HEAD, a branch, a remote-tracking branch, or a full ref name. */
function resolveRef(dirs: GitDirs, ref: string): string {
  let current = ref;
  for (let depth = 0; depth < 10; depth++) {
    if (SHA.test(current)) return current;
    const candidates = current.startsWith("refs/")
      ? [current]
      : current === "HEAD"
        ? ["HEAD"]
        : [`refs/${current}`, `refs/tags/${current}`, `refs/heads/${current}`, `refs/remotes/${current}`];
    let found: string | null = null;
    for (const c of candidates) {
      found = lookupRef(dirs, c);
      if (found !== null) break;
    }
    if (found === null) throw new TypeError(`git ref ${ref} is not found`);
    if (found.startsWith("ref:")) {
      current = found.slice(4).trim();
      continue;
    }
    return found;
  }
  throw new TypeError(`git ref ${ref} is a symbolic ref loop`);
}

interface GitObject {
  readonly type: "commit" | "tree" | "blob" | "tag";
  readonly data: Buffer;
}

const TYPE_NAMES = { 1: "commit", 2: "tree", 3: "blob", 4: "tag" } as const;

/** Reads a pack entry header: the type, the size and where the zlib data starts. */
function packHeader(pack: Buffer, start: number): { type: number; size: number; next: number } {
  let p = start;
  let b = pack[p++];
  const type = (b >> 4) & 7;
  let size = b & 15;
  let shift = 4;
  while ((b & 0x80) !== 0) {
    b = pack[p++];
    size += (b & 0x7f) * 2 ** shift;
    shift += 7;
  }
  return { type, size, next: p };
}

function applyDelta(base: Buffer, delta: Buffer): Buffer {
  let p = 0;
  const size = (): number => {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      b = delta[p++];
      result += (b & 0x7f) * 2 ** shift;
      shift += 7;
    } while ((b & 0x80) !== 0);
    return result;
  };
  size(); // base size
  const outSize = size();
  const out = Buffer.alloc(outSize);
  let o = 0;
  while (p < delta.length) {
    const op = delta[p++];
    if ((op & 0x80) !== 0) {
      let offset = 0;
      let count = 0;
      if (op & 0x01) offset |= delta[p++];
      if (op & 0x02) offset |= delta[p++] << 8;
      if (op & 0x04) offset |= delta[p++] << 16;
      if (op & 0x08) offset |= delta[p++] << 24;
      if (op & 0x10) count |= delta[p++];
      if (op & 0x20) count |= delta[p++] << 8;
      if (op & 0x40) count |= delta[p++] << 16;
      if (count === 0) count = 0x10000;
      base.copy(out, o, offset, offset + count);
      o += count;
    } else if (op !== 0) {
      delta.copy(out, o, p, p + op);
      o += op;
      p += op;
    } else {
      throw new TypeError("invalid delta opcode 0");
    }
  }
  return out;
}

class ObjectStore {
  private readonly dirs: GitDirs;
  private readonly cache = new Map<string, GitObject>();
  private packs: { pack: Buffer; index: Map<string, number> }[] | null = null;

  constructor(dirs: GitDirs) {
    this.dirs = dirs;
  }

  private loadPacks(): { pack: Buffer; index: Map<string, number> }[] {
    if (this.packs !== null) return this.packs;
    const loaded: { pack: Buffer; index: Map<string, number> }[] = [];
    const dir = join(this.dirs.commonDir, "objects", "pack");
    if (exists(dir)) {
      for (const name of listDir(dir).filter((n) => n.endsWith(".idx")).sort()) {
        const idx = readBytes(join(dir, name));
        const index = new Map<string, number>();
        if (idx.readUInt32BE(0) === 0xff744f63 && idx.readUInt32BE(4) === 2) {
          const count = idx.readUInt32BE(8 + 255 * 4);
          const shaStart = 8 + 256 * 4;
          const offStart = shaStart + count * 24;
          const largeStart = offStart + count * 4;
          for (let i = 0; i < count; i++) {
            const sha = idx.subarray(shaStart + i * 20, shaStart + i * 20 + 20).toString("hex");
            const raw = idx.readUInt32BE(offStart + i * 4);
            const offset = (raw & 0x80000000) === 0 ? raw : Number(idx.readBigUInt64BE(largeStart + (raw & 0x7fffffff) * 8));
            index.set(sha, offset);
          }
        } else {
          const count = idx.readUInt32BE(255 * 4);
          for (let i = 0; i < count; i++) {
            const at = 256 * 4 + i * 24;
            index.set(idx.subarray(at + 4, at + 24).toString("hex"), idx.readUInt32BE(at));
          }
        }
        loaded.push({ pack: readBytes(join(dir, name.replace(/\.idx$/, ".pack"))), index });
      }
    }
    this.packs = loaded;
    return loaded;
  }

  private packedAt(pack: Buffer, start: number): GitObject {
    const header = packHeader(pack, start);
    if (header.type >= 1 && header.type <= 4) {
      return { type: TYPE_NAMES[header.type as 1 | 2 | 3 | 4], data: inflateSync(pack.subarray(header.next)) };
    }
    if (header.type === 6) {
      let p = header.next;
      let b = pack[p++];
      let distance = b & 0x7f;
      while ((b & 0x80) !== 0) {
        b = pack[p++];
        distance = (distance + 1) * 128 + (b & 0x7f);
      }
      const base = this.packedAt(pack, start - distance);
      return { type: base.type, data: applyDelta(base.data, inflateSync(pack.subarray(p))) };
    }
    if (header.type === 7) {
      const baseSha = pack.subarray(header.next, header.next + 20).toString("hex");
      const base = this.read(baseSha);
      return { type: base.type, data: applyDelta(base.data, inflateSync(pack.subarray(header.next + 20))) };
    }
    throw new TypeError(`unknown pack object type ${header.type}`);
  }

  read(sha: string): GitObject {
    const hit = this.cache.get(sha);
    if (hit !== undefined) return hit;
    let object: GitObject | null = null;
    const loose = join(this.dirs.commonDir, "objects", sha.slice(0, 2), sha.slice(2));
    if (exists(loose)) {
      const raw = inflateSync(readBytes(loose));
      const nul = raw.indexOf(0);
      const type = raw.subarray(0, nul).toString("ascii").split(" ")[0] as GitObject["type"];
      object = { type, data: raw.subarray(nul + 1) };
    } else {
      for (const { pack, index } of this.loadPacks()) {
        const offset = index.get(sha);
        if (offset !== undefined) {
          object = this.packedAt(pack, offset);
          break;
        }
      }
    }
    if (object === null) throw new TypeError(`git object ${sha} is not found`);
    if (object.type === "tag") {
      const m = /^object ([0-9a-f]{40})/.exec(object.data.toString("utf8"));
      if (m !== null) object = this.read(m[1]);
    }
    this.cache.set(sha, object);
    return object;
  }
}

interface TreeEntry {
  readonly name: string;
  readonly sha: string;
  readonly isTree: boolean;
}

function treeEntries(tree: Buffer): TreeEntry[] {
  const out: TreeEntry[] = [];
  let p = 0;
  while (p < tree.length) {
    const space = tree.indexOf(0x20, p);
    const nul = tree.indexOf(0, space);
    const mode = tree.subarray(p, space).toString("ascii");
    out.push({ name: tree.subarray(space + 1, nul).toString("utf8"), sha: tree.subarray(nul + 1, nul + 21).toString("hex"), isTree: mode === "40000" || mode === "040000" });
    p = nul + 21;
  }
  return out;
}

/** The files directly in SCHEMA_DIR at a git ref, as name and content. */
function schemasAtRef(root: string, ref: string): Map<string, string> {
  const store = new ObjectStore(gitDirs(root));
  const commit = store.read(resolveRef(gitDirs(root), ref));
  const treeLine = /^tree ([0-9a-f]{40})/m.exec(commit.data.toString("utf8"));
  if (commit.type !== "commit" || treeLine === null) throw new TypeError(`git ref ${ref} does not name a commit`);
  let tree = treeLine[1];
  for (const part of SCHEMA_DIR.split("/")) {
    const entry = treeEntries(store.read(tree).data).find((e) => e.name === part && e.isTree);
    if (entry === undefined) throw new TypeError(`${SCHEMA_DIR} is not in git ref ${ref}`);
    tree = entry.sha;
  }
  const out = new Map<string, string>();
  for (const e of treeEntries(store.read(tree).data)) {
    if (!e.isTree && e.name.endsWith(SUFFIX)) out.set(e.name, store.read(e.sha).data.toString("utf8"));
  }
  return out;
}

// The catalog ----------------------------------------------------------------------------------------------------------

/** The real record schemas at the working tree (ref undefined) or at a git ref such as origin/main. */
export function readRecordSchemaCatalog(root: string, ref?: string): readonly RecordSchemaVersion[] {
  const contents = ref === undefined
    ? new Map(listDir(join(root, SCHEMA_DIR)).filter((f) => f.endsWith(SUFFIX)).map((f) => [f, readText(join(root, SCHEMA_DIR, f))] as const))
    : schemasAtRef(root, ref);
  return [...contents.keys()].sort().map((file) => {
    const schema = JSON.parse(contents.get(file) ?? "") as JsonSchemaObject & { "x-schema-version"?: unknown };
    const v = schema["x-schema-version"];
    return {
      type: file.slice(0, -SUFFIX.length),
      version: typeof v === "number" && Number.isInteger(v) && v >= 1 ? v : 1,
      schema,
    };
  });
}

/** The pure v -> v + 1 record migrations the repository registers. */
export function registeredMigrations(_root: string): readonly RecordMigration[] {
  return [];
}

/** The baseline's listed findings; an absent baseline lists nothing. */
function listedFindings(root: string): readonly string[] {
  const path = join(root, BASELINE);
  if (!exists(path)) return [];
  const parsed = JSON.parse(readText(path)) as { findings?: unknown };
  return Array.isArray(parsed.findings) ? parsed.findings.filter((l): l is string => typeof l === "string") : [];
}

/** checkSchemaCatalog over the real record schemas against the base ref's copies, judged against the baseline. */
export function runSchemaCatalogCheck(root: string, base: string = BASE_REF): SchemaCatalogRun {
  try {
    const before = readRecordSchemaCatalog(root, base);
    const after = readRecordSchemaCatalog(root);
    const result = checkSchemaCatalog(before, after, registeredMigrations(root));
    const findings = result.findings.map((f) => `${f.type}: v${f.fromVersion} to v${f.toVersion}: ${f.reasons.join("; ")}`);
    const listed = listedFindings(root);
    const present = new Set(findings);
    const allowed = new Set(listed);
    const errors = [
      ...findings.filter((f) => !allowed.has(f)).map((f) => `${f}: new, not listed in ${BASELINE}`),
      ...listed.filter((l) => !present.has(l)).map((l) => `${l}: listed in ${BASELINE} but no longer found; lower the list (it only shrinks)`),
    ];
    return { ok: errors.length === 0, checked: result.checked, findings, errors };
  } catch (e) {
    return { ok: false, checked: 0, findings: [], errors: [`schema catalog check could not run: ${e instanceof Error ? e.message : String(e)}`] };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--base");
  const base = i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1]! : BASE_REF;
  const result = runSchemaCatalogCheck(process.cwd(), base);
  console.log(
    result.ok
      ? `schema catalog: ${result.checked} record schemas checked against ${base}, no finding outside the baseline`
      : `schema catalog: ${result.errors.join("; ")}`,
  );
  if (!result.ok) process.exitCode = 1;
}
