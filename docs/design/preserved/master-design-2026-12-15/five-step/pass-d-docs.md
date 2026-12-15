# Pass D: the docs, measured against the master design

What I checked. Repository tchjhnsn/naive at main `c45ceaf` (2026-12-14), read only, against master design sections 1 to 5 of 2026-12-14. The docs in scope are every README.md, AGENTS.md and SKILL.md outside `repos/`, `docs/archive/` and dot folders, plus `docs/master/*.md`. Three READMEs under `docs/design/models/` were left out as part of the dated design folder. That leaves 432 living docs: 172 README.md, 254 SKILL.md, 8 AGENTS.md (the root, `site/`, `agents/chief-of-staff/` and five example ventures) and 1 master doc (`docs/master/MASTER_ARCHITECTURE.md`, 124 lines). Together they hold 25,646 lines and 452,178 words. The root `AGENTS.md` is 1,550 lines and 53,060 words, about 12 percent of every word in the docs, in one file. The scripts are under `/tmp/pass-d/` (`list.sh`, `terms.sh`, `dup.py`, `cover.py`, `paths.sh`). Counts were made with grep, so they are approximate. A hit is a match and not always a wrong use. I could not run the repository's own checkers (`check-route-not-path`, `check-not-built`, `check-docs-claims`) because `node_modules` is not installed in `/tmp/naive-main`, and installing it was out of scope. Their results are not checked here.

Key counts, across the 432 living docs:

| Measure | Files | Hits |
|---|---|---|
| "venture" (word) | 358 | 3,670 |
| "business" (word) | 139 | 1,046 |
| "venture" in SKILL.md only | 244 | 1,389 (against 274 for "business") |
| "harness" | 31 | 224 |
| "never a competing harness" or "competing harness" | 0 | 0 (the old rule survives only as a quoted open conflict, `docs/master/MASTER_ARCHITECTURE.md:104`) |
| "box" | 55 | 161 (mostly "a venture in a box", "time box" and the Lean Canvas "box") |
| "IDEF0", "zone", "level 6" | 0, 7, 0 | 0, 12, 0 |
| "element" | 50 | 764 |
| "relationship" | 63 | 246 |
| "account" or "accounts" | 72 | 225 |
| "investor" or "investors" | 58 | 252 |
| "contact" or "contacts" | 46 | 121 |
| "stakeholder profile" | 0 | 0 |
| "icp-profile" | 2 | 2 |
| "system of record" | 9 | 11 |
| "feeds" | 16 | 38 |
| "person of the venture" and its variants | 8 | 18 |
| old layer names as layers ("governance layer", "evidence layer" and so on) | 21 | 21 |
| "Mentura" | 19 | 62 |
| "not built" | 79 | 211 (50 of them in the root `AGENTS.md`; 291 entries in `docs/debt/not-built/`) |
| citations of a design's "build item N", "plan item N" or "section N" | 14 | 62 |
| SKILL.md lines that tell an agent it "Writes `<file>.json`" with no route | 6 | 7 |

Duplication. Of the 1,234 lines in the root `AGENTS.md` longer than 80 characters, 79 (6 percent) repeat an 80 character span word for word from another doc, 30 of them from `packages/naive/src/engine/README.md`. The overlap by subject is far larger: `AGENTS.md` names 360 source files that exist, and 343 of them (95 percent) are also named in the README nearest that file. So `AGENTS.md` is mostly a second copy, in other words, of what the READMEs already say.

## 1. Question: claims the master design overturns

Each claim below is in a living doc today, and the master design decides otherwise.

