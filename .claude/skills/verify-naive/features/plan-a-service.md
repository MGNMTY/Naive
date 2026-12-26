# Plan what a service is delivered on

A founder has a service on sale and asks what it takes to deliver it. A real AI model writes the parts, code holds them to the offer and to what the business has, and the founder sends the plan back or agrees it. It works.

## Sub-features

- `drafted`: process 5.3.1 has a model name each part, and every promise of the offer has one.
- `has-already`: what the business has is named by its record. What it lacks is said to be lacking.
- `sent-back`: a no with a reason has the plan written again, and the founder reads why they are asked again.
- `agreed`: a yes says who answers for it and how much it can carry, and the missing account is asked for.

## How to get to it (user POV)

- Type `naive process 5.3.1`.
- Answer with `naive process yes <code>` or `naive process no <code> --why "..."`.

## Driving it with run-use.ts

Preconditions: the key of the model's account in `NAIVE_MODEL_KEY`. Its value is never printed. Every record is practice text.

- **Play it.** Run `run-use.ts` on `plan-a-service.use.ts` in `packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/`.
- **End state.** The plan is agreed, and one request for a video call account is open.
- **What it costs.** Two calls to `claude-sonnet-5-6`, about 3 cents at the list price of December 2026.

## Gotchas

- The model words its parts anew on every play, so the use looks for what has to hold and never for the model's own words. Whether the second plan has the person who reads the report is read in the recording.
- In the plays so far code refused no draft. That a wrong draft is refused is shown by `program-test.ts` of 5.3.1, with a scripted model.
- `naive` does not show or keep how many tokens a call took.
