#!/usr/bin/env node
// An offering through the router's own door, on a business made with init-venture: who may move its phase, what an
// agent's write becomes, what no table row allows, that it leaves the phase of the business alone, two people at once,
// and a process that dies halfway. The rows themselves are held by engine/kinds/offering-phase-kinds-test.ts.
//
//   node packages/naive/src/interfaces/tests/offering-phase-door-test.ts

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const AGENT = "products-agent";
const CLI = new URL("../cli/mentura.ts", import.meta.url).pathname;
const offering = (id: string, phase?: string, over: object = {}): Rec => ({ id, name: "Coaching", description: "Eight sessions with a coach", ...(phase === undefined ? {} : { phase }), ...over });

const products = business("product");
const phase = (id: string) => products.stored(id)?.phase;
const ofTheBusiness = () => (JSON.parse(readFileSync(join(products.dir, "venture.json"), "utf8")) as { phase?: string }).phase;
try {
  // An AI may not write an offering before a person answered whether a product exists.
  const was = ofTheBusiness();
  const early = await products.write(offering("coaching"), AGENT);
  expect("before the founder says a product exists, an AI writes no offering", !early.ok && /locked until decision product-exists/.test(early.error ?? "") && products.stored("coaching") === null, early);
  const said = spawnSync(process.execPath, [CLI, "decide", "product-exists", "--venture", "v", "--by", "Torian", "--answer", "Yes: one or more products exist", "--confirm", "product-exists"], { env: { ...process.env, MENTURA_WORKSPACE: join(products.dir, "..") }, encoding: "utf8" });
  if (said.status !== 0) throw new Error(`the decision was not made: ${said.stderr}${said.stdout}`);
  const drafted = await products.write(offering("retreats", "scale"), AGENT);
  expect("an AI's new offering written straight into Scale waits as a draft", drafted.ok && drafted.result?.draft === true && products.stored("retreats") === null, drafted);
  const added = await products.write(offering("retreats"), AGENT);
  expect("its new offering in Discovery is written, as it was before offerings had a phase", added.ok && added.result?.draft === false && products.stored("retreats") !== null, added);
  const reworded = await products.write(offering("retreats", undefined, { description: "A weekend with a coach", status: "building" }), AGENT);
  expect("an AI rewords it and starts building it without waiting", reworded.ok && reworded.result?.draft !== true && products.stored("retreats")?.status === "building", reworded);
  const plain = await products.write(offering("coaching"));
  expect("a founder's offering is written with no phase named, which is Discovery", plain.ok && products.stored("coaching") !== null && phase("coaching") === undefined, plain);
  const skips = await products.write(offering("coaching", "beachhead"));
  expect("it does not skip Validation", !skips.ok && /does not go from discovery to beachhead/.test(skips.error ?? "") && phase("coaching") === undefined, skips);
  const agentMoves = await products.write(offering("coaching", "validation"), AGENT);
  expect("an AI saying Discovery is over waits for the founder", agentMoves.ok && agentMoves.result?.draft === true && phase("coaching") === undefined, agentMoves);
  const moves = await products.write(offering("coaching", "validation"));
  expect("the founder moves it to Validation", moves.ok && phase("coaching") === "validation", moves);

  const live = await products.write(offering("workshops", "scale", { status: "live" }));
  expect("an offering already on sale is written where it stands, beside one in Validation", live.ok && phase("workshops") === "scale" && phase("coaching") === "validation", live);
  const further = await products.write(offering("coaching", "validation", { description: "Ten sessions with a coach" }), AGENT);
  expect("an AI rewords an offering in Validation that is not on sale", further.ok && further.result?.draft !== true && products.stored("coaching")?.description === "Ten sessions with a coach", further);
  const onSale = await products.write(offering("workshops", "scale", { status: "live", description: "Two days" }), AGENT);
  expect("and one on sale waits for the founder", onSale.ok && onSale.result?.draft === true && products.stored("workshops")?.description === "Eight sessions with a coach", onSale);
  expect("and the phase of the business has not moved", ofTheBusiness() === was, { was, is: ofTheBusiness() });

  // Two at once: one person moves it on while another sends it back.
  const on = await products.stopped(offering("coaching", "beachhead"));
  await products.write(offering("coaching", "discovery"));
  const late = await on.go();
  expect("an offering sent back to Discovery is not moved to Beachhead by a write that came late", phase("coaching") === "discovery" && moved(late), { late, stored: products.stored("coaching") });

  // Dying halfway: it moved to Beachhead and the process died before the line that says so.
  for (const p of ["discovery", "validation"]) await products.write(offering("course", p));
  const before = products.lines("course");
  await (await products.stopped(offering("course", "beachhead"), BEFORE_ITS_LINE)).kill();
  expect("killed halfway, it is in Beachhead and no line claims more than it holds", phase("course") === "beachhead" && products.lines("course") === before, { stored: products.stored("course"), lines: products.lines("course"), before });
  const goesOn = await products.write(offering("course", "scale"));
  expect("and it goes on from there", goesOn.ok && phase("course") === "scale", goesOn);
} finally {
  products.end();
}
end();
