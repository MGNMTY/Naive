# A founder answers what a process asks

Who: a founder on the first day. Code at `8c59dcfc00`, with changes not committed, on 2026-12-25. Every step went as it should.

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

## 2. I start the first process, and Naive asks me for what it lacks

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 1.1.1
Question 56tm6. Assess the external environment (1.1.1). Asked on 25 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes 56tm6 --by <you> --set statement="..." --set segment="..."
  naive process no 56tm6 --by <you>   if you do not have it yet

Question vy7y5. Assess the external environment (1.1.1). Asked on 25 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes vy7y5 --by <you> --set who="..."
  naive process no vy7y5 --by <you>   if you do not have it yet

Question hx6af. Assess the external environment (1.1.1). Asked on 25 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes hx6af --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no hx6af --by <you>   if you do not have it yet
(exit 5)
```

## 3. Somebody the business does not know tries to answer

Layers: identity. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes vy7y5 --by 'Test Stranger' --set 'who=TEST customer'
Not answered: only a person answers a process: Test Stranger is nobody this business knows. It knows Founder.
(exit 2)
```

## 4. I answer who the customer is

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes vy7y5 --by Founder --set 'who=TEST customer: ten test people'
Your yes is recorded, Founder.

Question 63jzv. Assess the external environment (1.1.1). Asked on 25 December 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Identify political and regulatory factors.

  naive process yes 63jzv --by <you>
  naive process no 63jzv --by <you>   to leave it for later

2 questions you have seen still wait: 56tm6, hx6af. naive process shows them.
(exit 5)
```

## 5. I look again: the customer is no longer asked for, and the problem still is

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process
3 questions wait on you.

Question 56tm6. Assess the external environment (1.1.1). Asked on 25 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes 56tm6 --by <you> --set statement="..." --set segment="..."
  naive process no 56tm6 --by <you>   if you do not have it yet

Question hx6af. Assess the external environment (1.1.1). Asked on 25 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes hx6af --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no hx6af --by <you>   if you do not have it yet

Question 63jzv. Assess the external environment (1.1.1). Asked on 25 December 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Identify political and regulatory factors.

  naive process yes 63jzv --by <you>
  naive process no 63jzv --by <you>   to leave it for later
(exit 0)
```
