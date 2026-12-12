// File conventions of the venture tree (Torian, Dec 12, 2026, pt886u), modelled on the Next.js app project structure:
//   fixed top folders carry meaning (here: ownership); reserved file names carry meaning; everything else is the user's choice.
//
//   venture/<tenant>/                      the venture root. Reserved record file: venture.json (owned by "venture")
//     <L1 folder>/                         fixed: one per PCF category (13). README.md required.
//       <L2 folder>/                       fixed: one per PCF process group; ownership comes from it. README.md required.
//         anything below                   free: process folders (external-environment/), collections (companies/), or none.
//   An L1 or L2 folder counts as built only once its README.md exists (Dec 12, 2026, decision 9); a _folder is ignored (7a).
//
// A record states its own kind inside the file ("kind": "company-relationship"). The checker finds a record anywhere below its
// L2 folder and checks that the kind's owner is that L2. It never looks at folder names or depth below the L2 folder,
// except the reserved names listed here.
export type Folder = { readonly folder: string; readonly id: string; readonly name: string }

export const L1_FOLDERS: readonly Folder[] = [
  { folder: "strategy", id: "1", name: "Develop Vision and Strategy" },
  { folder: "products", id: "2", name: "Develop and Manage Products and Services" },
  { folder: "marketing-and-sales", id: "3", name: "Market and Sell Products and Services" },
  { folder: "supply-chain", id: "4", name: "Manage Supply Chain for Physical Products" },
  { folder: "service-delivery", id: "5", name: "Deliver Services" },
  { folder: "customer-service", id: "6", name: "Manage Customer Service" },
  { folder: "people", id: "7", name: "Develop and Manage Human Resources" },
  { folder: "technology", id: "8", name: "Manage Information Technology (IT)" },
  { folder: "finance", id: "9", name: "Manage Financial Resources" },
  { folder: "assets", id: "10", name: "Acquire, Construct, and Manage Assets" },
  { folder: "risk-and-compliance", id: "11", name: "Manage Enterprise Risk, Compliance, Remediation, and Resiliency" },
  { folder: "external-relationships", id: "12", name: "Manage External Relationships" },
  { folder: "business-capabilities", id: "13", name: "Develop and Manage Business Capabilities" },
]

// The L2 folders that exist so far. An L1 folder with no entry here is "not defined yet" and holds no records.
// Add an L2 folder here, with its README.md, when its process group gets its first record.
export const L2_FOLDERS: Readonly<Record<string, readonly Folder[]>> = {
  strategy: [
    { folder: "business-concept", id: "1.1", name: "Define the business concept and long-term vision" },
    { folder: "business-strategy", id: "1.2", name: "Develop business strategy" },
    { folder: "strategic-initiatives", id: "1.3", name: "Develop and measure strategic initiatives" },
    { folder: "business-models", id: "1.4", name: "Develop and maintain business models" },
  ],
}

export const VENTURE = "venture" as const   // the owner of a record that belongs to the venture as a whole

// Reserved names. A reserved file name has one meaning wherever the convention says it may appear.
export const RESERVED_FILES = {
  "README.md": "describes its folder; required in L1 and L2 folders, optional below",
  "template.ts": "the new-record starter of a folder (replaces _empty.json, Dec 12, 2026); see RESERVED_CODE_FILES",
  "venture.json": "the venture profile; only at the venture root; kind venture-profile; owned by venture",
  "sealed.lock.json": "the sha256 of each sealed baseline of this L2 folder, keyed <process>-v<N>; only at an L2 folder root",
} as const
export const VENTURE_ROOT_FILES: Readonly<Record<string, string>> = { "venture.json": "venture-profile" }   // reserved name -> the kind it holds
// The reserved reports/ folder was retired by the conventions of Dec 12, 2026 (RETIRED_FOLDERS): reports render into public/.

export const l2IdOfFolders = (l1: string, l2: string): string | null => L2_FOLDERS[l1]?.find((f) => f.folder === l2)?.id ?? null

