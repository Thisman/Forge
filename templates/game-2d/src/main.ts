import Phaser from "phaser";
import { randomFrom } from "@forge/core";
import { exposeDebug } from "@forge/game-debug";
import { round, step, goal, width, height } from "./game";

const label = document.querySelector("strong")!;
const score = document.querySelector("#score")!;
const timer = document.querySelector("#time")!;
class Orbit extends Phaser.Scene {
  state = round(14);
  target = { ...this.state.ship };
  angle = -Math.PI / 2;
  ink!: Phaser.GameObjects.Graphics;
  arrows!: Phaser.Types.Input.Keyboard.CursorKeys;
  create() {
    const sky = this.add.graphics();
    const rand = randomFrom(44);
    for (let i = 0; i < 240; i++)
      sky
        .fillStyle(0xd2c7ff, rand() * 0.65)
        .fillCircle(rand() * width, rand() * height, rand() * 1.8);
    sky.lineStyle(1, 0x8977ea, 0.32);
    for (let i = 0; i < 5; i++)
      sky.strokeEllipse(405, 250, 265 + i * 133, 110 + i * 88);
    sky.fillStyle(0x302373).fillCircle(703, 30, 116);
    sky.fillStyle(0x211858).fillCircle(715, 12, 110);
    sky.lineStyle(8, 0x7062f6, 0.45).strokeEllipse(705, 46, 325, 62);
    this.ink = this.add.graphics();
    this.arrows = this.input.keyboard!.createCursorKeys();
    const go = (pointer: Phaser.Input.Pointer) => {
      this.target = { x: pointer.x, y: pointer.y };
      this.state.playing = true;
    };
    this.input.on("pointerdown", go);
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (p.isDown) go(p);
    });
    const reset = (seed = 14) => {
      this.state = round(seed);
      this.target = { ...this.state.ship };
      this.angle = -Math.PI / 2;
    };
    document.querySelector("button")!.onclick = () => reset(Date.now());
    if (import.meta.env.DEV) {
      const release = exposeDebug(window, {
        reset,
        getState: () => structuredClone(this.state),
      });
      this.events.once("shutdown", release);
    }
  }
  update(time: number, ms: number) {
    const { ship } = this.state;
    const keys = this.arrows;
    const x = Number(keys.right.isDown) - Number(keys.left.isDown);
    const y = Number(keys.down.isDown) - Number(keys.up.isDown);
    if (x || y) {
      this.target = { x: ship.x + x * 30, y: ship.y + y * 30 };
      this.state.playing = true;
    }
    const dx = this.target.x - ship.x,
      dy = this.target.y - ship.y;
    if (Math.hypot(dx, dy) > 1) this.angle = Math.atan2(dy, dx);
    step(this.state, this.target, Math.min(ms, 100) / 1000);
    const { stars, seconds, playing } = this.state;
    const g = this.ink.clear();
    stars.forEach(({ x, y }, i) => {
      const r = 15 + 2 * Math.sin(time * 0.004 + i);
      g.fillStyle(0xffc444, 0.13).fillCircle(x, y, 28);
      g.fillStyle(0xffd056, 0.24).fillCircle(x, y, 20);
      g.fillStyle(0xffea80).beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          d = j % 2 ? r * 0.38 : r;
        const u = x + d * Math.cos(a),
          v = y + d * Math.sin(a);
        if (j === 0) g.moveTo(u, v);
        else g.lineTo(u, v);
      }
      g.closePath().fillPath();
    });
    g.save().translateCanvas(ship.x, ship.y).rotateCanvas(this.angle);
    g.fillStyle(0xff785c).fillTriangle(
      -8,
      -6,
      -8,
      6,
      -23 - Math.sin(time / 40) * 3,
      0,
    );
    g.fillStyle(0x83ffef).fillTriangle(21, 0, -13, -15, -13, 15);
    g.fillStyle(0x3176a8).fillTriangle(8, 0, -13, 0, -13, 15);
    g.restore();
    const message = !stars.length
      ? "Все звёзды собраны!"
      : !seconds
        ? "Время вышло"
        : playing
          ? "Курс на звёзды"
          : "Соберите 6 звёзд за 20 секунд";
    if (label.textContent !== message) label.textContent = message;
    const count = goal - stars.length + " / " + goal;
    if (score.textContent !== count) score.textContent = count;
    const remaining = seconds.toFixed(1) + " c";
    if (timer.textContent !== remaining) timer.textContent = remaining;
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  backgroundColor: "#100f2e",
  parent: "space",
  width,
  height,
  scene: Orbit,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
});
