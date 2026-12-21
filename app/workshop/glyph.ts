const ink = "  .:+/0#@";

export function glyph(r: number, g: number, b: number) {
  const light = (0.21 * r + 0.72 * g + 0.07 * b) / 255;
  const index = Math.round((1 - light) * (ink.length - 1));
  return ink[index];
}
