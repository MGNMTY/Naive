# The outside: capability manifests

Companion to [the outside boundary view](README.md). It holds the full text of "Naive knows itself", moved here word for word on 2026-12-21 to keep the README inside its size budget.

When the plugin asks a new founder "how do you manage investors today?", the answer it gives ("Naive can hold these, sync from these, and should not replace these") must come from code.

- Manifests are Naive platform data: shipped and versioned with the Naive platform, never written by a business (confirmed by Torian 04:43Z). A capability is a fact about the tool, not about the business.
- The record-type manifest is generated, never written: for each record type, its schema, its node kind and statechart, the routes that write it, the workflows that produce it, the connectors that can sync it, and its system-of-record test result ([the system-of-record rule](README.md#the-system-of-record-rule-code-decides)).
- There is one manifest per harness and one per system. Each capability is in one of three states: declared (the vendor says so), verified (our probe passed on the pinned version) or broken (a probe or a real call failed). Today's seed is `packages/naive/src/interfaces/adapters/claude-code.json` with `mentura adapters verify`.
- A harness manifest says whether the harness calls MCP tools, runs hooks, keeps a session, renders which formats, and on which surfaces (CLI, IDE, web, mobile, chat app).
- A system manifest lists its actions, each tagged read, send, pay or sign, and every action other than read carries its approval class. It is generated from Nango's catalog, and for MCP servers from their own tool lists.
- Skills shown to a harness are generated from the same manifests and checked back against them, so a SKILL.md cannot claim what the code does not do. Each manifest is rendered into the text agents read and served to the harness through the MCP door (how: [D3](../D3-models-and-ai/README.md)), so an agent can ask where something lives instead of guessing.
- A business sees the Naive platform's manifests narrowed by its connections and permission records. Nothing is copied into the box.
- First party (our web app, CLI and MCP server) and third party (Claude Code, Cursor, Codex, Grok and others) differ in trust, not in features.
- A person's act (decide, approve, connect) through a third-party harness counts only when it is signed with the person's own key on their device (the `naive` key store). Otherwise the harness only drafts, and the person confirms in a first-party surface. A harness's claim that a person approved never counts.

- Roles are manifests too (EE-346). A role's `role.json` (what it answers for, what it reads and makes, who verifies it, its tier, level and decision classes) is the only source of its instructions. The text an agent reads is rendered from it and served in the brief, so no role keeps a hand-written SKILL.md, and a role's "never" rules are its decision classes at the door, the reviewer rule of a handoff, and the deny rules the harness entry ships ([D7](../D7-what-ships-per-harness/README.md)). Built: `packages/naive/src/roles/render.ts` renders it and `roleInstructions` in `packages/naive/src/roles/roles.ts` serves it (`node packages/naive/src/roles/roles.ts show <id>`); the 109 hand-written role SKILL.md files are deleted.
