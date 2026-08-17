import { create } from "zustand";
import { getSetting, setSetting } from "../data/settings";

export const CURRENCY_PRESETS = ["$", "€", "£", "₽"] as const;

type SettingsState = {
  currency: string;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setCurrency: (currency: string) => Promise<void>;
};

// Валюта нужна на трёх экранах (Home/Periods/Stats) — zustand-стор поверх
// SQLite вместо прокидывания пропа через все экраны, тот же паттерн, что
// uiStore в CycleCalm/MoodPin для выбора темы.
export const useSettingsStore = create<SettingsState>((set) => ({
  currency: "$",
  hydrated: false,
  hydrate: async () => {
    const currency = await getSetting("currency", "$");
    set({ currency, hydrated: true });
  },
  setCurrency: async (currency: string) => {
    set({ currency });
    await setSetting("currency", currency);
  },
}));
