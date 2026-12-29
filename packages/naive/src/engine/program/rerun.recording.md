# A founder runs a finished process again from one of its steps

Who: a founder on the first day. Code at `b433c00367`, with changes not committed, on 2026-12-29. Every step went as it should.

## 1. I start the first process, and it asks me something

Layers: harness, work-catalogue, order. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . 1.1.1
Question crx4b. Assess the external environment (1.1.1). Asked on 29 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes crx4b --by <you> --set statement="..." --set segment="..."
  naive process no crx4b --by <you>   if you do not have it yet

Question gq7sw. Assess the external environment (1.1.1). Asked on 29 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes gq7sw --by <you> --set who="..."
  naive process no gq7sw --by <you>   if you do not have it yet

Question 6rz85. Assess the external environment (1.1.1). Asked on 29 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes 6rz85 --by <you> --set name="..."
  naive process no 6rz85 --by <you>   if you do not have it yet

Question 483mv. Assess the external environment (1.1.1). Asked on 29 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes 483mv --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no 483mv --by <you>   if you do not have it yet
(exit 5)
```

## 2. I end it there, and it says how to run it again

Layers: harness, runtime, decisions. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . end crx4b --by test-founder
Ended: Assess the external environment (1.1.1). Start it again with naive process 1.1.1, or from one of its steps with naive process rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9.
(exit 1)
```

## 3. I ask which steps it has

Layers: harness, work-catalogue. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9
Assess the external environment (1.1.1). Name the step to run it again from:
  1.1.1.1  Identify competitors, which that run did not finish
  1.1.1.2  Analyze and evaluate competition, which that run did not finish
  1.1.1.3  Identify potential product or service alternatives, which that run did not finish
  1.1.1.4  Identify economic trends, which that run did not finish
  1.1.1.5  Identify political and regulatory factors, which that run did not finish
  1.1.1.6  Identify environmental factors, which that run did not finish
  1.1.1.7  Identify social and cultural changes, which that run did not finish
  1.1.1.8  Assess new technologies, which that run did not finish
  1.1.1.9  Analyze demographics, which that run did not finish
  1.1.1.10  Evaluate intellectual property, which that run did not finish

  naive process rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9 --from <step> --by <you>
(exit 0)
```

## 4. My assistant tries to run it again in my name

Layers: identity. As it should be.

```
$ env NAIVE_KEY=test-key-founders-ai node packages/naive/src/interfaces/cli/process.ts . rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9 --from 1.1.1.2 --by test-founder
Not run again: only a person runs one again: an assistant is signed in here for test-founder.
(exit 2)
```

## 5. I name a step it has not

Layers: harness. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9 --from 1.1.1.99 --by test-founder
1.1.1 has no step 1.1.1.99. Its steps are 1.1.1.1 (Identify competitors), 1.1.1.2 (Analyze and evaluate competition), 1.1.1.3 (Identify potential product or service alternatives), 1.1.1.4 (Identify economic trends), 1.1.1.5 (Identify political and regulatory factors), 1.1.1.6 (Identify environmental factors), 1.1.1.7 (Identify social and cultural changes), 1.1.1.8 (Assess new technologies), 1.1.1.9 (Analyze demographics), 1.1.1.10 (Evaluate intellectual property).
(exit 2)
```

## 6. I run it again from one of its steps, and my computer dies on the way

Layers: runtime, records. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9 --from 1.1.1.2 --by test-founder   # killed once a row was there for: select 1 from run where rerun is not null

```

## 7. What is left is an open run that says it is a rerun

Layers: records, state. As it should be.

```
$ psql <database> -c 'select name, rerun ->> '\''step'\'' as step, rerun ->> '\''by'\'' as by, closed is null as open from run where rerun is not null'
name,step,by,open
1.1.1#,1.1.1.2,test-founder,t
(exit 0)
```

## 8. I start the process as I always do, and it goes on and asks me again

Layers: harness, runtime. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . 1.1.1
Question n4gwm. Assess the external environment (1.1.1). Asked on 29 December 2026.

  The problem is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends.

  What it needs:
    statement (needed): The problem in the words of the people who have it
    segment (needed): Who has it, specifically enough to find them

  naive process yes n4gwm --by <you> --set statement="..." --set segment="..."
  naive process no n4gwm --by <you>   if you do not have it yet

Question 2ah7y. Assess the external environment (1.1.1). Asked on 29 December 2026.

  The customer is not written down yet, and only a person can give the first one.

  Waiting for it: Identify competitors; Identify economic trends; Identify political and regulatory factors.

  What it needs:
    who (needed): Who they are, specifically enough to find ten of them

  naive process yes 2ah7y --by <you> --set who="..."
  naive process no 2ah7y --by <you>   if you do not have it yet

Question d43d6. Assess the external environment (1.1.1). Asked on 29 December 2026.

  The industry is not written down yet, and only a person can give the first one.

  Waiting for it: Analyze and evaluate competition; Identify economic trends; Identify political and regulatory factors; Assess new technologies; Evaluate intellectual property.

  What it needs:
    name (needed)

  naive process yes d43d6 --by <you> --set name="..."
  naive process no d43d6 --by <you>   if you do not have it yet

Question nxbb9. Assess the external environment (1.1.1). Asked on 29 December 2026.

  A customer interview is not written down yet, and only a person can give the first one.

  Waiting for it: Identify potential product or service alternatives.

  What it needs:
    person (needed): An anonymised reference (p-07), never a name or contact detail; the key to the real person stays in a _private record
    icp (needed): The ideal customer profile id (strategy/icp/<id>.json) this person fits
    consent (needed)
    transcript (needed): The raw source the transcript lives in

  naive process yes nxbb9 --by <you> --set person="..." --set icp="..." --set consent="..." --set transcript="..."
  naive process no nxbb9 --by <you>   if you do not have it yet
(exit 5)
```

## 9. I ask for the same once more while that one is open

Layers: runtime. As it should be.

```
$ node packages/naive/src/interfaces/cli/process.ts . rerun cbdfc5f6-31e7-4ecf-a48e-8617978411b9 --from 1.1.1.2 --by test-founder
1.1.1 is under way already, so nothing was run again. Start it to go on with it, and answer or end what it asks, before you run it again.
(exit 2)
```

## 10. There are two runs: the first is over as it was, and the second is the rerun

Layers: records. As it should be.

```
$ psql <database> -c 'select closed is null as open, ended ->> '\''outcome'\'' as ended, rerun ->> '\''from'\'' = '\''cbdfc5f6-31e7-4ecf-a48e-8617978411b9'\'' as runs_the_first_again from run order by opened'
open,ended,runs_the_first_again
f,failed,
t,,t
(exit 0)
```
