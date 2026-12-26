# Somebody finds out whether Naive runs their chart, and what it does

Who: somebody who drew the invitation in a BPMN editor. Code at `0f061e6821`, on 2026-12-26. Every step went as it should.

## 1. I ask what happens when nobody says anything, and it stops at the founder's yes

Layers: order. As it should be.

```
$ node packages/naive/src/engine/order/try-chart.ts packages/naive/src/engine/order/invite.bpmn
start
draft  Write the draft
yes  The founder says yes

It waits at yes, and nothing said here answers it.
(exit 1)
```

## 2. I say yes, and a clear no comes back

Layers: order. As it should be.

```
$ node packages/naive/src/engine/order/try-chart.ts packages/naive/src/engine/order/invite.bpmn yes reply read:read_as=no
start
draft  Write the draft
yes  The founder says yes
send  Send the mail
first-wait  A reply, or five days
reply  A reply came
read  Read the reply
clear-no  Is it a clear no?
said-no  They said no

It ends at said-no.
(exit 0)
```

## 3. I say yes, and nobody answers

Layers: order. As it should be.

```
$ node packages/naive/src/engine/order/try-chart.ts packages/naive/src/engine/order/invite.bpmn yes
start
draft  Write the draft
yes  The founder says yes
send  Send the mail
first-wait  A reply, or five days
five-days  Five days
remind  Send the reminder
second-wait  A reply, or nine days more
nine-days  Nine days
no-answer  No answer

It ends at no-answer.
(exit 0)
```

## 4. I say yes, and the address does not exist

Layers: order. As it should be.

```
$ node packages/naive/src/engine/order/try-chart.ts packages/naive/src/engine/order/invite.bpmn yes 'send!no-such-address'
start
draft  Write the draft
yes  The founder says yes
send  Send the mail
turned-down
not-sent  Not sent

It ends at not-sent.
(exit 0)
```

## 5. I change a task to a script, which Naive does not run, and it names each one

Layers: order. As it should be.

```
$ sh -c 'sed s/serviceTask/scriptTask/g packages/naive/src/engine/order/invite.bpmn > changed.bpmn && node packages/naive/src/engine/order/try-chart.ts changed.bpmn'
refused (a chart Naive runs): Naive does not run this chart:
  draft: Naive does not run this kind of ScriptTask
  send: Naive does not run this kind of ScriptTask
  remind: Naive does not run this kind of ScriptTask
  read: Naive does not run this kind of ScriptTask
(exit 1)
```

## 6. I mistype the name of a place

Layers: order. As it should be.

```
$ node packages/naive/src/engine/order/try-chart.ts packages/naive/src/engine/order/invite.bpmn yess
cannot run: the chart has no place called yess
(exit 2)
```
