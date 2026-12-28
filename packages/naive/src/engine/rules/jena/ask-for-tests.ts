// Prints the businesses drawn by chance and the rules, for Apache Jena, an engine in Java that other people wrote. What it answers is kept
// in its own words in answers.txt, so no test needs Java. Ask again when interview.ttl or records-for-tests.ts changes, from the root, with
// <lib> an empty folder outside the repository:
//
//   (cd packages/naive/src/engine/rules/jena && mvn -q dependency:copy-dependencies -DoutputDirectory=<lib> && javac -cp '<lib>/*' -d <lib>/classes AskJena.java)
//   node packages/naive/src/engine/rules/jena/ask-for-tests.ts | java -cp '<lib>/classes:<lib>/*' AskJena > packages/naive/src/engine/rules/jena/answers.txt
import { fileURLToPath } from "node:url";
import { Console, Effect } from "effect";
import { Refused } from "../../../core/effect/errors.ts";
import { VentureFs } from "../../../core/effect/fs.ts";
import { runMain } from "../../../core/effect/run.ts";
import { graphOf } from "../check.ts";
import { BUSINESSES, byChance, LINKS } from "../records-for-tests.ts";
import { readRules } from "../rules.ts";

const base64 = (text: string): string => Buffer.from(text).toString("base64");

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const text = yield* (yield* VentureFs).readText(fileURLToPath(new URL("../interview.ttl", import.meta.url)));
    const rules = yield* readRules(text).pipe(Effect.mapError((e) => new Refused({ rule: "rules Naive runs", message: e.message })));
    for (let i = 0; i < BUSINESSES; i++) yield* Console.log(`${i}\t${base64(graphOf(byChance(i), LINKS, rules.asks))}\t${base64(text)}`);
  }));
}
