# A founder answers what a process asks, and Postgres keeps it

Who: a test founder whose business is kept on Postgres. Code at `b10691641a`, on 2026-12-27. Every step went as it should.

## 1. I start the first process, and Naive asks me for what it lacks

Layers: harness, work-catalogue, rules. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process 1.1.1
Question a9rn4. Assess the external environment (1.1.1). Asked on 27 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes a9rn4 --by <you> --set statement="..." --set segment="..."
  naive process no a9rn4 --by <you>   if you do not have it yet

Question gruxv. Assess the external environment (1.1.1). Asked on 27 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes gruxv --by <you> --set who="..."
  naive process no gruxv --by <you>   if you do not have it yet

Question fr2yx. Assess the external environment (1.1.1). Asked on 27 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes fr2yx --by <you> --set name="..."
  naive process no fr2yx --by <you>   if you do not have it yet

Question uvtcb. Assess the external environment (1.1.1). Asked on 27 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes uvtcb --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no uvtcb --by <you>   if you do not have it yet
(exit 5)
```

## 2. My AI tries to answer in my place

Layers: identity. As it should be.

```
$ env NAIVE_KEY=test-key-founders-ai node packages/naive/src/interfaces/cli/naive.ts process yes gruxv --by test-founder --set 'who=TEST words of an AI'
Not answered: only a person answers a process: an assistant is signed in here for test-founder.
(exit 2)
```

## 3. Nothing of it was kept

Layers: records. As it should be.

```
$ psql <database> -c 'select type, id, person, coalesce(via, '\''nobody'\'') as spoken_for_by, n, value->>'\''who'\'' as who, value->>'\''statement'\'' as statement from version where type <> '\''request'\'' order by type, n'
type,id,person,spoken_for_by,n,who,statement
(exit 0)
```

## 4. I give another name than the one my key is for, and I am told which one it is

Layers: identity. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process yes gruxv --by 'Test Stranger' --set 'who=TEST words of a stranger'
Not answered: only a person answers a process: Test Stranger is not who is signed in here. This key is test-founder's: answer with --by test-founder.
(exit 2)
```

## 5. I answer who the customer is

Layers: harness, decisions. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process yes gruxv --by test-founder --set 'who=TEST customer: ten test people'
Your yes is recorded, test-founder.

3 questions you have seen still wait: a9rn4, fr2yx, uvtcb. naive process shows them.
(exit 5)
```

## 6. Postgres holds my answer in my name, once

Layers: records. As it should be.

```
$ psql <database> -c 'select type, id, person, coalesce(via, '\''nobody'\'') as spoken_for_by, n, value->>'\''who'\'' as who, value->>'\''statement'\'' as statement from version where type <> '\''request'\'' order by type, n'
type,id,person,spoken_for_by,n,who,statement
icp,test-customer-ten-test-people,test-founder,nobody,1,TEST customer: ten test people,
(exit 0)
```

## 7. I look at what is still open

Layers: harness, records. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process
3 questions wait on you.

Question a9rn4. Assess the external environment (1.1.1). Asked on 27 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes a9rn4 --by <you> --set statement="..." --set segment="..."
  naive process no a9rn4 --by <you>   if you do not have it yet

Question fr2yx. Assess the external environment (1.1.1). Asked on 27 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes fr2yx --by <you> --set name="..."
  naive process no fr2yx --by <you>   if you do not have it yet

Question uvtcb. Assess the external environment (1.1.1). Asked on 27 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes uvtcb --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no uvtcb --by <you>   if you do not have it yet
(exit 0)
```

## 8. I answer what the problem is, and the program dies once my answer is saved

Layers: harness, records, runs. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process yes a9rn4 --by test-founder --set 'statement=TEST problem: test people lose a day a week' --set 'segment=TEST people with one test task'   # killed once a row was there for: select 1 from version where value->>'statement' like 'TEST problem%'

```

## 9. I carry the process on, and it does not ask me again

Layers: harness, runs. As it should be.

```
$ env NAIVE_KEY=test-key-founder node packages/naive/src/interfaces/cli/naive.ts process 1.1.1
Question fr2yx. Assess the external environment (1.1.1). Asked on 27 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes fr2yx --by <you> --set name="..."
  naive process no fr2yx --by <you>   if you do not have it yet

Question uvtcb. Assess the external environment (1.1.1). Asked on 27 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes uvtcb --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no uvtcb --by <you>   if you do not have it yet

Question vswbu. Assess the external environment (1.1.1). Asked on 27 December 2026.

  This work asks an AI model, and it cannot be used. Not chosen: no model is configured.
  Set model.base_url and model.model in naive.config.json, or NAIVE_MODEL_BASE_URL and NAIVE_MODEL.
  Say yes once it is fixed, and the work goes on.

  Waiting for it: Identify competitors.

  naive process yes vswbu --by <you>
  naive process no vswbu --by <you>   to leave it for later
(exit 5)
```

## 10. Both answers are there, each saved once

Layers: records. As it should be.

```
$ psql <database> -c 'select type, id, person, coalesce(via, '\''nobody'\'') as spoken_for_by, n, value->>'\''who'\'' as who, value->>'\''statement'\'' as statement from version where type <> '\''request'\'' order by type, n'
type,id,person,spoken_for_by,n,who,statement
icp,test-customer-ten-test-people,test-founder,nobody,1,TEST customer: ten test people,
validation-problem,problem,test-founder,nobody,1,,TEST problem: test people lose a day a week
(exit 0)
```