1. **The harness is part of Naive.** `AGENTS.md:30` says "C are the harnesses that view them", and `AGENTS.md:133` says "C is the harnesses: the CLI, the MCP server, the plugin, the site and the workspace." Section 5 (section 2 there) puts every harness, ours included, outside the box as a mechanism that reaches the box through the router. The A to D layering names a harness as one of Naive's own layers. The CLI and the MCP server are the router's doors and stay inside. The plugin, the site and a harness are outside.
2. **The operator console is "not a harness", and Mentura is the console.** `packages/naive/src/interfaces/operator-console/README.md:9-11` says the console "is a custom workbench and not a harness" and that "Mentura is the official hosted console (EE-162)". `README.md:11` lists "Mentura's screens" as a surface, and `README.md:228` says "the platform is Mentura". Section 5, decision 1, says stage 1 is a new object-first web app inside the Naive monorepo, with Mentura's useful screens moving in over time, and that our harness is designed now and released on Torian's judgment.
3. **The harness conflict is still open.** `docs/master/MASTER_ARCHITECTURE.md:104` lists "Product boundary, EE-098 and EE-307" as an open conflict about whether Naive builds a harness competing with the labs' own. Section 5 settles it: Naive goes to market as a plugin now, designs its own harness, and releases it in three stages. That line should move from open conflicts to decided.
4. **Four layering schemes at once.** The docs use the six method layers (`AGENTS.md:63`, "Four layers (purpose, knowledge, operations, evidence) plus governance and interface"; `AGENTS.md:1514-1517`; 21 SKILL.md lines opening "Governance layer, ..." or "Evidence layer, ..."), the A to D layers (`AGENTS.md:128-158`, `README.md:196-198`) and the six stack layers (`AGENTS.md:149`, `business`, `model`, `harness`, `runtime`, `knowledge`, `tools`). The master design adds a fourth: three zones (modules, store, outside) and four parts inside (knowledge, institution, procedure, mechanism contracts, section 1 amendment 3.1). No doc names the zones or the four parts.
5. **The levels stop at activity.** `AGENTS.md:13` says each function is broken into "category, process group, process and activity", and `AGENTS.md:411` says "A task is never a step of its own." Section 1 section 4 has seven levels, 0 the venture to 6 the step, with "step" as level 6. "level 6" has no hit in any doc, and no doc names level 0.
6. **Direct feeds between elements of different functions.** `AGENTS.md:378-379` defines "Element A feeds element B of the same level ..." and says `--mermaid` "prints the feeds between functions". The same rule is in `packages/naive/src/engine/README.md:169`, `packages/naive/src/interfaces/README.md:77`, `packages/naive/src/engine/anatomy/README.md:44` and the root `README.md:9` and `README.md:74`. Section 1 rules T1 and T2 forbid any edge between boxes that are not siblings. A cross-function arrow rises to the venture boundary and descends. A feed graph can stay as a derived view, but the docs present it as the edge itself.
7. **One relationship record per function.** `packages/naive/src/records/README.md:29` and `AGENTS.md:1528-1529` say `account`, `customer`, `investor` and `supplier` "each point at it [the party]", "so each function's relationship record is a view over the one record". Section 2 replaces these per-role statuses with one relationship node kind over party and role. The library has four overlapping packages for the same ground: `investor`, `investors`, `investor-relations` and `relationships` (whose `package.json` purpose is "The named accounts, partners and investors" and whose `planned` list still holds "investor records").
8. **No stakeholder profile.** "stakeholder profile" has zero hits. The ICP is documented as its own record type in 2 docs (`icp-profile`). Section 2, question 1, merges `icp-profile` into `foundation/stakeholders/customer`.
9. **Investor relations is lender relations.** `packages/naive/src/functions/external-relationships/README.md:47` maps APQC 12.1.1 "Plan, build, and manage lender relations" to the skill `build-investor-relationships`. Section 2 says a SAFE holder is not a lender and ownership instruments belong in `governance/ownership.json`, and section 1 section 9 says 12.1.1 writing the raise breaks the compiler rule.
10. **People "of the venture".** 18 hits in 8 files say "a person of the venture" (for example `AGENTS.md:775`). Section 1 says people are never inside the box. Inside, a person is a pointer, a channel and a role. The wording should be "a person the venture names" or "a person who holds a role".
11. **Contact details.** The docs already say parties hold no contact details (`packages/naive/src/records/README.md:29`), which matches section 2, question 3. But `packages/naive/src/functions/marketing-and-sales/skills/develop-and-manage-sales-plans/SKILL.md:67` says contact details "belong in the system of record the source map names". Section 2 says they live only in the founder's own tools, reached through a connection. The skill should say that.
12. **"Venture" in what a founder reads.** The plugin's own skills say "venture" throughout: `packages/naive/src/interfaces/skills/naive-create/SKILL.md:9-16` (12 hits, "Create a venture"), `naive-setup/SKILL.md:9-15` (16 hits), `install-mentura/SKILL.md` (21 hits), `lead/SKILL.md` (20 hits). Across all SKILL.md files "venture" outnumbers "business" five to one (1,389 to 274). The UI says "business" by decision. These skills are what a founder sees in the plugin.
13. **"Box" as a slogan.** `README.md:3`, `AGENTS.md:7`, `AGENTS.md:29-32`, `packages/README.md:7`, `packages/create-venture/README.md:7` and `docs/master/MASTER_ARCHITECTURE.md:11-26` use "a venture in a box" and "the box" for the whole product. The decided term keeps "box" only for IDEF0 diagrams. Either the descriptor (EE-301) is kept as the one named exception, or it changes. This is Torian's call. I flag it and do not pick.
14. **The plugin is a footnote.** The go-to-market is the plugin now (section 3, section 5). The root `README.md` reaches "The Claude Code plugin" at line 248 of 265, after the genus, the four layers and Mentura. `AGENTS.md` mentions the plugin only as "the plugin beta" (`AGENTS.md:107`, `AGENTS.md:831-832`).
15. **Meetings have one time and one goal.** No living doc names a meeting obligation, a window, a booking, asks, offers or the pre-meeting send (section 4). Not a wrong claim, but a gap the meeting docs will need. I did not read the meeting README in full (not checked).

