// The file this process was started with, as an address import.meta.url can be compared with (EE-790).
import { pathToFileURL } from "node:url";

/**
 * `if (import.meta.url === startedAs())` asks whether a file was started and not imported. An address writes a space or
 * an accent in a folder's name in its own way, so a path glued behind `file://` would never match there, and the
 * program would do nothing and end well. Empty when no file was started.
 */
export const startedAs = (): string => (process.argv[1] === undefined ? "" : pathToFileURL(process.argv[1]).href);