// ---------------------------------------------------------------- reserved code files (conventions of Dec 12, 2026, pt906u)
// Naming comes from Next.js, behaviour from Effect (engine/effect/conventions.ts holds the types each file satisfies).
// The venture folder plays the role of Next.js app/: records stay plain data; reserved code files sit beside them.
//   where: "root"   only at the venture root
//          "frame"  the root, an L1 folder or an L2 folder (layouts nest root > L1 > L2)
//          "any"    any built folder (the nearest error.ts above a process handles its failures)
//          "below"  an L2 folder or any folder below it
export type CodeFile = { readonly where: "root" | "frame" | "any" | "below"; readonly required: boolean; readonly satisfies: string; readonly does: string }
export const RESERVED_CODE_FILES: Readonly<Record<string, CodeFile>> = {
  "naive.config.ts": { where: "root", required: true, satisfies: "NaiveConfig", does: "wiring only: picks the bring-your-own record store, vault and trace exporter as Effect Layers (like next.config)" },
  "instrumentation.ts": { where: "root", required: true, satisfies: "Instrumentation", does: "the one OpenTelemetry tracing Layer (@effect/opentelemetry), provided once; each process run is a span" },
  "proxy.ts": { where: "root", required: true, satisfies: "ProxyModule", does: "the record-store Layer every write goes through; refuses non-owners, unbuilt folders, _folders, raw sensitive values" },
  "global-error.ts": { where: "root", required: true, satisfies: "ErrorBoundary", does: "the root error boundary for failures no nearer error.ts handled" },
  "sitemap.ts": { where: "root", required: true, satisfies: "Sitemap", does: "the table of contents of public/" },
  "robots.ts": { where: "root", required: true, satisfies: "Robots", does: "which public/ reports the platform may show outside the venture; private by default" },
  "icon.ts": { where: "root", required: false, satisfies: "AssetPointer", does: "a pointer to the brand-asset record of the venture icon (owned by an L2 of PCF 3.0)" },
  "opengraph-image.ts": { where: "root", required: false, satisfies: "AssetPointer", does: "a pointer to the brand-asset record of the social image (owned by an L2 of PCF 3.0)" },
  "layout.ts": { where: "frame", required: false, satisfies: "Layout", does: "the shared frame of every report rendered beneath it (venture name, pins, draft or sealed, date); reports only" },
  "error.ts": { where: "any", required: false, satisfies: "ErrorBoundary", does: "handles the typed failures of processes below it: retry with a Schedule, fall back, or stop" },
  "report.ts": { where: "below", required: false, satisfies: "Report", does: "decodes its folder's records with Effect Schema and renders one report; declares its render mode" },
  "loading.ts": { where: "below", required: false, satisfies: "Loading", does: "the pending state of the report beside it: done, missing, waiting on" },
  "template.ts": { where: "below", required: false, satisfies: "Template", does: "the folder's new-record starter: builds a valid empty record from the kind's Schema (replaces _empty.json)" },
  "route.ts": { where: "below", required: false, satisfies: "Route", does: "serves the folder's records to apps and the platform, read-only; never a sensitive value" },
}
// Non-code reserved files at the venture root. A venture is a self-contained workspace package (decision 8).
export const ROOT_FILES: Readonly<Record<string, { readonly required: boolean; readonly does: string }>> = {
  "package.json": { required: true, does: "the venture as a workspace package (@ventures/<tenant>); exports only venture.json, public/ and route.ts files" },
  "tsconfig.json": { required: false, does: "type-checks the reserved code files" },
  ".gitignore": { required: true, does: "ignores .env and .env.* (secrets per environment are never committed)" },
  ".env.example": { required: false, does: "the names of the secrets, never their values" },
}
export const PUBLIC_FOLDER = "public"            // root only: rendered reports (sealed snapshots) and their assets
export const RETIRED_FOLDERS: Readonly<Record<string, string>> = { reports: "retired Dec 12, 2026: rendered reports go to public/ through report.ts" }
// What venture code may import (decision 8: dependencies go one way; the venture never imports app code).
export const IMPORT_ALLOWED = /^(effect(\/.*)?|@effect\/.+|@opentelemetry\/.+|@naive\/engine(\/.*)?)$/
export const DEPENDENCY_ALLOWED = /^(effect|@effect\/.+|@opentelemetry\/.+|@naive\/engine)$/
// Field names that are sensitive by their nature; a kind's Schema must type them vaultRef() (decision 7c).
export const SENSITIVE_FIELD_NAMES = /^(ssn|social_security_number|tax_id|ein|itin|iban|account_number|routing_number|card_number|passport_number|date_of_birth|diagnosis|health_[a-z_]+|medical_[a-z_]+)$/
