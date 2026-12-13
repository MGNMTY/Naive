// route.ts: serves this L2 folder's records to apps and the platform, read-only (conventions, decision 13).
// It requires only RecordReader, which has no write; sensitive fields hold only vault references.
import { serveFolder, type Route } from "@naive/engine/effect/conventions.ts"

export default serveFolder("strategy/business-concept") satisfies Route
