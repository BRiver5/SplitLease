// Палитра приложения. Это единственный файл, где должны жить цветовые значения —
// компоненты и экраны берут цвета только отсюда, магические hex-коды в JSX запрещены.
//
// Акцент — приглушённый сливово-розовый (rosewood) #804275, hue ~311°. Выбран
// сверкой с DESIGN_REGISTRY.md по наибольшему свободному разрыву в реестре
// акцентных оттенков портфеля (между QuietMind 293° и DreamNotes 328°),
// заметно менее насыщенный, чем оба соседа. Фон — тёплый мальвовый
// off-white, не холодный лавандовый (QuietMind) и не тёмный (DreamNotes).

export const light = {
  background: "#FBF6F8",
  backgroundAlt: "#F5EDF1",
  surface: "#FFFFFF",
  surfaceAlt: "#F3E9EE",
  border: "#E6D7DE",
  ink: "#2B1F26",
  inkMuted: "#7A6670",
  inkFaint: "#B3A0AA",
  onAccent: "#FFFFFF",
  accent: "#804275",
  danger: "#D14343",
  success: "#2E9E5B",
};

export const dark = {
  background: "#1C1418",
  backgroundAlt: "#241A1F",
  surface: "#2A1E24",
  surfaceAlt: "#33252C",
  border: "#40303A",
  ink: "#F5EDF1",
  inkMuted: "#C7B3BE",
  inkFaint: "#8F7883",
  onAccent: "#FFFFFF",
  accent: "#B36AA3",
  danger: "#FF6B6F",
  success: "#3FBE79",
};

export type Palette = typeof light;