## 2. Delete: docs and sections made obsolete or duplicated

1. **Most of the root `AGENTS.md`.** 95 percent of the source files it names are already described in their nearest README. Sections 217 to 1402 ("The business, its phases and what is due" to "Starting, upgrading and moving a business", about 1,180 lines) restate those READMEs. Keep only what an agent needs before it opens a README: what Naive is, the box and zones, the levels, the rules, build and test, and links. Target about one page, as the AGENTS.md template in other repositories already says ("Keep it to about a page").
2. **The six method layers.** `AGENTS.md:57-68` ("The methodology it came from"), `AGENTS.md:1511-1521` ("Tooling", with "the interface layer" and "the five other layers") and the "Governance layer, ..." opening line of 21 SKILL.md files. EE-036 and the master design replace them. `packages/naive/src/records/layers/` may still organize record types, but the docs should stop calling them the architecture.
3. **"Ventures" and "three pillars".** `AGENTS.md:1523-1541` repeats the records README and still names "the three pillars" (`AGENTS.md:1527`) and "Discovery to Platform" (`AGENTS.md:1526`). The "three pillars" also appear in `human-capital/skills/role-and-candidate-authoring/SKILL.md:164` and `strategy/skills/ambition-tier/SKILL.md:117`.
4. **The repeated package boilerplate.** Nine package SKILL.md files open with the same sentence, "A venture function is a part of the venture with one accountable owner" (for example `packages/naive/library/packages/customers/skill/SKILL.md:17`). Generate it or drop it.
5. **Orphaned design citations.** 62 citations in 14 living docs point at a design's "build item N", "plan item N" or "section N" (for example `packages/naive/src/engine/README.md:134`, `:188`, `:189`, `packages/naive/src/router/orchestration/README.md:24`). Pull requests #558 and #560 deleted the designs on main, so these now point at nothing the reader can open. Replace each with the decision id, or delete it.
6. **Overlapping relationship packages.** `investor`, `investors`, `investor-relations` and `relationships` under `packages/naive/library/packages/` and their skills and playbooks. Once the relationship kind is built, one package and one README remain. Until then, the docs should say which one is current.
7. **`operator-console/README.md`.** A README for a folder with no code, describing a paused plan from 2026-05-14, now superseded by section 5's web app. Delete the folder, or replace the README with a pointer to the stage 1 web app design.
8. **The "Open conflicts" line on the product boundary** in `docs/master/MASTER_ARCHITECTURE.md:104`, once a decision record records section 5.

