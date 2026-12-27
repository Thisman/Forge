import { test, expect } from "vitest";
import { Rooms } from "./rooms.ts";
import { result } from "./match.ts";
import { moves, type Reply, parseCommand } from "../protocol.ts";

function client(rooms: Rooms) {
  const replies: Reply[] = [];
  const peer = (reply: Reply) => replies.push(structuredClone(reply));
  return {
    send: (data: unknown) => rooms.receive(peer, JSON.stringify(data)),
    close: () => rooms.leave(peer),
    last: () => replies.at(-1),
    state: () => {
      const state = replies.at(-1);
      if (state?.type !== "room") throw new Error(JSON.stringify(state));
      return state;
    },
  };
}
test("all move combinations", () => {
  expect(moves.map((a) => moves.map((b) => result(a, b)))).toEqual([
    [null, 0, 1],
    [1, null, 0],
    [0, 1, null],
  ]);
});
test("untrusted messages", () => {
  for (const raw of [
    "{",
    "null",
    "42",
    "[]",
    '{"type":"join","code":42}',
    '{"type":"play","round":1,"move":"bad"}',
    '{"type":"score"}',
  ])
    expect(parseCommand(raw)).toBeNull();
});
test("rooms isolate moves and reject duplicates, stale choices and early rematches", () => {
  const rooms = new Rooms();
  const a = client(rooms),
    b = client(rooms),
    c = client(rooms);
  a.send({ type: "create" });
  const { code } = a.state();
  c.send({ type: "create" });
  const other = c.state();
  expect(other.code).not.toBe(code);
  b.send({ type: "join", code });
  a.send({ type: "play", move: "rock", round: 1 });
  expect(b.state().opponentReady).toBe(true);
  expect(JSON.stringify(b.state())).not.toContain("rock");
  a.send({ type: "play", move: "paper", round: 1 });
  expect(a.last()?.type).toBe("error");
  b.send({ type: "play", move: "scissors", round: 1 });
  expect(a.state().scores).toEqual([1, 0]);
  b.send({ type: "play", move: "rock", round: 1 });
  expect(b.last()?.type).toBe("error");
  a.send({ type: "again" });
  expect(a.last()?.type).toBe("error");
  expect(c.state()).toEqual(other);
});
test("disconnect clears moves, keeps the survivor and drops empty rooms", () => {
  const rooms = new Rooms();
  const a = client(rooms),
    b = client(rooms);
  a.send({ type: "create" });
  const { code } = a.state();
  b.send({ type: "join", code });
  b.send({ type: "play", move: "paper", round: 1 });
  a.close();
  expect(b.state()).toMatchObject({
    code,
    you: 0,
    paired: false,
    choice: null,
    scores: [0, 0],
  });
  b.close();
  a.send({ type: "join", code });
  expect(a.last()?.type).toBe("error");
});
