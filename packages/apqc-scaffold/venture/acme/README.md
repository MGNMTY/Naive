# acme venture

Up: [ventures](../README.md)

This folder is the venture acme as a self-contained workspace package, `@ventures/acme`. It holds acme's records (plain JSON), their READMEs, and the reserved code files of the Naive conventions. The names come from Next.js; what the files do comes from Effect. Rendered reports go to `public/`.

## How to read it

- `venture.json` is the venture profile: name, legal entity, and the industry pointer with its version pin. It is the only record owned by the venture as a whole. A sensitive field such as the tax id holds only a `vault://` reference.
- The top level may hold one fixed folder for each of the 13 PCF categories (L1). Inside each, fixed folders follow the PCF process groups (L2). **Which L2 folder a record sits under says who owns it.**
- An L1 or L2 folder counts as built only once its README.md exists. Until then proxy.ts refuses writes there. acme has built only `strategy/` and its four L2 folders, so the other twelve categories have no folder.
- Below an L2 folder, folders are acme's choice: process folders, collections, or none.
- A record is a .json file that states its own kind. Each collection has a `template.ts`, which builds a new empty record of its kind.
- A folder whose name starts with `_` (for example `_drafts/`) is committed but private. The checker, proxy.ts and the renderers never read it.

## Reserved files at this level

| File | What it does |
|---|---|
| `naive.config.ts` | Wiring only. It picks the record store, vault and trace exporter as Effect Layers. It never holds venture facts. |
| `instrumentation.ts` | The one OpenTelemetry tracing Layer. Each process run is one span. |
| `proxy.ts` | The record-store Layer every write goes through. It refuses non-owners, unbuilt folders, `_folders` and raw sensitive values. |
| `global-error.ts` | The root error boundary, for failures that no nearer `error.ts` handles. |
| `layout.ts` | The outer frame of every report. |
| `sitemap.ts` | The table of contents of `public/`. |
| `robots.ts` | Which public reports the platform may show. Nothing is shown by default. |
| `package.json` | The workspace package. Apps may import only `venture.json`, `public/` and `route.ts` files. |
| `.gitignore`, `.env.example` | Secrets live in `.env` files per environment, which are never committed. The example file lists their names only. |

## The 13 categories (L1)

| Folder | PCF id | PCF name | Built |
|---|---|---|---|
| strategy | 1 | Develop Vision and Strategy | yes |
| products | 2 | Develop and Manage Products and Services | not yet |
| marketing-and-sales | 3 | Market and Sell Products and Services | not yet |
| supply-chain | 4 | Manage Supply Chain for Physical Products | not yet |
| service-delivery | 5 | Deliver Services | not yet |
| customer-service | 6 | Manage Customer Service | not yet |
| people | 7 | Develop and Manage Human Resources | not yet |
| technology | 8 | Manage Information Technology (IT) | not yet |
| finance | 9 | Manage Financial Resources | not yet |
| assets | 10 | Acquire, Construct, and Manage Assets | not yet |
| risk-and-compliance | 11 | Manage Enterprise Risk, Compliance, Remediation, and Resiliency | not yet |
| external-relationships | 12 | Manage External Relationships | not yet |
| business-capabilities | 13 | Develop and Manage Business Capabilities | not yet |
