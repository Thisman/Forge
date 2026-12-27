import {
  goal,
  moves,
  type Move,
  type Player,
  type Pair,
  type Snapshot,
} from "../protocol.ts";

export function result(a: Move, b: Move): Player | null {
  if (a === b) return null;
  return (moves.indexOf(a) + 1) % 3 === moves.indexOf(b) ? 0 : 1;
}

export class Match {
  scores: Pair<number> = [0, 0];
  choices: Pair<Move | null> = [null, null];
  last: Snapshot["last"] = null;
  round = 1;
  winner: Player | null = null;
  again: Pair<boolean> = [false, false];

  play(player: Player, move: Move, round: number) {
    if (this.winner !== null || this.choices[player] || round !== this.round)
      return false;
    this.choices[player] = move;
    const [a, b] = this.choices;
    if (a && b) {
      const winner = result(a, b);
      this.last = { moves: [a, b], winner };
      if (winner !== null && ++this.scores[winner] === goal)
        this.winner = winner;
      this.choices = [null, null];
      this.round++;
    }
    return true;
  }
}
