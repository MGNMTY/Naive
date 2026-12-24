// The stores a laptop has: a folder, and a database in a file.

import { join } from "node:path";
import { Effect } from "effect";
import { sqliteStorage } from "../ports/sqlite-node.ts";
import { StoreFailed } from "../ports/timeline.ts";
import { inFiles } from "./store-files.ts";
import { sqlStore } from "./store-sql.ts";
import type { Store } from "./store.ts";

const database = (dir: string) => sqliteStorage(join(dir, "timeline.sqlite"));
export const inSql = sqlStore("a Durable Object's kind of database", database, (dir, body) => Effect.scoped(Effect.flatMap(database(dir), (db) => Effect.try({ try: () => body(db), catch: (cause) => new StoreFailed({ op: "raw", cause }) }))));
export const STORES: readonly Store[] = [inFiles, inSql];
