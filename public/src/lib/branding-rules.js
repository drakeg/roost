export const DEFAULT_BRAND = Object.freeze({ name: "Roost", tagline: "A simpler place to discover and host memorable stays.", primary: "#0f172a" });

export function normalizeBrand(input) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const tagline = typeof input.tagline === "string" ? input.tagline.trim() : "";
  const primary = typeof input.primary === "string" ? input.primary.toLowerCase() : "";
  if (!name || name.length > 80 || tagline.length > 160 || /[\u0000-\u001f\u007f]/.test(name + tagline)) throw new Error("Invalid business name or tagline.");
  if (!/^#[0-9a-f]{6}$/.test(primary)) throw new Error("Choose a six-digit hex color.");
  return { name, tagline, primary };
}

export function brandForeground(hex) {
  const rgb = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255);
  const l = rgb.map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  return l > 0.179 ? "#000000" : "#ffffff";
}
