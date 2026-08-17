import { getDb } from "../db/client";
import { generateId } from "../lib/id";

export type Period = {
  id: string;
  label: string;
  start_date: string; // YYYY-MM-DD, inclusive
  end_date: string; // YYYY-MM-DD, inclusive
  total_rent: number;
  created_at: string;
};

export async function listPeriods(): Promise<Period[]> {
  const db = await getDb();
  return db.getAllAsync<Period>("SELECT * FROM periods ORDER BY start_date DESC;");
}

export async function addPeriod(params: {
  label: string;
  startDate: string;
  endDate: string;
  totalRent: number;
}): Promise<Period> {
  const db = await getDb();
  const period: Period = {
    id: generateId(),
    label: params.label,
    start_date: params.startDate,
    end_date: params.endDate,
    total_rent: params.totalRent,
    created_at: new Date().toISOString(),
  };
  await db.runAsync("INSERT INTO periods (id, label, start_date, end_date, total_rent, created_at) VALUES (?, ?, ?, ?, ?, ?);", [
    period.id,
    period.label,
    period.start_date,
    period.end_date,
    period.total_rent,
    period.created_at,
  ]);
  return period;
}

export async function deletePeriod(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM periods WHERE id = ?;", [id]);
}
