import { getDb } from "../db/client";
import { generateId } from "../lib/id";
import { roommateColorForIndex } from "../theme/roommateColors";

export type Roommate = {
  id: string;
  name: string;
  room_id: string;
  color: string;
  move_in_date: string; // YYYY-MM-DD, inclusive
  move_out_date: string | null; // YYYY-MM-DD, inclusive last day, null = still living here
  created_at: string;
};

export async function listRoommates(): Promise<Roommate[]> {
  const db = await getDb();
  return db.getAllAsync<Roommate>("SELECT * FROM roommates ORDER BY created_at ASC;");
}

export async function addRoommate(params: {
  name: string;
  roomId: string;
  moveInDate: string;
}): Promise<Roommate> {
  const db = await getDb();
  const existingCount = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) as n FROM roommates;");
  const roommate: Roommate = {
    id: generateId(),
    name: params.name,
    room_id: params.roomId,
    color: roommateColorForIndex(existingCount?.n ?? 0),
    move_in_date: params.moveInDate,
    move_out_date: null,
    created_at: new Date().toISOString(),
  };
  await db.runAsync(
    "INSERT INTO roommates (id, name, room_id, color, move_in_date, move_out_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?);",
    [roommate.id, roommate.name, roommate.room_id, roommate.color, roommate.move_in_date, roommate.move_out_date, roommate.created_at]
  );
  return roommate;
}

export async function updateRoommate(
  id: string,
  params: { name: string; roomId: string; moveInDate: string; moveOutDate: string | null }
): Promise<void> {
  const db = await getDb();
  await db.runAsync("UPDATE roommates SET name = ?, room_id = ?, move_in_date = ?, move_out_date = ? WHERE id = ?;", [
    params.name,
    params.roomId,
    params.moveInDate,
    params.moveOutDate,
    id,
  ]);
}

export async function deleteRoommate(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM roommates WHERE id = ?;", [id]);
}
