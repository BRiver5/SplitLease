# SplitLease

**Fair rent, split by room and days actually lived.**

Shared rent almost never splits evenly — rooms differ in size, and roommates
move in and out mid-month. SplitLease computes each roommate's share of a
billing period day by day, weighted by their room's size, so a mid-period
move-out automatically shifts the remaining rent onto whoever's still there —
no manual recalculation.

## Особенности

- Посуточный расчёт доли аренды (вес комнаты × дни проживания), не плоский
  сплит поровну
- Автоматическая переаллокация остатка при досрочном выезде соседа
- `AllocationStrip` — сигнатурная лента дней периода, наглядно показывающая,
  как доли меняются при смене состава дома
- История периодов, статистика по всему дому

## Стек

- Expo SDK 54 + expo-router, TypeScript
- `expo-sqlite` — вся persistence локально на устройстве, интернет не нужен
- `expo-haptics` — press-фидбек

## Запуск

```bash
npm install
npx expo start
```

`a` — Android, `i` — iOS, либо QR-код через Expo Go.

## Структура проекта

```
app/(tabs)/    Home, House, Periods, Stats, Settings
src/
  theme/        палитра, типографика, отступы, анимации, roommateColors
  db/           expo-sqlite схема + миграции
  data/         rooms, roommates, periods, settings
  lib/          splitlease.ts (ядро расчёта, чистые функции + тесты), dates, money, color
  components/   UI-примитивы + AllocationStrip, PeriodShareBreakdown, модалки
tools/          генератор иконок, проверки, rename-скрипт
```

## Данные

Все данные хранятся локально на устройстве. Регистрации нет, интернет не
требуется для работы приложения.
