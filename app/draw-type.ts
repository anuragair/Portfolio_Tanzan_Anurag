import { glyph } from "./workshop/glyph";

export function drawType(image: HTMLImageElement, output: HTMLCanvasElement, columns = 132) {
  const grid = document.createElement("canvas");
  const rows = Math.round(columns * 0.72);
  output.width = columns * 9;
  output.height = output.width;
  grid.width = columns;
  grid.height = rows;
  const input = grid.getContext("2d");
  const context = output.getContext("2d");
  if (!input || !context) return;
  input.drawImage(image, 0, 0, columns, rows);
  const pixels = input.getImageData(0, 0, columns, rows).data;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, output.width, output.height);
  context.textBaseline = "top";
  context.font = "bold 14px monospace";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const pos = (row * columns + col) * 4;
      const r = pixels[pos],
        g = pixels[pos + 1],
        b = pixels[pos + 2];
      const mark = glyph(r, g, b);
      if (mark === " ") continue;
      context.fillStyle = r > g + 45 ? "#ed251c" : "#111";
      context.fillText(mark, col * 9, row * 12.5);
    }
  }
}
