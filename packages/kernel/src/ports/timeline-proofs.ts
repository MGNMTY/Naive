// Proof that a timeline was never rewritten (EE-384): the Merkle tree of RFC 9162 section 2.1 over the lines' hashes,
// checkpoints of it signed with Ed25519, and the receipt an actor gets back. All pure over lines already read. An auditor
// needs only a public key, a checkpoint kept outside the host and a proof, never the lines. Model: box-history/Checkpoints.

import { createHash, createPublicKey, type KeyObject, sign, verify } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { hashOf, type Envelope, type Line } from "./timeline.ts";

const sha = (...parts: readonly Uint8Array[]): Buffer => { const h = createHash("sha256"); for (const p of parts) h.update(p); return h.digest(); };
/** Leaves and nodes are hashed under different first bytes, so neither can pass for the other. */
export const leafOf = (data: Uint8Array): Buffer => sha(Buffer.of(0), data);
const nodeOf = (left: Uint8Array, right: Uint8Array): Buffer => sha(Buffer.of(1), left, right);
const same = (a: Uint8Array, b: Uint8Array): boolean => Buffer.compare(a, b) === 0;
/** The largest power of two smaller than n. */
const splitOf = (n: number): number => { let k = 1; while (k * 2 < n) k *= 2; return k; };

export const rootOf = (leaves: readonly Buffer[]): Buffer => {
  const [first] = leaves;
  if (first === undefined) return sha();
  if (leaves.length === 1) return first;
  const k = splitOf(leaves.length);
  return nodeOf(rootOf(leaves.slice(0, k)), rootOf(leaves.slice(k)));
};

/** The hashes that lead from the leaf at `index`, from 0, to the root. RFC 9162 2.1.3.1. */
export const inclusionOf = (index: number, leaves: readonly Buffer[]): Buffer[] => {
  if (leaves.length <= 1) return [];
  const k = splitOf(leaves.length), left = leaves.slice(0, k), right = leaves.slice(k);
  return index < k ? [...inclusionOf(index, left), rootOf(right)] : [...inclusionOf(index - k, right), rootOf(left)];
};

/** The hashes that show the first `size` leaves are the start of these. RFC 9162 2.1.4.1. */
export const consistencyOf = (size: number, leaves: readonly Buffer[]): Buffer[] => {
  const walk = (m: number, d: readonly Buffer[], whole: boolean): Buffer[] => {
    if (m === d.length) return whole ? [] : [rootOf(d)];
    const k = splitOf(d.length), left = d.slice(0, k), right = d.slice(k);
    return m <= k ? [...walk(m, left, whole), rootOf(right)] : [...walk(m - k, right, false), rootOf(left)];
  };
  return walk(size, leaves, true);
};

/** Whether `proof` leads from this leaf to this root. RFC 9162 2.1.3.2. */
export const includes = (leaf: Buffer, index: number, size: number, proof: readonly Buffer[], root: Buffer): boolean => {
  if (!Number.isSafeInteger(index) || !Number.isSafeInteger(size) || index < 0 || index >= size) return false;
  let fn = index, sn = size - 1, r = leaf;
  for (const p of proof) {
    if (sn === 0) return false;
    if (fn % 2 === 1 || fn === sn) {
      r = nodeOf(p, r);
      while (fn % 2 === 0 && fn !== 0) { fn /= 2; sn = Math.floor(sn / 2); }
    } else r = nodeOf(r, p);
    fn = Math.floor(fn / 2); sn = Math.floor(sn / 2);
  }
  return sn === 0 && same(r, root);
};