## 3. Simplify: a top-down outline around the box, zones and levels

One rule: each fact is written once, in the doc nearest the code that makes it true, and every doc above it only links down. The root docs say what the parts are. The READMEs say how each part works.

1. **`README.md` (for a founder and a newcomer, says "business").** What Naive does for a business, install the plugin first, then the CLI. One picture: the business and what is outside it. Links.
2. **`docs/master/MASTER_ARCHITECTURE.md` (the map, current and target apart).** It replaces the long half of `AGENTS.md` and follows the master design:
   1. The box and three zones: modules, the store with the one timeline, and outside (section 1).
   2. Inside, four parts: knowledge, institution, procedure, mechanism contracts (amendment 3.1), each linking its READMEs (`records/`, `platform/graph/`, `engine/kinds/`, `router/`, `roles/`).
   3. The levels, 0 to 6, with the rule that an arrow rises to the lowest common ancestor (T1 to T7), linking `functions/README.md` and the element graph README.
   4. Outside: the four boundary roles, source, authority, mechanism and party (section 3), linking connections, signals, identity and the judge.
   5. Relationships and stakeholder profiles (section 2), linking the party and the future relationship kind.
   6. Meetings and engagements (section 4 and section 2 section 10).
   7. Harnesses: the plugin now, our own harness and its stages (section 5), linking `interfaces/README.md`.
   8. How it is checked: the checks in step 5 below.
   9. Open conflicts and the not-built ledger, by link.
3. **`AGENTS.md` (for an agent, about one page).** The box in five sentences, the rules (never edit the store, write through the router, only a person decides, the Effect rules), build and test, and "read the README beside the code". The A to D and stack layer tables move to `scripts/README.md`, beside `layers.json` and `stack-layers.json`, which are their source.
4. **One README per element level that has code.** `packages/naive/src/functions/README.md` for the 13 functions and the levels, then each `functions/<id>/README.md`, generated in part from `function.json`, the workflows and the decision matrix, as `external-relationships/README.md` already partly is.
5. **SKILL.md files.** Plain instructions to an agent, naming routes and never file paths, saying "business" where a founder will read the words, and opening with no layer label.

## 4. Accelerate: the order to rewrite them

1. Record the decisions the docs need to cite: the master design sections as EE records (box and zones, levels to 6, element and box terms, the UI term "business", harness outside and the release stages, the relationship kind). Without ids, the docs cannot cite them under the repository's own rule. Also settle "a venture in a box" (question 13).
2. `docs/master/MASTER_ARCHITECTURE.md`: rewrite to the outline above, and close the product boundary conflict (`:104`).
3. Root `AGENTS.md`: cut to the one-page map. This is the largest deletion (about 1,180 lines) and frees every later change from editing two places. Before cutting, run `cover.py` again and move each of the 17 source files the READMEs do not yet name into its README.
4. Root `README.md`: plugin first, "business" in the prose, no layer tables.
5. The eight interface skills under `packages/naive/src/interfaces/skills/` (`naive-create`, `naive-setup`, `install-mentura` and the rest): what a founder sees in the plugin. Say "business", drop "Mentura" where the plugin is meant.
6. The feed docs: `engine/README.md:169-170`, `interfaces/README.md:77`, `engine/anatomy/README.md:44`, `lean/README.md:24`, `README.md:9`, `README.md:74`. Say a feed is a derived view, and say the boundary rule is not built.
7. The relationship docs: `records/README.md:29`, the `external-relationships` README and skills, the four library packages, the ICP docs. State the target as not built until the kind lands.
8. `interfaces/README.md` and `operator-console/README.md`: the harness is outside; the web app stages.
9. The 62 orphaned design citations in 14 files, and the 21 layer-label lines in SKILL.md files: mechanical, one pull request each.
10. The 6 SKILL.md files that say "Writes `<file>.json`": `finance/skills/exit-planning/SKILL.md:21`, `human-capital/skills/cofounder-structure/SKILL.md:20`, `marketing-and-sales/skills/publication-policy/SKILL.md:24`, `strategy/skills/board-design/SKILL.md:21`, `human-capital/skills/agent-capabilities/SKILL.md:20`, `capabilities/skills/design-coverage/SKILL.md:47` (the last two write repository or vault files, not records, so they may be fine). Name the route.
11. Meeting docs, after the section 4 build starts.

