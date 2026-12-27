export const prints = ["Орбита", "Призма", "Сетка"];
export function slide(index: number, direction: 1 | -1) {
  return (index + direction + prints.length) % prints.length;
}
