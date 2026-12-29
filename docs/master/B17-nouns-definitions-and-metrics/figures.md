# How a metric's figure is worked out

A page of [Nouns, definitions and metrics](./README.md). It says how code gets one number out of the records, and which records a period holds.

## The figure

**How a figure is worked out** is the metric's own pick, in its `computation` (EE-626): `count` (how many records), `sum` (one field added up), `average` (that sum over how many records) or `share` (how many of every 100 records match).
`which` keeps only the records whose field holds a named value.
The arithmetic is [`metric-figure.ts`](../../../packages/naive/src/engine/metric-figure.ts), and `naive metrics compute <metric>` runs it and keeps the reading.
A record without the number, two currencies, or no record to average gives no figure, and the refusal names why.
A reading says how it was worked out, and a metric that changes its pick without a new `defined_on` gets no figure.

## The period

**The period a figure covers** (EE-627).
A metric that covers one names the date that puts a record in it, `dated_by`, because many records hold more than one.
The period is the calendar day, week (from Monday), month, quarter or year of the metric's `frequency`, in the business's own time zone.
A record without that date is left out, and the reading says how many were (`undated`).
There is no figure when no record holds the date, or when the period was over before the definition took force.
`naive metrics compute <metric> --on <day>` asks for the period that holds a day, and its reading is dated the period's last day so far.
A metric that names no date covers every record.
The arithmetic is [`metric-period.ts`](../../../packages/naive/src/engine/metric-period.ts).
