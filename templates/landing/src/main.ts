import { prints, slide } from "./gallery";
const controls = document.querySelector<HTMLElement>(".controls")!;
let index = 0;
controls.hidden = false;
controls.querySelectorAll("button").forEach(
  (button, i) =>
    (button.onclick = () => {
      index = slide(index, i === 0 ? -1 : 1);
      document.querySelector<HTMLElement>(".art")!.dataset.id = String(index);
      document.querySelector("output")!.value =
        String(index + 1).padStart(2, "0") + " / " + prints[index];
    }),
);