/** Whether the tree of `size` leaves only added to the tree of `before` leaves. RFC 9162 2.1.4.2. */
export const extendsTree = (before: { readonly size: number; readonly root: Buffer }, after: { readonly size: number; readonly root: Buffer }, proof: readonly Buffer[]): boolean => {
  if (!Number.isSafeInteger(before.size) || !Number.isSafeInteger(after.size) || before.size < 1 || before.size > after.size) return false;
  if (before.size === after.size) return proof.length === 0 && same(before.root, after.root);
  const path = Number.isInteger(Math.log2(before.size)) ? [before.root, ...proof] : [...proof];
  const [first, ...rest] = path;
  if (first === undefined) return false;
  let fn = before.size - 1, sn = after.size - 1;
  while (fn % 2 === 1) { fn = Math.floor(fn / 2); sn = Math.floor(sn / 2); }
  let fr = first, sr = first;
  for (const c of rest) {
    if (sn === 0) return false;
    if (fn % 2 === 1 || fn === sn) {
      fr = nodeOf(c, fr); sr = nodeOf(c, sr);
      while (fn % 2 === 0 && fn !== 0) { fn /= 2; sn = Math.floor(sn / 2); }
    } else sr = nodeOf(sr, c);
    fn = Math.floor(fn / 2); sn = Math.floor(sn / 2);
  }
  return sn === 0 && same(fr, before.root) && same(sr, after.root);
};

/** How long the timeline of `source` was, and its root then. */
export interface Checkpoint { readonly source: string; readonly size: number; readonly root: string }
export interface SignedCheckpoint { readonly checkpoint: Checkpoint; readonly key: string; readonly signature: string }
/**
 * What an actor keeps: a signed checkpoint that ends at their line, the proof their line is in it, and all the line
 * says beside their envelope. A hash alone would be some line of this timeline, and nothing would tie it to their act.
 */
export interface Receipt { readonly signed: SignedCheckpoint; readonly line: string; readonly proof: readonly string[]; readonly beside: Omit<Line, "envelope" | "hash"> }

const hex = (b: Buffer): string => b.toString("hex");
/** Decodes a whole SHA-256 in hex. Buffer.from stops at the first bad digit, so a wrong length is refused. */
const unhex = (s: string): Buffer | null => (/^[0-9a-f]{64}$/.test(s) ? Buffer.from(s, "hex") : null);
const unhexAll = (all: readonly string[]): Buffer[] | null => { const out = all.map(unhex); return out.every((b) => b !== null) ? out : null; };
const leavesOf = (lines: readonly Line[]): Buffer[] => lines.map((l) => leafOf(Buffer.from(l.hash, "hex")));
/** The bytes a checkpoint's signature covers, named so no other signed thing can be read as one. */
const bytesOf = (c: Checkpoint): Buffer => Buffer.from(JSON.stringify(["kernel/checkpoint/v1", c.source, c.size, c.root]));
/** The id a signed act names the same key by. */
export const keyId = (key: KeyObject): string => `key-${hex(sha((key.type === "private" ? createPublicKey(key) : key).export({ type: "spki", format: "der" }))).slice(0, 16)}`;

/** The tree over a timeline's first `size` lines as the roots of its full subtrees, largest first: all a later line needs of the lines before it. */
export interface Grown { readonly size: number; readonly peaks: readonly string[] }
export const NO_TREE: Grown = { size: 0, peaks: [] };
/** The tree with these lines after it. */
export const grow = (tree: Grown, lines: readonly Pick<Line, "hash">[]): Grown => {
  const peaks: Buffer[] = tree.peaks.map((p) => Buffer.from(p, "hex"));
  for (const [i, l] of lines.entries()) {
    let node = leafOf(Buffer.from(l.hash, "hex"));
    // Two subtrees of one size become one, as a carry does when 1 is added to a binary number.
    for (let n = tree.size + i; n % 2 === 1; n = Math.floor(n / 2)) node = nodeOf(peaks.pop()!, node);
    peaks.push(node);
  }
  return { size: tree.size + lines.length, peaks: peaks.map(hex) };
};
/** The hashes from the newest subtree to the oldest, folded into the root. */
const rootOfGrown = ({ peaks }: Grown): string => hex(peaks.map((p): Buffer => Buffer.from(p, "hex")).reduceRight((right, left) => nodeOf(left, right)));

/** The checkpoint of a whole timeline, from its first line. */
export const checkpointOf = (source: string, lines: readonly Line[]): Checkpoint => ({ source, size: lines.length, root: hex(rootOf(leavesOf(lines))) });
export const signCheckpoint = (checkpoint: Checkpoint, key: KeyObject): SignedCheckpoint => ({ checkpoint, key: keyId(key), signature: sign(null, bytesOf(checkpoint), key).toString("base64") });
export const checkpointHolds = (signed: SignedCheckpoint, key: KeyObject): boolean =>
  signed.key === keyId(key) && verify(null, bytesOf(signed.checkpoint), key, Buffer.from(signed.signature, "base64"));

