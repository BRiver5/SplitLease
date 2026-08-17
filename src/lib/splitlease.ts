// Ядро приложения: делит арендную плату периода между соседями
// пропорционально (вес комнаты × число дней проживания), день за днём.
//
// Почему день за днём, а не "посчитать доли и разово перераспределить
// остаток при досрочном выезде": если делить по дням, переезд/выезд соседа
// посреди периода обрабатывается сам собой — с того дня, когда сосед выехал,
// он выпадает из числа активных, и оставшаяся часть аренды на оставшиеся дни
// автоматически ложится на тех, кто ещё живёт (их доля в сумме весов растёт).
// Отдельного шага "перераспределить остаток" не существует — это не хак
// поверх модели, а прямое следствие того, как считается каждый день.

export type SplitPeriod = {
  start_date: string; // YYYY-MM-DD, inclusive
  end_date: string; // YYYY-MM-DD, inclusive
  total_rent: number;
};

export type SplitRoommate = {
  id: string;
  room_id: string;
  move_in_date: string; // YYYY-MM-DD, inclusive
  move_out_date: string | null; // YYYY-MM-DD, inclusive last active day
};

export type SplitRoom = {
  id: string;
  weight: number;
};

export type DaySegment = {
  roommateId: string;
  weight: number;
  amount: number;
};

export type DayBreakdown = {
  date: string;
  segments: DaySegment[]; // empty when nobody is active that day
};

export function parseIsoDate(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function eachDateInRange(startDate: string, endDate: string): string[] {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const dates: string[] = [];
  for (let d = start; d.getTime() <= end.getTime(); d = new Date(d.getTime() + 86_400_000)) {
    dates.push(formatIsoDate(d));
  }
  return dates;
}

export function isActiveOnDate(roommate: SplitRoommate, date: string): boolean {
  if (date < roommate.move_in_date) return false;
  if (roommate.move_out_date && date > roommate.move_out_date) return false;
  return true;
}

export function computeDailyBreakdown(
  period: SplitPeriod,
  roommates: SplitRoommate[],
  rooms: SplitRoom[]
): DayBreakdown[] {
  const dates = eachDateInRange(period.start_date, period.end_date);
  const rentPerDay = dates.length > 0 ? period.total_rent / dates.length : 0;
  const weightByRoom = new Map(rooms.map((r) => [r.id, r.weight]));

  return dates.map((date) => {
    const active = roommates.filter((r) => isActiveOnDate(r, date));
    const totalWeight = active.reduce((sum, r) => sum + (weightByRoom.get(r.room_id) ?? 0), 0);

    if (totalWeight <= 0) {
      return { date, segments: [] };
    }

    const segments: DaySegment[] = active.map((r) => {
      const weight = weightByRoom.get(r.room_id) ?? 0;
      return { roommateId: r.id, weight, amount: (weight / totalWeight) * rentPerDay };
    });

    return { date, segments };
  });
}

export type ShareTotals = {
  daily: DayBreakdown[];
  perRoommate: Map<string, number>;
  unallocatedDays: string[]; // days where nobody was active — rent for those days is unassigned
};

export function computeShares(period: SplitPeriod, roommates: SplitRoommate[], rooms: SplitRoom[]): ShareTotals {
  const daily = computeDailyBreakdown(period, roommates, rooms);
  const perRoommate = new Map<string, number>();
  const unallocatedDays: string[] = [];

  for (const day of daily) {
    if (day.segments.length === 0) {
      unallocatedDays.push(day.date);
      continue;
    }
    for (const seg of day.segments) {
      perRoommate.set(seg.roommateId, (perRoommate.get(seg.roommateId) ?? 0) + seg.amount);
    }
  }

  return { daily, perRoommate, unallocatedDays };
}
