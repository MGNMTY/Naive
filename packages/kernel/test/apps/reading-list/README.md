# The reading list: how an application runs on the kernel

Up: [the kernel](../../../README.md)

This is the shortest whole application there is: a list of books somebody wants to read.
Read the files. This page only says where to look and why.

## 1. Hand over

[`app.ts`](./app.ts) is the whole application, and it is a value. Nothing in it runs. It has three parts:

- **Kinds**: what a book can be, who may move it from one state to the next, and which move starts outside work.
- **Programs**: the outside work. This one asks a library to keep a book. It names the service it needs (`Library`) and never says where that comes from.
- **Pages**: what is kept written for somebody who reads it elsewhere. A page is made from the model and never read back.

Its files may import `effect`, the kernel's [`index.ts`](../../../src/index.ts) and each other. A file, a database, a vendor or the network is out of reach. The [dependency rules](../../../../daedalus/scripts/dependency-rules.ts) fail on one that tries, and tsc refuses a program that uses a service it did not name.

## 2. Start

[`walk.ts`](./walk.ts) is the other side, which runs it. `start` takes the application and a host. The host says where everything is kept, who may sign, and what stands behind each service. There are two: `folder` keeps the model in a folder on one machine, and `memory` keeps nothing, for tests. Started again over the same folders, it is the same model.

## 3. Act

`act` is the only way to change anything. It takes an envelope somebody signed with `sign`, and answers with the line it wrote and a receipt, or with a refusal that says which rule.

## 4. Look

`look` shows the model as one reader may see it, now or on a past date. An act carries the `seen` its signer read, so one signed on an old read is sent back.

## 5. The same over HTTP

`serve` puts those two verbs on an address, for a client in any language: `POST /act` takes the envelope as JSON, and `GET /look` takes a read signed with `signRead`. The [journal](../journal/nts.py) does both from Python.

## Prove it

[`app-test.ts`](./app-test.ts) asks the kernel whether this application runs on it, by living [one day of it](./day.ts):

1. Its files reach nothing but the kernel.
2. Everything but the timeline and the keys is deleted, and a new process shows all of it again.
3. The runtime is switched off, the day is lived again, and nothing moves.

The checks see what the day does and shows, so a day should use everything the application has. A new application copies `day.ts` and `app-test.ts` and changes what the day does.

```sh
node packages/kernel/test/apps/reading-list/walk.ts
node packages/kernel/test/apps/reading-list/app-test.ts
```