/** The receipt for the last of these lines, which start at the timeline's first. Null when there is none. It leaves
 *  the host only once that line is shipped (`mayLeave`). `held` is the tree over the first of them, where it is known. */
export const receiptFor = (source: string, lines: readonly Line[], key: KeyObject, held: Grown = NO_TREE): Receipt | null => {
  const last = lines.at(-1);
  if (last === undefined) return null;
  const { envelope: _e, hash, ...beside } = last, from = held.size < lines.length ? held : NO_TREE;
  // The last leaf hangs beside each full subtree before it, so those are its proof, nearest first.
  const before = grow(from, lines.slice(from.size, -1)), all = grow(before, [last]);
  return { signed: signCheckpoint({ source, size: all.size, root: rootOfGrown(all) }, key), line: hash, proof: [...before.peaks].reverse(), beside };
};
export const receiptHolds = (receipt: Pick<Receipt, "signed" | "line" | "proof">, key: KeyObject): boolean => {
  const { checkpoint } = receipt.signed, line = unhex(receipt.line), root = unhex(checkpoint.root), proof = unhexAll(receipt.proof);
  return line !== null && root !== null && proof !== null && checkpointHolds(receipt.signed, key)
    && includes(leafOf(line), checkpoint.size - 1, checkpoint.size, proof, root);
};

/** The question of whoever sent an envelope: the model whose key this is keeps this very act, with this outcome, at this place. */
export const provesKept = (envelope: Envelope, answer: { readonly seq: number; readonly outcome: Line["outcome"]; readonly receipt: Receipt }, key: KeyObject): boolean => {
  const { receipt, seq, outcome } = answer;
  return receipt.beside.seq === seq && receipt.signed.checkpoint.size === seq && isDeepStrictEqual(receipt.beside.outcome, outcome)
    && hashOf({ ...receipt.beside, envelope, hash: "" }) === receipt.line && receiptHolds(receipt, key);
};

/** Whose texts a host keeps: the model's name, its receipt key, and the public half of every key it had before. */
export interface Signs { readonly source: string; readonly key: KeyObject; readonly earlier?: readonly KeyObject[] }
const textBytes = (signs: Signs, what: string, sha: string): Buffer => Buffer.from(JSON.stringify(["kernel/text/v1", signs.source, what, sha]));
/** A text a host will read back, under a first line that holds its hash and the host's signature over the hash and `what` the text is. With no key, the hash alone. */
export const signText = (signs: Signs | null, what: string, body: string): string => {
  const hash = createHash("sha256").update(body).digest("hex");
  return `${hash} ${signs ? sign(null, textBytes(signs, what, hash), signs.key).toString("base64") : "-"}\n${body}`;
};
/** The text under the first line, and whether it is whole and this host signed it as `what`. Nothing is believed of one it did not. */
export const openText = (signs: Signs | null, what: string, text: string): { readonly body: string; readonly ours: boolean } => {
  const end = text.indexOf("\n"), [hash = "", signature = ""] = text.slice(0, Math.max(0, end)).split(" "), body = text.slice(end + 1);
  return { body, ours: signs !== null && createHash("sha256").update(body).digest("hex") === hash
    && [createPublicKey(signs.key), ...signs.earlier ?? []].some((k) => verify(null, textBytes(signs, what, hash), k, Buffer.from(signature, "base64"))) };
};

/** The proof that the first `size` of these lines are what a checkpoint of that size saw. */
export const proveExtends = (size: number, lines: readonly Line[]): readonly string[] => consistencyOf(size, leavesOf(lines)).map(hex);
/** An auditor's whole question: both checkpoints are this source's own, and nothing the older one covers changed. */
export const auditHolds = (older: SignedCheckpoint, newer: SignedCheckpoint, proof: readonly string[], key: KeyObject): boolean => {
  const a = older.checkpoint, b = newer.checkpoint, before = unhex(a.root), after = unhex(b.root), path = unhexAll(proof);
  return a.source === b.source && before !== null && after !== null && path !== null && checkpointHolds(older, key) && checkpointHolds(newer, key)
    && extendsTree({ size: a.size, root: before }, { size: b.size, root: after }, path);
};
