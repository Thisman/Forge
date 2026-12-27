export const moves = ["rock", "scissors", "paper"] as const;
export type Move = (typeof moves)[number];
export const goal = 3;
export type Player = 0 | 1;
export type Pair<T> = [T, T];
export type Command =
  | { type: "create" }
  | { type: "leave" }
  | { type: "again" }
  | { type: "join"; code: string }
  | { type: "play"; move: Move; round: number };

export type Snapshot = {
  type: "room";
  code: string;
  you: Player;
  paired: boolean;
  scores: Pair<number>;
  round: number;
  choice: Move | null;
  opponentReady: boolean;
  last: { moves: Pair<Move>; winner: Player | null } | null;
  winner: Player | null;
  again: Pair<boolean>;
};
export type Reply =
  Snapshot | { type: "error"; message: string } | { type: "lobby" };

export function parseCommand(raw: string): Command | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || !("type" in value)) return null;
  const data = value as Record<string, unknown>;
  switch (data.type) {
    case "create":
    case "leave":
    case "again":
      return { type: data.type };
    case "join":
      if (typeof data.code === "string") {
        const code = data.code.trim().toUpperCase();
        if (/^[A-Z0-9]{6}$/.test(code)) return { type: "join", code };
      }
      break;
    case "play": {
      const move = moves.find((m) => m === data.move);
      if (
        move &&
        typeof data.round === "number" &&
        Number.isSafeInteger(data.round)
      )
        return { type: "play", move, round: data.round };
    }
  }
  return null;
}
