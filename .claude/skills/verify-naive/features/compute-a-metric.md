# Compute a metric

A founder picks how a number is worked out, and Naive does the arithmetic from their records.

## Sub-features

- `picked`: the metric names count, sum, average or share, and the field to read (EE-600).
- `kept`: the figure is kept as a reading, with how many records it rests on.
- `refused`: a metric that names no way, or bills in two currencies, get no figure and a sentence that says why.

## How to get to it (user POV)

- Pipe the metric into `naive capabilities/metrics/<id> write --input - --as person --by <name>`.
- Type `naive metrics compute <id>`.

## Driving it with run-use.ts

Preconditions: none. The play makes its own business.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts packages/naive/test/founder/capabilities/compute-a-metric.use.ts`. Exit 0.
- **End state.** One reading of 0.3 USD from two bills, and none after a bill in euros arrived.

## Gotchas

- The sum is over every record of the source, because this metric names no date. [Compare two months](./compare-two-months.md) plays one that does.
