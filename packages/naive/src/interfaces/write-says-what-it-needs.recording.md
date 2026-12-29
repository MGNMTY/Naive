# The command that writes a record says which fields it needs, so nobody has to read a schema

Who: a founder who wants to write down a stock item. Code at `0722e57c13`, on 2026-12-28. Every step went as it should.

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

## 2. I type the command with no file, and it tells me what the file must hold

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts supply-chain/items/test-part write
supply-chain/items/test-part is written from a file that holds the whole record as JSON:
  naive supply-chain/items/test-part write --input <file.json> --as person
The record must have:
  id: test-part
  name: text
  kind: one of part, material, packaging, work-in-progress, finished-good, consumable
  unit: text. The unit of measure, such as each, kg or carton
It may also have: venture, status, sku, gtin, product, on_hand, committed, locations, reorder_point, hazardous, hazard_class, supplier, counted_on, updated
--input - reads it from what you type or pipe in. Without --as person it is an agent's write, which may wait for your yes.
(exit 2)
```

## 3. I write the file it described, and the item is kept

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'printf %s "$1" > item.json; shift; "$@"' sh '{"id":"test-part","name":"TEST part","kind":"part","unit":"TEST"}' node packages/naive/src/interfaces/cli/naive.ts supply-chain/items/test-part write --input item.json --as person
{
  "written": "supply-chain/items/test-part.json",
  "draft": false,
  "gate": null,
  "provenance": "fbfa771cf1d946aa5081777f409200a70f5a028a825287b24d0fe9531fd66512",
  "note": "written",
  "changed": {
    "record": {
      "type": "inventory-item",
      "from": null,
      "to": null,
      "package": "supply-chain"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "inventory-item",
        "from": "layer off",
        "to": "held"
      }
    ]
  },
  "next": {
    "route": "governance/decisions",
    "action": "decide",
    "who": "a person",
    "command": "mentura decide product-exists --venture magnanimity --by <your name>",
    "why": "Does a product already exist (in use, for sale, a prototype or a pilot), or is the venture still an idea?"
  }
}
(exit 0)
```

## 4. I read it back

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts supply-chain/items/test-part read
{
  "id": "test-part",
  "name": "TEST part",
  "kind": "part",
  "unit": "TEST"
}
(exit 0)
```

## 5. I ask the same of a bill of materials, and it says what each line must have

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts supply-chain/bills-of-materials/test-bill write
supply-chain/bills-of-materials/test-bill is written from a file that holds the whole record as JSON:
  naive supply-chain/bills-of-materials/test-bill write --input <file.json> --as person
The record must have:
  id: test-bill
  product: text. The product id it builds
  lines: a list of at least 1, each a group with item (text), quantity (a number)
It may also have: venture, status, revision, makes, assembly_minutes, unit_cost, effective_from, approved_by, supersedes, note, updated
--input - reads it from what you type or pipe in. Without --as person it is an agent's write, which may wait for your yes.
(exit 2)
```
