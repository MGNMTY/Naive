# Somebody finds out whether Naive runs their rules, and what is wrong between their records

Who: somebody who wrote rules for the records of an interview. Code at `f77fe747d6`, on 2026-12-26. Every step went as it should.

## 1. I ask whether Naive runs my rules, and which fields they read

Layers: rules. As it should be.

```
$ node packages/naive/src/engine/rules/check-rules.ts packages/naive/src/engine/rules/interview.ttl
Naive runs these rules. They read contact (said_no_at), interview (came_from, consent_at, contact, status), interview_need (interview, need, unprompted), need (narrower_than, target), outreach (contact, status).
(exit 0)
```

## 2. I check three records, each right by itself, and hear what to do about two

Layers: rules. As it should be.

```
$ sh -c 'echo '\''{"links":{"outreach.contact":"contact","interview.contact":"contact","interview.came_from":"outreach","need.narrower_than":"need","interview_need.interview":"interview","interview_need.need":"need"},"records":[{"type":"contact","id":"p-1","fields":{"said_no_at":null}},{"type":"interview","id":"i-1","fields":{"contact":"p-1","status":"held","consent_at":null}},{"type":"need","id":"n-1","fields":{"target":true}}]}'\'' > records.json
node packages/naive/src/engine/rules/check-rules.ts packages/naive/src/engine/rules/interview.ttl records.json'
Naive runs these rules. They read contact (said_no_at), interview (came_from, consent_at, contact, status), interview_need (interview, need, unprompted), need (narrower_than, target), outreach (contact, status).

2 found in 3 records.
mend  interview/i-1: It was held, and nobody agreed to being recorded. Ask them now, or keep no words of it. (held-with-consent)
note  need/n-1: This need is the target, and nobody has raised it by themselves in an interview yet. (the-target-is-shown)
(exit 1)
```

## 3. I mend the interview, and only what is good to know is left

Layers: rules. As it should be.

```
$ sh -c 'echo '\''{"links":{"outreach.contact":"contact","interview.contact":"contact","interview.came_from":"outreach","need.narrower_than":"need","interview_need.interview":"interview","interview_need.need":"need"},"records":[{"type":"contact","id":"p-1","fields":{"said_no_at":null}},{"type":"interview","id":"i-1","fields":{"contact":"p-1","status":"held","consent_at":"2026-12-02T10:00:00Z"}},{"type":"need","id":"n-1","fields":{"target":true}}]}'\'' > records.json
node packages/naive/src/engine/rules/check-rules.ts packages/naive/src/engine/rules/interview.ttl records.json'
Naive runs these rules. They read contact (said_no_at), interview (came_from, consent_at, contact, status), interview_need (interview, need, unprompted), need (narrower_than, target), outreach (contact, status).

1 found in 3 records.
note  need/n-1: This need is the target, and nobody has raised it by themselves in an interview yet. (the-target-is-shown)
(exit 0)
```

## 4. I mistype a part of a rule, which would otherwise find nothing for ever

Layers: rules. As it should be.

```
$ sh -c 'sed s/sh:minCount/sh:minCuont/ packages/naive/src/engine/rules/interview.ttl > changed.ttl
node packages/naive/src/engine/rules/check-rules.ts changed.ttl'
refused (rules Naive runs): Naive does not run these rules:
- sh:minCuont: Naive does not run this part of SHACL
(exit 1)
```

## 5. I give it a file that holds no records

Layers: rules. As it should be.

```
$ sh -c 'echo '\''[]'\'' > records.json
node packages/naive/src/engine/rules/check-rules.ts packages/naive/src/engine/rules/interview.ttl records.json'
Naive runs these rules. They read contact (said_no_at), interview (came_from, consent_at, contact, status), interview_need (interview, need, unprompted), need (narrower_than, target), outreach (contact, status).
cannot run: records.json does not hold records: Expected object
(exit 2)
```
