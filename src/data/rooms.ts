import { getDb } from "../db/client";
import { generateId } from "../lib/id";

export type Room = {
  id: string;
  name: string;
  weight: number;
  created_at: string;
};

// Пресеты веса комнаты — размер комнаты редко описывают числом, проще
// выбрать в один тап (см. правило про пресеты для повторяющегося ввода).
export const ROOM_WEIGHT_PRESETS = [
  { label: "Small", weight: 0.8 },
  { label: "Medium", weight: 1.0 },
  { label: "Large", weight: 1.3 },
  { label: "Master", weight: 1.6 },
] as const;

export async function listRooms(): Promise<Room[]> {
  const db = await getDb();
  return db.getAllAsync<Room>("SELECT * FROM rooms ORDER BY created_at ASC;");
}

export async function addRoom(name: string, weight: number): Promise<Room> {
  const db = await getDb();
  const room: Room = { id: generateId(), name, weight, created_at: new Date().toISOString() };
  await db.runAsync("INSERT INTO rooms (id, name, weight, created_at) VALUES (?, ?, ?, ?);", [
    room.id,
    room.name,
    room.weight,
    room.created_at,
  ]);
  return room;
}

export async function updateRoom(id: string, name: string, weight: number): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE rooms SET name = ?, weight = ? WHERE id = ?;", [name, weight, id]);
}

export async function deleteRoom(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM roommates WHERE room_id = ?;", [id]);
  await db.runAsync("DELETE FROM rooms WHERE id = ?;", [id]);
}
