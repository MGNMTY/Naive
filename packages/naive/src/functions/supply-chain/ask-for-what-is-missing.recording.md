# A founder is asked for what Supply Chain lacks

Who: a founder who makes a product and starts on how it is made, stored and delivered. Code at `5a10122e31`, with changes not committed, on 2026-12-28. Every step went as it should.

## 1. I start my business

Layers: harness, records. As it should be.

```
$ node packages/naive/src/interfaces/cli/naive.ts new magnanimity --yes --skip-install
Creating a new software startup in <folder>/magnanimity, with Founder as its founder, wearing every hat.


Success! Created magnanimity at <folder>/magnanimity
Workspace: Naive workspace at <folder> (naive-workspace.json), clock in UTC
Git: initialized, with a first commit
Legal documents: none connected yet. Point Naive at them later with --source legal=google-drive:<folder> (or docusign, local-folder), and draft the founder agreement with the founding-agreement kit.

Inside that directory, you can run:

  npm run dev
    Opens the board at http://127.0.0.1:4331 and checks each record as you save it.

  npm run check
    Runs every check that applies to the venture.

  npm run build
    Checks every package and writes a release.

We suggest that you begin by typing:

  cd magnanimity
  npm run dev
(exit 0)
```

## 2. I start on how my products are made, and it looks for a product with a bill of materials

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 4.1.1
Develop production and materials strategies (4.1.1) did what it can do for now.
  Done: "Define standard operating procedures": it raised nothing, because the business has no bill of materials yet that it can use.
  8 later parts of this process are not in Naive yet, so nothing is asked of you there.
(exit 4)
```

## 3. I go on to how lots are numbered

Layers: harness, work-catalogue, order. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 4.3.4
Maintain production records and manage lot traceability (4.3.4) did what it can do for now.
  Done: "Determine lot numbering system": it raised nothing, because the business has no inventory item yet that it can use.
  One later part of this process is not in Naive yet, so nothing is asked of you there.
(exit 4)
```
