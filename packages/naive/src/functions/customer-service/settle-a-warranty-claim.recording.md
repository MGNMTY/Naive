# A warranty claim goes from the customer's message to its last check, and nothing about it is made up

Who: a founder whose customer has a broken kettle. Code at `e7241c7a00`, with changes not committed, on 2026-12-29. Every step went as it should.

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

## 2. I write down what the customer sent

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"kettle","opened":"2026-11-20T09:00:00Z","channel":"email","kind":"problem","customer":"test-customer","product":"test-kettle","summary":"TEST The lid does not close.","reason":"warranty","status":"open"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts support/cases/kettle write --input ../record.json --as person
{
  "written": "support/cases/kettle.json",
  "draft": false,
  "gate": null,
  "provenance": "c24545f4ca532f3bc58edd4c4e3f6460383f5308af1d5b7747323682c8f123a6",
  "note": "written",
  "changed": {
    "record": {
      "type": "support-case",
      "from": null,
      "to": null,
      "package": "support"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "support-case",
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

## 3. I start the claim, and Naive asks what the customer said went wrong

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 6.3.2
Question bhvhb. Process warranty claims (6.3.2). Asked on 29 December 2026.

  What did the customer say went wrong? Say yes once you know, and give in failed_on the day the fault was found, and in asks_for what they want: repair, replacement, refund or credit. Give what else you know: in failed_part the part that failed, in proof what they sent, and in registration the unit when several are registered. Leave out what you do not know. Say no if you have not heard from them yet, and you are asked again.
  Typed at the terminal, failed_part is {"name":"the part","number":"its part number"} and proof is {"sent":["photo.jpg"]}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. They have registered no such unit.

  With a yes you may fill in:
    failed_on (needed)
    asks_for (needed): one of repair, replacement, refund, credit
    failed_part
    proof
    registration

  naive process yes bhvhb --by <you> --set failed_on="..." --set asks_for="..."
  naive process no bhvhb --by <you>
(exit 5)
```

## 4. I say when it broke, what they want and which part failed

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes bhvhb --by Founder --set failed_on=2026-11-18 --set asks_for=repair --set 'failed_part={"name":"TEST hinge"}'
Your yes is recorded, Founder.

Question vb37v. Process warranty claims (6.3.2). Asked on 29 December 2026.

  Does a warranty cover this? Look at what the warranty says and at the dates, then say yes and give in cover what you found: covered is yes, no or unsure, term is the words of the warranty it rests on, and why is your reason. Leave out term only when no words of a warranty speak of it. This is what you found, and the claim is decided later. Say no if nobody has looked yet, and you are asked again.
  Typed at the terminal, cover is {"covered":"yes","term":"Parts are covered for two years","why":"It failed after seven months"}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. The part that failed is TEST hinge, and the fault was found on 2026-11-18. No record says when it was bought, so ask for proof. They sent no proof.

  With a yes you may fill in:
    cover (needed)

  naive process yes vb37v --by <you> --set cover="..."
  naive process no vb37v --by <you>
(exit 5)
```

## 5. I say that the warranty covers it, and why

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes vb37v --by Founder --set 'cover={"covered":"yes","term":"TEST two years on parts","why":"TEST It failed in the first year"}'
Your yes is recorded, Founder.

Question trcbp. Process warranty claims (6.3.2). Asked on 29 December 2026.

  What did the examination find? Say yes once somebody has looked into it, and give in investigation what they found: found is what is wrong and what caused it, by is who looked, and shown_by names what shows it, such as a report or a photo. You may leave out by and shown_by when you do not know them. Say no if nobody has looked yet, and you are asked again.
  Typed at the terminal, investigation is {"by":"who-looked","found":"The weld broke under normal use","shown_by":["report.pdf"]}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. The part that failed is TEST hinge, and the fault was found on 2026-11-18. A warranty covers it: TEST It failed in the first year.

  With a yes you may fill in:
    investigation (needed)

  naive process yes trcbp --by <you> --set investigation="..."
  naive process no trcbp --by <you>
(exit 5)
```

## 6. I say what I found when I looked at it

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes trcbp --by Founder --set 'investigation={"by":"founder","found":"TEST The hinge was cast badly"}'
Your yes is recorded, Founder.

Question np5cr. Process warranty claims (6.3.2). Asked on 29 December 2026.

  Who answers for this fault? Say yes once you know, and give in responsible who it is: who is business, supplier, carrier or customer, and why is your reason. When it is a supplier, supplier is the id of one of the suppliers shown here. Say no if it is not clear yet, and you are asked again.
  Typed at the terminal, responsible is {"who":"supplier","supplier":"supplier-id","why":"The part was faulty when it arrived"}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. The part that failed is TEST hinge, and the fault was found on 2026-11-18. The examination found: TEST The hinge was cast badly. The business has no supplier on record.

  With a yes you may fill in:
    responsible (needed)

  naive process yes np5cr --by <you> --set responsible="..."
  naive process no np5cr --by <you>
(exit 5)
```

## 7. I name somebody Naive cannot place, and it says who it can be

Layers: rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes np5cr --by Founder --set 'responsible={"who":"us","why":"TEST We chose the hinge"}'
Not answered: responsible cannot be {"who":"us","why":"TEST We chose the hinge"}: "us" is not one of ["business","supplier","carrier","customer"]
(exit 2)
```

## 8. I say that the business answers for it

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes np5cr --by Founder --set 'responsible={"who":"business","why":"TEST We chose the hinge"}'
Your yes is recorded, Founder.

Question ycd3p. Process warranty claims (6.3.2). Asked on 29 December 2026.

  How much may the work on this claim cost? Say yes to agree to a sum, and give in approved_up_to the most it may cost. Give in remedy what the customer gets, when you know: what is repair, replacement, refund or credit, and meanwhile is what they get until it is done, such as a loan unit. Leave out remedy if it is not settled. Say no if you do not agree to a sum yet, and you are asked again.
  Typed at the terminal, approved_up_to is {"amount":40,"currency":"USD"} and remedy is {"what":"repair","meanwhile":"a loan unit"}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. They ask for a repair. The part that failed is TEST hinge, and the fault was found on 2026-11-18. The examination found: TEST The hinge was cast badly. The business answers for it: TEST We chose the hinge.

  With a yes you may fill in:
    approved_up_to (needed)
    remedy

  naive process yes ycd3p --by <you> --set approved_up_to="..."
  naive process no ycd3p --by <you>
(exit 5)
```

## 9. I agree to 40 dollars, and Naive holds the decision back until the case says why the kettle failed

Layers: harness, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes ycd3p --by Founder --set 'approved_up_to={"amount":40,"currency":"USD"}' --set 'remedy={"what":"repair"}'
Your yes is recorded, Founder.
Process warranty claims (6.3.2) did what it can do for now.
  Done: "Receive warranty claim": no claim is left to ask about here.
  Done: "Validate warranty claim": no claim is left to ask about here.
  Done: "Investigate warranty issues": no claim is left to ask about here.
  Done: "Determine responsible party": no claim is left to ask about here.
  Done: "Manage pre-authorizations": no claim is left to ask about here.
  It needs this first: a claim under a warranty says why the product failed.
  Held back: Approve or reject warranty claim.
  It needs this first: the answer to a claim has gone out.
  Held back: Notify originator of approve/reject decision.
  It needs this first: an approved claim names an amount.
  Held back: Authorize payment.
  It needs this first: somebody decided it, which claim-kettle does not have yet.
  Held back: Close claim.
  It needs this first: it says what was done, which claim-kettle does not have yet.
  Held back: Reconcile warranty transaction disposition.
(exit 4)
```

## 10. I write the cause on the case

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"kettle","opened":"2026-11-20T09:00:00Z","channel":"email","kind":"problem","customer":"test-customer","product":"test-kettle","summary":"TEST The lid does not close.","reason":"warranty","status":"open","root_cause":"TEST The hinge was cast badly"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts support/cases/kettle write --input ../record.json --as person
{
  "written": "support/cases/kettle.json",
  "draft": false,
  "gate": null,
  "provenance": "6ba8c208f2e354fa779efe4c14a5d94a39550fc8411ef6e4c7c6df814aa0ec90",
  "note": "written",
  "changed": {
    "record": {
      "type": "support-case",
      "from": null,
      "to": null,
      "package": "support"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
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

## 11. I go on, and Naive leaves the decision on the claim to me

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 6.3.2
Process warranty claims (6.3.2) did what it can do for now.
  Done: "Receive warranty claim": no claim is left to ask about here.
  Done: "Validate warranty claim": no claim is left to ask about here.
  Done: "Investigate warranty issues": no claim is left to ask about here.
  Done: "Determine responsible party": no claim is left to ask about here.
  Done: "Manage pre-authorizations": no claim is left to ask about here.
  Done: "Approve or reject warranty claim": warranty-claim-kettle stands.
  It needs this first: the answer to a claim has gone out.
  Held back: Notify originator of approve/reject decision.
  It needs this first: an approved claim names an amount.
  Held back: Authorize payment.
  It needs this first: somebody decided it, which claim-kettle does not have yet.
  Held back: Close claim.
  It needs this first: it says what was done, which claim-kettle does not have yet.
  Held back: Reconcile warranty transaction disposition.
(exit 4)
```

## 12. I approve the claim

Layers: decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decide warranty-claim-kettle --by Founder --answer approve --confirm warranty-claim-kettle
{
  "decided": "warranty-claim-kettle",
  "wording": "own",
  "phase": "discovery",
  "provenance": "fadf86be9a5040de67376e170b312d0289b3170224a781bab2282c6c1d4b49f7",
  "unlocks": [],
  "reasons": 2,
  "cites": [
    "support/cases/kettle.json"
  ]
}
(exit 0)
```

## 13. I write down that I told the customer

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"letter-kettle","kind":"document","title":"TEST answer","built_from":[{"record":"decisions/warranty-claim-kettle.decision.json"},{"record":"support/cases/kettle.json"}],"built_at":"2026-12-01T10:00:00Z","published":true}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts interface/artifact/letter-kettle write --input ../record.json --as person
{
  "written": "artifacts/letter-kettle.json",
  "draft": false,
  "gate": null,
  "provenance": "ee88ba2492c8acddb6069efd3d17ad19d12f1d9b11e9346f39062d88c0e84a11",
  "note": "written",
  "changed": {
    "record": {
      "type": "artifact",
      "from": null,
      "to": null,
      "package": null
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "artifact",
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

## 14. I go on, and Naive asks whether it was settled

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 6.3.2
Question yrzqq. Process warranty claims (6.3.2). Asked on 29 December 2026.

  Was this claim settled with the customer? Say yes once it was, and give in done what was done and on what day: what is repaired, replaced, refunded or credited. Give in cost what the parts and the labour cost, when you know it. Money paid to the customer is not part of the cost. Say no if it is not done yet, and you are asked again.
  Typed at the terminal, done is {"what":"repaired","on":"2026-12-01"} and cost is {"amount":35,"currency":"USD"}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. The claim was approved. The customer is to get a repair. The work may cost up to 40 USD.

  With a yes you may fill in:
    done (needed)
    cost

  naive process yes yrzqq --by <you> --set done="..."
  naive process no yrzqq --by <you>
(exit 5)
```

## 15. I say that I repaired it, and what it cost

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes yrzqq --by Founder --set 'done={"what":"repaired","on":"2026-12-01"}' --set 'cost={"amount":35,"currency":"USD"}'
Your yes is recorded, Founder.
Done: Process warranty claims (6.3.2).
  It wrote:
  - interaction warranty-answer-kettle-1 (customers/interactions/warranty-answer-kettle-1)
  - warranty claim claim-kettle (support/warranty-claims/claim-kettle)
(exit 0)
```

## 16. I look: the claim is still open, because no bill is on record to hold it against

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts support/warranty-claims/claim-kettle read --as person
{
  "id": "claim-kettle",
  "status": "open",
  "case": "kettle",
  "failed_on": "2026-11-18",
  "asks_for": "repair",
  "failed_part": {
    "name": "TEST hinge"
  },
  "cover": {
    "covered": "yes",
    "term": "TEST two years on parts",
    "why": "TEST It failed in the first year"
  },
  "investigation": {
    "by": "founder",
    "found": "TEST The hinge was cast badly"
  },
  "responsible": {
    "who": "business",
    "why": "TEST We chose the hinge"
  },
  "approved_up_to": {
    "amount": 40,
    "currency": "USD"
  },
  "remedy": {
    "what": "repair"
  },
  "decision": "warranty-claim-kettle",
  "done": {
    "what": "repaired",
    "on": "2026-12-01"
  },
  "cost": {
    "amount": 35,
    "currency": "USD"
  }
}
(exit 0)
```

## 17. I record what the hinge cost

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > record.json; shift; exec "$@"' sh '{"id":"test-hinge","vendor":"TEST parts shop","purpose":"TEST a hinge","amount":35,"currency":"USD","cadence":"one-time","account":"test-account","function":"customer-service","status":"active"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts finance/spend/test-hinge write --input ../record.json --as person
{
  "written": "finance/spend/test-hinge.json",
  "draft": false,
  "gate": "spend-register-upkeep",
  "provenance": "488bbb7156afdfbb7d8b8206c17cfe11559e891cf0e768801175211667c54503",
  "note": "written",
  "changed": {
    "record": {
      "type": "spend-register",
      "from": null,
      "to": null,
      "package": "finance"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "spend-register",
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

## 18. I go on, and Naive asks whether the claim matches its records

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 6.3.2
Question rppnk. Process warranty claims (6.3.2). Asked on 29 December 2026.

  Does this claim match its records? Compare what was done and what it cost with what was agreed and with your bills. Say yes with nothing else when all of it matches, and the claim is finished. When something does not match, say yes and give in checked what differs, who follows it up in by, and the day in on. The claim then stays open. Say no if nobody has looked yet, and you are asked again.
  Typed at the terminal, checked is {"on":"2026-12-01","by":"who-follows-up","differs":"The bill for the part is missing"}.

  Warranty claim claim-kettle
    Customer test-customer claims on test-kettle: TEST The lid does not close. It was approved. It was repaired on 2026-12-01. The work cost 35 USD. It was allowed to cost up to 40 USD.

  With a yes you may fill in:
    checked

  naive process yes rppnk --by <you>
  naive process no rppnk --by <you>
(exit 5)
```

## 19. I say that it does

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes rppnk --by Founder
Your yes is recorded, Founder.
Done: Process warranty claims (6.3.2).
  It wrote:
  - warranty claim claim-kettle (support/warranty-claims/claim-kettle)
(exit 0)
```

## 20. I look again: the claim is finished

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts support/warranty-claims/claim-kettle read --as person
{
  "id": "claim-kettle",
  "status": "resolved",
  "case": "kettle",
  "failed_on": "2026-11-18",
  "asks_for": "repair",
  "failed_part": {
    "name": "TEST hinge"
  },
  "cover": {
    "covered": "yes",
    "term": "TEST two years on parts",
    "why": "TEST It failed in the first year"
  },
  "investigation": {
    "by": "founder",
    "found": "TEST The hinge was cast badly"
  },
  "responsible": {
    "who": "business",
    "why": "TEST We chose the hinge"
  },
  "approved_up_to": {
    "amount": 40,
    "currency": "USD"
  },
  "remedy": {
    "what": "repair"
  },
  "decision": "warranty-claim-kettle",
  "done": {
    "what": "repaired",
    "on": "2026-12-01"
  },
  "cost": {
    "amount": 35,
    "currency": "USD"
  },
  "checked": {
    "on": "2026-12-29",
    "by": "Founder"
  }
}
(exit 0)
```
