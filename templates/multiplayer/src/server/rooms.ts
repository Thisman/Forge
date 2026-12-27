import { randomInt } from "node:crypto";
import { parseCommand, type Reply, type Player } from "../protocol.ts";
import { Match } from "./match.ts";

export type Peer = (reply: Reply) => void;
type Room = { code: string; players: Peer[]; match: Match };
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomCode() {
  return Array.from(
    { length: 6 },
    () => alphabet[randomInt(alphabet.length)],
  ).join("");
}
function broadcast({ code, players, match }: Room) {
  players.forEach((send, index) => {
    const you = index as Player;
    send({
      type: "room",
      code,
      you,
      paired: players.length === 2,
      scores: match.scores,
      round: match.round,
      choice: match.choices[you],
      opponentReady: !!match.choices[1 - you],
      last: match.last,
      winner: match.winner,
      again: match.again,
    });
  });
}

export class Rooms {
  private rooms = new Map<string, Room>();
  private membership = new Map<Peer, Room>();

  leave(peer: Peer) {
    const room = this.membership.get(peer);
    if (!room) return;
    this.membership.delete(peer);
    room.players = room.players.filter((other) => other !== peer);
    if (!room.players.length) this.rooms.delete(room.code);
    else {
      room.match = new Match();
      broadcast(room);
    }
  }

  receive(peer: Peer, raw: string) {
    const error = (message: string) => peer({ type: "error", message });
    const command = parseCommand(raw);
    if (!command) return error("Проверьте код или действие");
    let room = this.membership.get(peer);
    if (command.type === "leave") {
      this.leave(peer);
      return peer({ type: "lobby" });
    }
    if (command.type === "create" || command.type === "join") {
      if (room) return error("Сначала выйдите из комнаты");
      if (command.type === "create") {
        let code = randomCode();
        while (this.rooms.has(code)) code = randomCode();
        room = { code, players: [], match: new Match() };
        this.rooms.set(code, room);
      } else {
        room = this.rooms.get(command.code);
        if (!room) return error("Комната не найдена");
        if (room.players.length === 2) return error("Комната заполнена");
      }
      room.players.push(peer);
      this.membership.set(peer, room);
      return broadcast(room);
    }
    if (!room || room.players.length !== 2) return error("Дождитесь соперника");
    const you = room.players[0] === peer ? 0 : 1;
    const match = room.match;
    if (command.type === "play") {
      if (!match.play(you, command.move, command.round))
        return error("Ход уже сделан или раунд завершён");
    } else {
      if (match.winner === null) return error("Матч ещё идёт");
      match.again[you] = true;
      if (match.again.every(Boolean)) room.match = new Match();
    }
    broadcast(room);
  }
}
