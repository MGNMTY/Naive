# A founder starts with any part of the work on people

Who: a founder who wants to tell the team what a study of the people here found, and has worked out no strategy for people. Code at `1616024d0e`, with changes not committed, on 2026-12-29. Every step went as it should.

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

## 2. I ask it to tell the team what a study found, and it asks me for the study

Layers: harness, work-catalogue, order. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 7.7.8
Question pg6dk. Implement workforce analytics (7.7.8). Asked on 29 December 2026.

  The research synthesis is not written down yet, and only a person can give the first one. The work that waits goes on once validation/research-syntheses holds a study that a person approved. Its status has to be approved.

  Waiting for it: Communicate workforce analysis outcomes.

  What it needs:
    question (needed): What the research set out to answer
    findings (needed)
    conclusion (needed): What the business takes from all of it, in plain words
    status (the waiting work checks it): Where it stands in the document lifecycle; it starts draft and moves only along that lifecycle's rows

  naive process yes pg6dk --by <you> --set question="..." --set findings="..." --set conclusion="..." --set status="..."
  naive process no pg6dk --by <you>   if you do not have it yet
(exit 5)
```

## 3. I start on how the first weeks go, without finishing anything else

Layers: harness, work-catalogue, order. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 7.3.1
Question ebk8x. Manage employee onboarding (7.3.1). Asked on 29 December 2026.

  The training record is not written down yet, and only a person can give the first one.

  Waiting for it: Monitor and update employee onboarding program.

  What it needs:
    person (needed): The person of the business who was trained, its xAPI actor
    title (needed): What the training was, its xAPI object
    verb (needed): What happened, its xAPI verb
    completed_on (needed): The day it happened, its xAPI timestamp

  naive process yes ebk8x --by <you> --set person="..." --set title="..." --set verb="..." --set completed_on="..."
  naive process no ebk8x --by <you>   if you do not have it yet

Question frm95. Manage employee onboarding (7.3.1). Asked on 29 December 2026.

  The training plan is not written down yet, and only a person can give the first one.

  Waiting for it: Monitor and update employee onboarding program.

  What it needs:
    name (needed)
    needs (needed): ISO 10015 defining needs: each competency gap, who has it and what it blocks

  naive process yes frm95 --by <you> --set name="..." --set needs="..."
  naive process no frm95 --by <you>   if you do not have it yet
(exit 5)
```

## 4. I record the study, as approved

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'printf %s "$1" > record.json; shift; "$@" --input record.json --as person' sh '{"id":"test-study","question":"TEST ONLY why do people stay?","findings":[{"id":"f1","statement":"TEST ONLY finding"}],"conclusion":"TEST ONLY conclusion","status":"approved"}' node packages/naive/src/interfaces/cli/naive.ts validation/research-syntheses/test-study write
{
  "written": "validation/research-syntheses/test-study.json",
  "draft": false,
  "gate": null,
  "provenance": "b49d3b0d873022a33a7b50d3d4d126fb94fd1e00d540edc721c8e8c954ff1e14",
  "note": "written",
  "changed": {
    "record": {
      "type": "research-synthesis",
      "from": null,
      "to": null,
      "package": "validation"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "research-synthesis",
        "from": "layer off",
        "to": "held"
      }
    ]
  },
  "next": {
    "route": "evidence/[id]",
    "action": "write",
    "command": "mentura evidence/<id> write --venture magnanimity --input <file>",
    "why": "the next optional record in Validation that moves now"
  }
}
(exit 0)
```

## 5. I run it again, and the summary is written

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 7.7.8
Implement workforce analytics (7.7.8) did what it can do for now.
  Done: "Communicate workforce analysis outcomes": summary-test-study is written.
  2 later parts of this process are not in Naive yet, so nothing is asked of you there.
(exit 4)
```

## 6. I look at the summary

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts interface/artifact/summary-test-study read
{
  "id": "summary-test-study",
  "kind": "document",
  "title": "TEST ONLY why do people stay?",
  "audience": [
    "team"
  ],
  "built_at": "2026-12-29T06:07:42Z",
  "built_from": [
    {
      "record": "validation/research-syntheses/test-study"
    }
  ]
}
(exit 0)
```
