import { test } from "node:test";
import assert from "node:assert/strict";
import { computeShares, eachDateInRange, isActiveOnDate } from "./splitlease.ts";

test("eachDateInRange includes both endpoints", () => {
  assert.deepEqual(eachDateInRange("2026-08-01", "2026-08-03"), ["2026-08-01", "2026-08-02", "2026-08-03"]);
});

test("isActiveOnDate — inclusive move-in, inclusive move-out", () => {
  const roommate = { id: "a", room_id: "r1", move_in_date: "2026-08-05", move_out_date: "2026-08-10" };
  assert.equal(isActiveOnDate(roommate, "2026-08-04"), false);
  assert.equal(isActiveOnDate(roommate, "2026-08-05"), true);
  assert.equal(isActiveOnDate(roommate, "2026-08-10"), true);
  assert.equal(isActiveOnDate(roommate, "2026-08-11"), false);
});

test("equal rooms split rent evenly across a full period", () => {
  const period = { start_date: "2026-08-01", end_date: "2026-08-10", total_rent: 1000 };
  const rooms = [
    { id: "r1", weight: 1 },
    { id: "r2", weight: 1 },
  ];
  const roommates = [
    { id: "a", room_id: "r1", move_in_date: "2026-08-01", move_out_date: null },
    { id: "b", room_id: "r2", move_in_date: "2026-08-01", move_out_date: null },
  ];
  const { perRoommate, unallocatedDays } = computeShares(period, roommates, rooms);
  assert.equal(unallocatedDays.length, 0);
  assert.ok(Math.abs((perRoommate.get("a") ?? 0) - 500) < 1e-9);
  assert.ok(Math.abs((perRoommate.get("b") ?? 0) - 500) < 1e-9);
});

test("bigger room weight pays a proportionally bigger share", () => {
  const period = { start_date: "2026-08-01", end_date: "2026-08-10", total_rent: 1000 };
  const rooms = [
    { id: "small", weight: 0.8 },
    { id: "large", weight: 1.2 },
  ];
  const roommates = [
    { id: "a", room_id: "small", move_in_date: "2026-08-01", move_out_date: null },
    { id: "b", room_id: "large", move_in_date: "2026-08-01", move_out_date: null },
  ];
  const { perRoommate } = computeShares(period, roommates, rooms);
  // weights 0.8/2.0 and 1.2/2.0 of 1000
  assert.ok(Math.abs((perRoommate.get("a") ?? 0) - 400) < 1e-9);
  assert.ok(Math.abs((perRoommate.get("b") ?? 0) - 600) < 1e-9);
});

test("early move-out reallocates the remaining days to the roommates who stay", () => {
  // 10-day period, equal-weight rooms, roommate "a" moves out halfway through.
  const period = { start_date: "2026-08-01", end_date: "2026-08-10", total_rent: 1000 };
  const rooms = [
    { id: "r1", weight: 1 },
    { id: "r2", weight: 1 },
  ];
  const roommates = [
    { id: "a", room_id: "r1", move_in_date: "2026-08-01", move_out_date: "2026-08-05" },
    { id: "b", room_id: "r2", move_in_date: "2026-08-01", move_out_date: null },
  ];
  const { perRoommate, unallocatedDays } = computeShares(period, roommates, rooms);

  assert.equal(unallocatedDays.length, 0);
  const rentPerDay = 100; // 1000 / 10 days
  // days 1-5: split 50/50 between a and b -> a gets 5 * 50 = 250
  // days 6-10: b is alone -> b covers the full 100/day for those 5 days
  const expectedA = 5 * (rentPerDay / 2);
  const expectedB = 5 * (rentPerDay / 2) + 5 * rentPerDay;
  assert.ok(Math.abs((perRoommate.get("a") ?? 0) - expectedA) < 1e-9);
  assert.ok(Math.abs((perRoommate.get("b") ?? 0) - expectedB) < 1e-9);
  // b's total absorbed strictly more than half the rent because of the reallocation
  assert.ok((perRoommate.get("b") ?? 0) > 500);
});

test("a roommate who moves in late only owes for the days they were actually present", () => {
  const period = { start_date: "2026-08-01", end_date: "2026-08-10", total_rent: 1000 };
  const rooms = [{ id: "r1", weight: 1 }];
  const roommates = [{ id: "a", room_id: "r1", move_in_date: "2026-08-06", move_out_date: null }];
  const { perRoommate, unallocatedDays } = computeShares(period, roommates, rooms);
  // days 1-5 have nobody active yet
  assert.deepEqual(unallocatedDays, ["2026-08-01", "2026-08-02", "2026-08-03", "2026-08-04", "2026-08-05"]);
  // days 6-10: 5 days * 100/day, alone in the room
  assert.ok(Math.abs((perRoommate.get("a") ?? 0) - 500) < 1e-9);
});
