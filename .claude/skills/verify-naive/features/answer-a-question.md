# Answer what a process asks

A founder starts a process, Naive asks for what only a person knows, the founder answers, and the question goes away.

## Sub-features

- `asked`: starting process 1.1.1 on an empty business asks for the problem, the customer and an interview.
- `answered`: a yes with the fields it needs is recorded in the founder's name.
- `refused`: somebody the business does not know cannot answer.

## How to get to it (user POV)

- Type `naive process 1.1.1`.
- Type `naive process` to see every question that waits.
- At a terminal the questions are put one at a time. A play answers them by their code.

## Driving it with run-use.ts

Preconditions: none. The play makes its own business.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/answer-a-question.use.ts`. Exit 0.
- **End state.** `naive process` no longer asks for the customer, and still asks for the problem.

## Gotchas

- The code beside a question changes when what it asks changes. Keep it from the output with `keep`, and never write one into a use.
- No AI model is set up in a play, so after an answer Naive asks for one. That is the right behavior and not a failure.
