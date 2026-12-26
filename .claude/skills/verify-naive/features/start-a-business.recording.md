# A founder starts a business and sees where it stands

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

## 2. I look at where it stands

Layers: harness, state. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts position
magnanimity: Discovery (phase 1 of 5). Does a real problem exist, and who has it?
  ● d1-frame           Frame the idea               active (in order)
      exit checkpoint, unmet, and it unlocks strategy-intake, interviews
        ○ record strategy/goals: no record is live at strategy/goals: write it, and a person accepts it if the gate holds the draft (run strategy/1.1.1 or strategy/1.2.6 or strategy/1.3.1 or strategy/1.3.2 or strategy/1.3.3 or strategy/1.3.4 or strategy/1.3.6 or strategy/1.3.7)
        ○ record strategy/pre-registration#registered+: no pre-registration is registered yet, and a draft does not count: naive prereg show lists what there is, and naive prereg register <id> --by <you> registers one (run strategy/1.1.1 or strategy/1.1.2)
        note: Who is building it, the first goals and a registered pre-registration for the first test. The idea itself is kept in its person's own space, and this exit does not check it. The pre-registration sets the standard of proof before the evidence arrives (EE-220).
  ○ d2-customer        Customer                     not-started (in parallel, d2-understand)
  ○ d2-problem         Problem                      not-started (in parallel, d2-understand)
  ○ d2-alternatives    Alternatives                 not-started (in parallel, d2-understand)
  ○ d3-talk            Talk to customers            not-started (in order)
  ○ d4-test-interest   Test interest                not-started (in parallel, d4-experiments)
  ○ d5-decide          Decide                       not-started (the Problem-solution fit gate)

Running now: d1-frame.
Next: d1-frame exit (2 to go, unlocks strategy-intake, interviews).
Unlocked so far: nothing.
(exit 0)
```

## 3. I try to start it again, and nothing I have is written over

Layers: harness, records. As it should be.

```
$ node packages/naive/src/interfaces/cli/naive.ts new magnanimity --yes --skip-install
<folder>/magnanimity already exists and is not empty. create-venture only creates new ventures; to bring an existing project in, create one here and run naive port or naive migrate.
(exit 1)
```