## 5. Automate: checks that keep the docs aligned

Existing checks, and what each holds today:
- `check-docs-claims.ts`: every command, flag, path and route a doc names exists, relative links resolve, and pinned claims still match their lines (`doc-claims.lock.json`).
- `check-not-built.ts`: every "not built" line has an owner in `docs/debt/not-built/` (291 entries).
- `check-route-not-path.ts`: a skill or agent doc that tells an agent to write a record file names its route. My grep found 7 "Writes `<file>.json`" lines in 6 SKILL.md files. Whether the check flags them was not checked (it could not run without `node_modules`). If it passes, its clause pattern misses "Writes `x.json`" with a capital W at the start of a line.
- `scripts/doc-inventory.ts --check-links`: links on the master page to decisions and designs.
- `.github/workflows/docs-required.yml`: a pull request that changes code updates docs or says why.

New rules that would hold the master design:
1. **A term table, checked.** Add the decided terms to `packages/naive/src/terms/ontology.json` as data: "box" allowed only inside an IDEF0 section (a heading or a mermaid block that says IDEF0), with "a venture in a box" as the one named exception if Torian keeps it; "level 6" is "step"; "venture" refused in user-facing files (the plugin skills, `README.md`, templates, CLI strings) where "business" is meant; "competing harness" refused. A checker, say `check-terms-in-docs.ts`, reads the table and the living docs, with an allowlist that may only shrink, as `effect-foundation.json` and `graph-coverage.json` do. `check-nouns.ts` already fails when a retired noun reappears; extending it to docs is the cheapest path (whether it reads docs today was not checked).
2. **No cross-function edge in prose.** Fail a doc line that says an element of one function "feeds" an element of another, unless it says the feed is a derived view. Pair it with the code check T1 from section 1, so the docs and the graph fail together.
3. **People are outside.** Refuse "person of the venture", "people inside" and "contact details" stored in a record, in docs and in schemas, with the same shrinking allowlist.
4. **AGENTS.md stays a map.** Fail when the root `AGENTS.md` passes a line budget (for example 150 lines), or when it names a source file that a README already names. `cover.py` is the rule in twenty lines.
5. **No dead design citations.** Extend `doc-inventory.ts --check-links` from the master page to every living doc: a citation of a design name, "build item" or "plan item" must resolve to a file on main or a decision id.
6. **Generated parts.** Generate each function README's tables, the package SKILL.md boilerplate, and the skills a harness sees from the capability manifest (section 3 section 5, `Skill.toFiles`), so a SKILL.md cannot claim what the code does not do. Then `check-docs-claims` has less hand-written prose to guard.
7. **Layer labels from data.** A SKILL.md that names a layer must name one that `scripts/layers.json` or the master design's zones define, so the six old names fail.

Not checked: the repository's own checkers were not run; templates and CLI output strings (also user-facing) were not counted; the five example-venture AGENTS.md files and `site/` docs were counted but not read; the meeting README was not read in full; designs under `docs/design/` were not audited, by instruction.
