// Категориальная палитра для идентичности соседей (аватар/чип, сегменты
// AllocationStrip, донат в Stats) — отдельная от accent, как playerColors у
// GameNight или categoryColors у PackList/CarLog. Это документированный,
// провалидированный на CVD-безопасность набор (dataviz-скилл,
// scripts/validate_palette.js, adjacent-pairlist: worst ΔE 9.1 light,
// normal-vision floor 19.6) — не подбирался на глаз. Порядок фиксированный,
// назначается по очереди создания соседа, не переставляется.
export const ROOMMATE_COLORS = [
  "#2a78d6", // blue
  "#eb6834", // orange
  "#1baf7a", // aqua
  "#eda100", // yellow
  "#e87ba4", // magenta
  "#008300", // green
  "#4a3aa7", // violet
  "#e34948", // red
] as const;

export function roommateColorForIndex(index: number): string {
  return ROOMMATE_COLORS[index % ROOMMATE_COLORS.length];
}
