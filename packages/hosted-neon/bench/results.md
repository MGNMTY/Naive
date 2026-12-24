# One database for each business, or one shared

Measured 2026-12-24 with [`one-or-many.ts`](./one-or-many.ts) on a machine with 4 cores, Node 24.24.0 and Postgres 16 set to 112 connections, the number Neon's smallest size allows. The businesses are generated load. The database ran on the same machine, so Neon adds the network's time to every question. The numbers are the middle one, with the lowest and highest.

## Recommendation

One shared database, with the business on every row, as [the tables](../../naive/src/store/postgres/tables.sql) already have it. Reading is as fast either way. A database each runs out of connections at about 100 businesses for each copy that keeps one open. Give a business a Neon project of its own only when it asks to be apart. The move takes seconds.

## Runs

```
reads: 4 cores, load 0.7, Node v24.24.0, Postgres of 112 connections
making 1000 databases: 28 s; an empty business takes 8.7 MB as a database; 1,000 shared take 184.8 MB together
shared by 1                    read a type of 20: 38.6 ms (26.8 to 47.9, 60 runs); shaken: 2.7 ms (1.7 to 5.2, 60 runs)
shared by 100                  read a type of 20: 39.4 ms (28.5 to 54.6, 60 runs); shaken: 2.8 ms (1.9 to 4.2, 60 runs)
shared by 1000                 read a type of 20: 37.1 ms (24.3 to 47.0, 60 runs); shaken: 2.7 ms (1.8 to 6.8, 60 runs)
own database, 1000 of them     read a type of 20: 38.5 ms (26.5 to 46.4, 60 runs); shaken: 2.8 ms (1.7 to 3.9, 60 runs)
one copy that answered 1,000 businesses holds 5 connections when they share a database
with a database each and one kept connection: 108 of 1000 businesses connected, 27 refused before it gave up
opening a connection for one question instead: 6.0 ms (3.2 to 8.3, 40 runs)
changing a table: 6 ms once; 2.8 s over 1000 databases

large: 4 cores, load 1.4, Node v24.24.0, Postgres of 112 connections
20000 versions, shared with 1,001 others read a type of 2000: 3435.2 ms (3073.9 to 3626.5, 5 runs); the same in one query: 1394.0 ms (1175.9 to 2020.8, 5 runs); shaken: 2.7 ms (1.9 to 4.2, 60 runs)
20000 versions, own database             read a type of 2000: 3196.2 ms (2946.7 to 3265.9, 5 runs); the same in one query: 1401.7 ms (1116.3 to 1567.1, 5 runs); shaken: 2.4 ms (1.7 to 4.4, 60 runs)

large: 4 cores, load 1.1, Node v24.24.0, Postgres of 112 connections
200000 versions, shared with 1,001 others read a type of 20000: 32868.0 ms (32868.0 to 32868.0, 1 runs); the same in one query: 16814.2 ms (16814.2 to 16814.2, 1 runs); shaken: 2.6 ms (1.9 to 12.6, 60 runs)
200000 versions, own database             read a type of 20000: 32703.5 ms (32703.5 to 32703.5, 1 runs); the same in one query: 15442.0 ms (15442.0 to 15442.0, 1 runs); shaken: 2.5 ms (1.8 to 6.3, 60 runs)
a small business beside them reads a type of 20: 28.2 ms (22.9 to 42.8, 60 runs)

move: 4 cores, load 0.9, Node v24.24.0, Postgres of 112 connections
200 versions: moved out of the shared database in 510 ms, a database of its own dumped and restored in 306 ms; deleted from the shared one in 27 ms, its own database dropped in 350 ms
20000 versions: moved out of the shared database in 1461 ms, a database of its own dumped and restored in 741 ms; deleted from the shared one in 578 ms, its own database dropped in 87 ms
200000 versions: moved out of the shared database in 7880 ms, a database of its own dumped and restored in 3763 ms; deleted from the shared one in 7423 ms, its own database dropped in 269 ms
```

The 200,000 version reads ran once each. Every other line gives its runs. The time to move, delete and change a table is one run each.

## What limits a read

`list` asks `shaken` once for each record, one question after another. A type of 20,000 records takes 33 seconds, and 15 to 17 when the same answer is asked for in one query. No layout changes that. It needs pages, or a read that leaves `shaken` out.

## What Neon's own limits add

- A branch holds at most [500 databases](https://neon.com/docs/manage/databases), and a plan includes [100 or 1,000 projects](https://neon.com/docs/introduction/plans).
- A schedule that asks every minute keeps a database awake, because Neon puts one to sleep after five idle minutes. At the smallest size and the Launch price that is 0.25 x 730 hours x $0.106, about $19 a month. It is paid once when the database is shared, and once for each business that has its own project.

## What the shared database costs

- One mistake in the row rules can show one business to another. With a database each it cannot.
- Taking one business back to yesterday means restoring a copy of the whole database and moving that business's rows. With a project each, Neon restores that project alone.
