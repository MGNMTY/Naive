# Compare two months

A founder sees this month's number beside last month's, and is told which records had no date to count by.

## Sub-features

- `this-month`: the metric names the date that counts, and the figure is from this month's records (EE-600).
- `past-month`: `--on <day>` works out the month that holds that day.
- `left-out`: a record without the date is left out, and the answer says how many were.

## How to get to it (user POV)

- Give the metric a `frequency` and a `dated_by` in its `computation`.
- Type `naive metrics compute <id>`, or `naive metrics compute <id> --on 2026-11-30`.

## Driving it with run-use.ts

Preconditions: none. The play makes its own business and sets the day to 2026-12-16.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts packages/naive/test/founder/capabilities/compare-two-months.use.ts`. Exit 0.
- **End state.** 25 USD for December so far, 40 USD for November, and one bill left out of the bills due.

## Gotchas

- A month that was over before the metric's `defined_on` is refused.
