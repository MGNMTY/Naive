// Proofs nobody should believe. Each is built so that every hash in it checks, and one other rule is all that refuses it.
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { auditHolds, extendsTree, includes, leafOf, receiptFor, receiptHolds, rootOf, signCheckpoint } from "./timeline-proofs.ts";
import type { Line } from "./timeline.ts";

const leaf = (x: string) => leafOf(Buffer.from(x)), [a, b, c, d] = ["a", "b", "c", "d"].map(leaf) as [Buffer, Buffer, Buffer, Buffer];
const over = (left: Buffer, right: Buffer) => createHash("sha256").update(Buffer.concat([Buffer.of(1), left, right])).digest();

test("a leaf at no place, or in a tree of no size, is in none", () => {
  assert.ok(includes(a, 0, 1, [], a) && includes(a, 0, 2, [b], over(a, b)));
  for (const [index, size, proof, root] of [[1, 1, [], a], [-1, 1, [], a], [Number.NaN, 1, [], a], [0, 1.5, [b], over(a, b)], [0, Number.NaN, [], a]] as const) assert.equal(includes(a, index, size, proof, root), false, `${index} of ${size}`);
});

test("a proof longer than the tree is deep shows nothing", () => {
  assert.equal(includes(b, 0, 1, [a], over(a, b)), false);
  const three = over(a, b), four = over(a, over(b, c));
  assert.ok(extendsTree({ size: 3, root: three }, { size: 4, root: four }, [b, c, a]));
  assert.equal(extendsTree({ size: 3, root: over(d, three) }, { size: 4, root: over(d, four) }, [b, c, a, d]), false);
});

test("a tree extends none that is empty, larger or of no whole size, and a proof that is short or missing shows nothing", () => {
  const two = over(a, b), four = over(a, over(b, c)), at = (size: number, root: Buffer) => ({ size, root });
  assert.ok(extendsTree(at(1, a), at(2, two), [b]) && extendsTree(at(2, two), at(2, two), []));
  for (const [before, after, proof] of [
    [at(0, a), at(1, a), [a]], [at(3, a), at(2, two), [a, b]], [at(1.5, a), at(2, two), [a, b]], [at(1, a), at(2.5, two), [b]],
    [at(2, two), at(2, two), [b]], [at(3, two), at(5, two), []], [at(3, two), at(8, four), [b, c, a]],
  ] as const) assert.equal(extendsTree(before, after, proof), false, `${before.size} to ${after.size}`);
});

const key = generateKeyPairSync("ed25519"), other = generateKeyPairSync("ed25519");
const lines = ["1", "2", "3"].map((n, i) => ({ seq: i + 1, hash: createHash("sha256").update(n).digest("hex") })) as unknown as readonly Line[];

test("a receipt with a text that is no hash, or under a key it does not name, does not hold", () => {
  const good = receiptFor("acme", lines, key.privateKey)!, { signed } = good;
  assert.ok(receiptHolds(good, key.publicKey));
  const bad = { line: { ...good, line: "zz" }, proof: { ...good, proof: ["zz"] }, root: { ...good, signed: signCheckpoint({ ...signed.checkpoint, root: "zz" }, key.privateKey) }, named: { ...good, signed: { ...signed, key: "key-0" } } };
  for (const [what, r] of Object.entries(bad)) assert.equal(receiptHolds(r, key.publicKey), false, what);
  assert.equal(receiptFor("acme", [], key.privateKey), null);
});

test("an audit is of one timeline, both ends signed by its key", () => {
  const root = (n: number) => rootOf(lines.slice(0, n).map((l) => leafOf(Buffer.from(l.hash, "hex")))).toString("hex");
  const at = (size: number, by = key, source = "acme", r = root(size)) => signCheckpoint({ source, size, root: r }, by.privateKey), proof = [leafOf(Buffer.from(lines[2]!.hash, "hex")).toString("hex")];
  assert.ok(auditHolds(at(2), at(3), proof, key.publicKey));
  for (const [older, newer, path] of [[at(2, other), at(3), proof], [at(2), at(3, other), proof], [at(2, key, "globex"), at(3), proof], [at(2, key, "acme", "zz"), at(3), proof], [at(2), at(3, key, "acme", "zz"), proof], [at(2), at(3), ["zz"]]] as const)
    assert.equal(auditHolds(older, newer, path, key.publicKey), false);
});
