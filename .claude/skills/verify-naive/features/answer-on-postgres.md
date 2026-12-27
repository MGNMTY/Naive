# Answer what a process asks, with the records on Postgres

The same as [answering a question](./answer-a-question.md), for a business whose records are on Postgres and not in a folder.

## Sub-features

- `asked`: starting process 1.1.1 asks for the problem and the customer, from an empty folder.
- `refused`: the founder's AI cannot answer in their place, and another name than the key's is refused. Nothing is kept.
- `answered`: a yes is one row in the founder's name.
- `cut off`: an answer whose program dies once it is saved is there afterwards, once, and is not asked for again.

## How to get to it (user POV)

- Set `NAIVE_DATABASE_URL` and `NAIVE_KEY`, then type `naive process 1.1.1`.
- `--by` takes the id of the person the key belongs to.

## Driving it with run-use.ts

Preconditions: Postgres and `psql` are installed. The play starts its own Postgres and puts the business and its founder's two keys on it, because signing up on Postgres is left out of this feature.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/answer-on-postgres.use.ts`. Exit 0.
- **End state.** Two rows, one for each answer, both by the founder.

## Gotchas

- No AI model is set up in a play, so nothing here shows what a model writes.
