import {
  moves,
  type Move,
  type Snapshot,
  type Reply,
  type Command,
} from "../protocol.ts";
const get = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const button = (id: string) => get<HTMLButtonElement>(id);
const labels: Record<Move, string> = {
  rock: "Камень",
  scissors: "Ножницы",
  paper: "Бумага",
};
const input = document.querySelector("input")!;
let socket: WebSocket;
let current: Snapshot | null = null;
function show(state: Snapshot | null) {
  const lost = current?.paired && !state?.paired;
  current = state;
  get("lobby").hidden = !!state;
  get("room").hidden = !state;
  get("score").hidden = !state?.paired;
  document.querySelector("h1")!.hidden = !!state?.paired;
  const subtitle = get("subtitle");
  subtitle.textContent = "Камень · Ножницы · Бумага";
  if (!state) return;
  const { code, paired, you, choice, scores, winner, round, last, again } =
    state;
  get("code").textContent = code;
  const status = get("status");
  const other = you === 0 ? 1 : 0;
  get("actions").hidden = !paired || winner !== null;
  button("again").hidden = winner === null;
  get("last").textContent = "";
  if (!paired) {
    status.textContent = lost ? "Соперник вышел" : "Ждём соперника";
    get("last").textContent = "Отправьте другу код комнаты";
    return;
  }
  get("score")
    .querySelectorAll("span")
    .forEach((el, i) => (el.textContent = String(scores[i])));
  subtitle.textContent =
    "Вы " +
    (you === 0 ? "слева" : "справа") +
    " · " +
    (winner === null ? "Раунд " + round : "Итог матча");
  if (last) {
    const outcome =
      last.winner === null
        ? "Ничья"
        : last.winner === you
          ? "Раунд за вами"
          : "Раунд за соперником";
    get("last").textContent =
      outcome + " · " + labels[last.moves[0]] + " / " + labels[last.moves[1]];
  }
  if (winner !== null) {
    status.textContent = winner === you ? "Вы победили!" : "Победил соперник";
    button("again").disabled = again[you];
    button("again").textContent = again[you]
      ? "Ждём согласия"
      : again[other]
        ? "Принять реванш"
        : "Реванш";
    return;
  }
  status.textContent = choice
    ? "Ждём ход соперника"
    : state.opponentReady
      ? "Соперник готов. Ваш ход!"
      : "Выберите жест";
  for (const move of moves) {
    button(move).disabled = !!choice;
    button(move).classList.toggle("picked", choice === move);
  }
}
function connect() {
  const network = get("network");
  get("retry").hidden = true;
  get("error").textContent = "";
  network.textContent = "Подключение";
  socket = new WebSocket(
    (location.protocol === "https:" ? "wss://" : "ws://") +
      location.host +
      "/rooms",
  );
  socket.onopen = () => {
    get("lobby").hidden = false;
    network.textContent = "В сети";
    network.classList.add("live");
    button("create").disabled = button("join").disabled = false;
  };
  socket.onmessage = (event) => {
    const reply: Reply = JSON.parse(event.data);
    get("error").textContent = reply.type === "error" ? reply.message : "";
    if (reply.type !== "error") show(reply.type === "room" ? reply : null);
  };
  socket.onclose = () => {
    show(null);
    network.textContent = "Нет связи";
    network.classList.remove("live");
    button("create").disabled = button("join").disabled = true;
    get("lobby").hidden = true;
    get("retry").hidden = false;
    get("error").textContent = "Связь с сервером потеряна";
  };
}
function send(command: Command) {
  if (socket.readyState === WebSocket.OPEN)
    socket.send(JSON.stringify(command));
}
button("create").onclick = () => send({ type: "create" });
button("leave").onclick = () => send({ type: "leave" });
button("again").onclick = () => send({ type: "again" });
button("retry").onclick = () => {
  show(null);
  connect();
};
button("copy").onclick = async () => {
  if (!current) return;
  const code = current.code;
  let message = "Код скопирован";
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    window.getSelection()?.selectAllChildren(get("code"));
    message = "Скопируйте выделенный код";
  }
  if (current?.code === code) get("last").textContent = message;
};
document.querySelector("form")!.onsubmit = (event) => {
  event.preventDefault();
  send({ type: "join", code: input.value });
};
for (const move of moves)
  button(move).onclick = () => {
    if (current) send({ type: "play", move, round: current.round });
  };
connect();
