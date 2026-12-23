import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Effect } from "effect";
import { act } from "./timeline-contract.ts";
import { MemoryTimeline } from "./timeline-memory.ts";
import {
  auditHolds, checkpointHolds, checkpointOf, consistencyOf, extendsTree, includes, inclusionOf, leafOf, proveExtends, receiptFor, receiptHolds, rootOf, signCheckpoint,
} from "./timeline-proofs.ts";
import { hashOf, type Line, Timeline } from "./timeline.ts";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const leaves = (n: number): Buffer[] => Array.from({ length: n }, (_, i) => leafOf(Buffer.from(`leaf ${i}`)));
const flipped = (b: Buffer): Buffer => { const c = Buffer.from(b); c[0] = (c[0] ?? 0) ^ 1; return c; };
/** `n` lines of one timeline, each moving its own node. */
const history = (n: number): Promise<readonly Line[]> => Effect.runPromise(Effect.gen(function* () {
  const t = yield* Timeline;
  for (let i = 0; i < n; i++) yield* t.append(act(`act ${i}`, { entryclass: "observation" }), i);
  return yield* t.read(0);
}).pipe(Effect.provide(MemoryTimeline)));
/** The operator changes one line and chains every later line again, so the chain alone still holds. */
const rewritten = (lines: readonly Line[], seq: number): Line[] => {
  const out: Line[] = [];
  for (const l of lines) {
    const next = { ...l, vocabulary: l.seq === seq ? "forged" : l.vocabulary, prev: out.at(-1)?.hash ?? null };
    out.push({ ...next, hash: hashOf(next) });
  }
  return out;
};

test("the roots are the ones Certificate Transparency publishes for its test leaves (kSHA256Roots in its merkle_tree_test.cc)", () => {
  const data = ["", "00", "10", "2021", "3031", "40414243", "5051525354555657", "606162636465666768696a6b6c6d6e6f"].map((h) => leafOf(Buffer.from(h, "hex")));
  const roots = [
    "6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d", "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125",
    "aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77", "d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7",
    "4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4", "76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef",
    "ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c", "5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328",
  ];
  assert.deepEqual(roots.map((_, i) => rootOf(data.slice(0, i + 1)).toString("hex")), roots);
});

test("every leaf of every tree up to 33 is proved in it, and in no other place, tree or proof", () => {
  for (let n = 1; n <= 33; n++) {
    const all = leaves(n), root = rootOf(all);
    for (const [i, leaf] of all.entries()) {
      const proof = inclusionOf(i, all);
      assert.ok(includes(leaf, i, n, proof, root), `${i} of ${n}`);
      assert.ok(!includes(flipped(leaf), i, n, proof, root));
      assert.ok(!includes(leaf, i, n, proof, flipped(root)));
      assert.ok(!includes(leaf, i, n, [...proof, root], root));
      if (proof.length > 0) assert.ok(!includes(leaf, i, n, proof.slice(1), root));
      for (let other = 0; other < n; other++) if (other !== i) assert.ok(!includes(leaf, other, n, proof, root), `${i} passed as ${other} of ${n}`);
    }
  }
});

test("every tree up to 33 is proved to extend each smaller one, and a changed leaf under it never is", () => {
  for (let n = 1; n <= 33; n++) {
    const all = leaves(n), after = { size: n, root: rootOf(all) };
    for (let m = 1; m <= n; m++) {
      const before = { size: m, root: rootOf(all.slice(0, m)) }, proof = consistencyOf(m, all);
      assert.ok(extendsTree(before, after, proof), `${m} to ${n}`);
      assert.ok(!extendsTree({ ...before, root: flipped(before.root) }, after, proof));
      assert.ok(!extendsTree(before, { ...after, root: flipped(after.root) }, proof));
      if (m < n) assert.ok(!extendsTree(before, after, proof.slice(0, -1)));
      const forged = all.map((l, i) => (i === m - 1 ? flipped(l) : l));
      assert.ok(!extendsTree(before, { size: n, root: rootOf(forged) }, consistencyOf(m, forged)), `forged under ${m} of ${n}`);
    }
  }
});

test("a history rewritten and chained again is caught by a checkpoint kept outside (Checkpoints)", async () => {
  const lines = await history(9), outside = signCheckpoint(checkpointOf("box", lines.slice(0, 5)), privateKey);
  const now = signCheckpoint(checkpointOf("box", lines), privateKey);
  assert.ok(auditHolds(outside, now, proveExtends(5, lines), publicKey));
  for (let seq = 1; seq <= 5; seq++) {
    const forged = rewritten(lines, seq);
    assert.ok(!auditHolds(outside, signCheckpoint(checkpointOf("box", forged), privateKey), proveExtends(5, forged), publicKey), `line ${seq}`);
  }
  assert.ok(!auditHolds(now, outside, [], publicKey), "a history cut short");
  assert.ok(!auditHolds(outside, signCheckpoint(checkpointOf("other", lines), privateKey), proveExtends(5, lines), publicKey), "another model's checkpoint");
});

test("a receipt holds for its own line alone, and only under the key that signed it", async () => {
  const lines = await history(7), other = generateKeyPairSync("ed25519").publicKey;
  assert.equal(receiptFor("box", [], privateKey), null);
  for (let n = 1; n <= 7; n++) {
    const receipt = receiptFor("box", lines.slice(0, n), privateKey);
    assert.ok(receipt);
    assert.ok(receiptHolds(receipt, publicKey), `line ${n}`);
    assert.ok(!receiptHolds(receipt, other));
    assert.ok(!receiptHolds({ ...receipt, line: lines[n % 7]?.hash ?? "" }, publicKey));
    assert.ok(!receiptHolds({ ...receipt, line: `${receipt.line}zz` }, publicKey));
    const { checkpoint } = receipt.signed;
    for (const changed of [{ ...checkpoint, size: n + 1 }, { ...checkpoint, source: "other" }, { ...checkpoint, root: "0".repeat(64) }]) assert.ok(!checkpointHolds({ ...receipt.signed, checkpoint: changed }, publicKey));
  }
});
