# Put a service live and run it

A founder writes down what they sell and what they deliver it on, tries it, puts it live, and runs it for a customer. When something came late, Naive asks for the customer to be told. It works.

## Sub-features

- `tried-first`: process 5.3.2 asks for a try on a test case, and takes no try with nothing to show for it.
- `put-live`: only a person's yes puts it live, and the yes is kept as a decision of its own.
- `when`: the order does not say when a session starts, so process 5.3.3 raises that as a decision.
- `held`: when its day is over, the founder is asked whether the session was held.
- `came-late`: process 5.3.4 holds what was delivered against what was promised, and asks for the customer to be told, once.

## How to get to it (user POV)

- Type `naive process 5.3.2`, `naive process 5.3.3` or `naive process 5.3.4`.
- Answer when a session starts with `naive decide`.

## Driving it with run-use.ts

Preconditions: none. Every record is practice text.

- **Play it.** The use and its recording are in `packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/`. Run `run-use.ts` on `run-a-service.use.ts` there.
- **End state.** The system is live, one session is done, and one request to tell the customer is open.

## Gotchas

- After it raises the question about the start, `naive process 5.3.3` prints that there is nothing to do. The question is in `naive decisions`.
- Planning the system itself (process 5.3.1) needs an AI model, so this play writes the plan down as a person. [Plan what a service is delivered on](./plan-a-service.md) plays it with a real one.
- An answer that was not taken comes back under a new code.
- When two processes lack the same record, `naive process` lists one question, and the code the other process shows is refused.
