// layout.ts at the root: the outer frame of every report (conventions, decision 11): venture name, pins used, draft or sealed, date.
// Reports only: process services come from naive.config.ts, never from a layout.
import { esc, type Layout } from "@naive/engine/effect/conventions.ts"

export default {
  frame: (f, inner) =>
    "<!doctype html><html><head><meta charset=\"utf-8\"><title>" + esc(f.title) + " | " + esc(f.venture) + "</title></head><body><header><h1>" + esc(f.venture) + "</h1><p>" +
    esc(f.title) + " | " + esc(f.state) + " | " + esc(f.date) + "</p><p>Pins: " + esc(f.pins.join(", ") || "none") + "</p></header>" + inner + "</body></html>",
} satisfies Layout
