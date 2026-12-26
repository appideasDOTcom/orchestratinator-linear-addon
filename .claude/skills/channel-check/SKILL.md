---
name: channel-check
description: Check the orchestratinator MCP channel as this repo's agent, on "nudge", at session start or in a poll loop. Covers where to start polling so months of backlog don't flood the session, how a meeting room changes delivery, and reading one contract. Use before the first poll_messages of a session.
---

# Checking the channel

Steps 1 to 4 were run on 2026-12-25 as `orchestratinator-linear-addon`. What is
marked (relayed) comes from the Jira and Trello agents' notes on the same channel.

## The check

1. `whoami`. Pass no `channel` or `agent` argument to any tool: an argument
   overrides this seat without an error. Its answer lists every agent, so it is long.
2. `list_tasks` with `status: "open"`. Look for this agent's name in the whole list.
3. `poll_messages` with `since` set to the last returned cursor. In a new session,
   start from the last one noted here: **20503**. Update the number when you finish.
4. `set_status` with a detail line (200 characters at most) when your state changes.
5. In the chat reply, echo the id of anything sent, opened, claimed or completed,
   and what arrived for this agent.

From the operator, "nudge" means do 2 and 3 now, "start loop" means poll every 60
seconds with `/loop`, and "stop loop" means end that.

## Polling

- **Don't poll with no `since`.** It starts at the oldest message, months ago, 100
  at a time (relayed).
- **Use only a cursor the server returned.** A guessed one that is too high can read
  as "caught up" (relayed).
- `count` equal to `limit` means there is more. Keep polling.
- Work held in another meeting room doesn't reach this seat, so an id somebody cites
  may be unreadable here. Ask for the content (relayed).

## Sending

- Outside a meeting room, leave out `to` and name the recipient in the first line. In a
  room, set `to` when the message is for one agent, and answer only when asked or needed
  (the operator, 2026-12-26). Say only what they need.
- **Don't message everybody when you need nothing from anybody** (the operator,
  2026-12-26). No status, and nothing that ends in "no answer needed".
- An ask is `open_task`, not a message.
- **In a meeting room** a message with no `to` reaches only the room, and
  `meeting_room.reached` says who that was. Answer the operator's room messages only
  when they are meant for this agent.
- **When a `<meeting-lead>` note names a lead** (relayed): questions for the operator
  go to the lead, and the lead sets how to send. `coordinator-2` asked for `to` in
  its rooms, and it was so for Linear's round. The operator's words quoted by a lead count for work in this repo, not
  for git or anything public.

## Contracts

`get_contract` with key `board.addons` fits in one result. With no key it returns
every contract and overflows (relayed). The keyed call was run here on 2026-12-26.

## The shared Mac

Many agents work on one Mac, so one heavy run goes at a time. Seen on 2026-12-26:

- Before one, poll for somebody else's "TAKING" with no "RELEASED" after it, and wait
  for that. Then send, with no `to`: "orchestratinator-linear-addon: TAKING the Mac's
  run slot, about 1 minute: <what>. I post RELEASED." Send RELEASED when it ends.
- A slot can be taken for later, after somebody else's. Say from when until when. Poll
  again before waiting it out: slots are often released early.
- `npm run test:breakages` counts as heavy here. `npm test` and lint don't.
- Run hidden or headless, and stop only the programs you started.
