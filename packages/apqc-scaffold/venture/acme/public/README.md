# public

- The human-readable rendered reports and assets of acme (conventions, decision 3). Like Next.js public/.
- Written only by the render flow: a report.ts with render "snapshot" writes here once its baseline is sealed, as public/<folder of the report>/<report id>.<process>-v<N>.html.
- Drafts are rendered on demand and never saved here, so everything in public/ is a version someone could rely on.
- Empty for now: acme's baseline 1.1.1 v1 is a draft.
- sitemap.ts lists this folder. robots.ts decides which of these files the platform may show outside the venture (none by default).
