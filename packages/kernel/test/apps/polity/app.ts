// Polity as it is handed over: its kinds, and the notice that a date was missed.
import { app, does } from "../../../src/index.ts";
import { POLITY, Post, Tell } from "./kinds.ts";

export const polityApp = app({
  products: [POLITY],
  programs: [does(Tell, ({ node }, step) => step({ name: "tell", run: Post.use((p) => p.send(node)), happened: Post.use((p) => p.sent(node)), undo: Post.use((p) => p.recall(node)) }))],
});
