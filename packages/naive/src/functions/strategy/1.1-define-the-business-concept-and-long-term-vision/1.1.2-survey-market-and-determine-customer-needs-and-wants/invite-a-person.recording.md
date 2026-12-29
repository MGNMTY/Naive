# A founder invites a person to an interview

Who: a founder on the first day, who knows one person to interview. Code at `8c59dcfc00`, with changes not committed, on 2026-12-25. 6 of 7 steps did not go as they should.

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

## 2. I start asking customers what they need, and Naive asks me whom to invite

Layers: harness, work-catalogue, order, rules. Missing: exit 5, and it was 2; the words "invite"; no "is blocked", and it was there.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 1.1.2
strategy/1.1.2 is blocked, so it was not run: no record is live at strategy/pre-registration: write it, and a person accepts it if the gate holds the draft; strategy/1.1.1 has not been worked through: run it with naive process 1.1.1 and answer its questions, or hold a meeting on it and close it with its goal reached. Run naive blocked to see what unblocks it first.
(exit 2)
```

## 3. I look at what waits on me, and the invitation is there for my yes

Layers: harness, decisions, identity. Missing: the words "invite"; the words "naive process yes"; question, which a later step needs.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process
No process asks you anything now. Start one with naive process <id>, such as naive process 6.2.2. naive due lists what is due.
(exit 0)
```

## 4. I say yes, and my computer dies while the mail is on its way

Layers: runtime, outside-tools, own-mail. Missing: a halfway: it ended, or never got there, before it could be killed.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes '{question}' --by Founder   # killed once a row was there for: select 1 from outreach where status = 'sending'
No question {question} waits for an answer. It was answered already, or what it asks about has changed. naive process lists what is asked now.
(exit 2)
```

## 5. I carry on where it stopped, and the mail is not sent twice

Layers: harness, runtime. Missing: the words "invited"; no "is blocked", and it was there.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 1.1.2
strategy/1.1.2 is blocked, so it was not run: no record is live at strategy/pre-registration: write it, and a person accepts it if the gate holds the draft; strategy/1.1.1 has not been worked through: run it with naive process 1.1.1 and answer its questions, or hold a meeting on it and close it with its goal reached. Run naive blocked to see what unblocks it first.
(exit 2)
```

## 6. I check that one invitation is kept, and for whom

Layers: records, state. Missing: exit 0, and it was 1; the words "sent".

```
$ psql <database> -c 'select contact, channel, status from outreach where direction = '\''out'\'' and purpose = '\''invite'\'''
ERROR:  relation "outreach" does not exist
LINE 1: select contact, channel, status from outreach where directio...
                                             ^
(exit 1)
```

## 7. The test person opens the link in the invitation

Layers: screens. Missing: a page: nothing serves one; the words "Magnanimity".

```
$ open /invitation

```
