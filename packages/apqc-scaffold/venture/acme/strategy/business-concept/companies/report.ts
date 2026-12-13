// report.ts: the competitor landscape of this folder's company relationships (conventions, decisions 3 and 18).
// It decodes the records with Effect Schema (engine/effect/render.ts) and renders the body; layout.ts files above it add the frame.
// render "snapshot": a sealed baseline is rendered once into public/; a draft renders on demand and is never saved.
import { reportSkill } from "@naive/engine/report-skills/competitor-landscape.ts"
import { esc, cellValue, type Report } from "@naive/engine/effect/conventions.ts"

export default {
  skill: reportSkill,
  render: "snapshot",
  kinds: ["company-relationship"],
  body: (records) => {
    const rows = records.flatMap(({ record }) => {
      const company = cellValue((record.key as Record<string, unknown>)["companyId"])
      const entries = (record.relationships ?? []) as readonly Record<string, unknown>[]
      return entries.map((e) => "<tr><td>" + esc(company) + "</td><td>" + esc(cellValue(e["against"])) + "</td><td>" + esc(cellValue(e["role"])) + "</td><td>v" + esc(cellValue(e["company_version_at_entry"])) + "</td></tr>")
    })
    return "<table><tr><th>Company</th><th>Against</th><th>Role</th><th>Pinned version</th></tr>" + rows.join("") + "</table>"
  },
} satisfies Report
