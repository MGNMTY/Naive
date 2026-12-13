// layout.ts of L2 1.1: wraps every report rendered beneath this folder, inside the root layout (conventions, decision 11).
import { esc, type Layout } from "@naive/engine/effect/conventions.ts"

export default {
  frame: (f, inner) => "<section data-l2=\"1.1\"><h2>Define the business concept and long-term vision (PCF 1.1)</h2><p>" + esc(f.title) + "</p>" + inner + "</section>",
} satisfies Layout
