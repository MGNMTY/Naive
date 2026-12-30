#!/usr/bin/env node
// What `daedalus` starts in a repository that installed the kit. npm links it under another name, so it does not ask
// whether it is the file that was started (EE-790).
import { main } from "./cli.ts";

await main(process.argv.slice(2));
