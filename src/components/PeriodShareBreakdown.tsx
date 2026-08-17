import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTheme } from "../theme";
import { staggerDelay } from "../theme/motion";
import { computeShares, type SplitPeriod, type SplitRoom, type SplitRoommate } from "../lib/splitlease";
import { formatMoney } from "../lib/money";
import { formatDateLabel } from "../lib/dates";
import type { Room } from "../data/rooms";
import type { Roommate } from "../data/roommates";
import type { Period } from "../data/periods";
import { Card } from "./Card";
import { RoommateAvatar } from "./RoommateAvatar";
import { AllocationStrip, AllocationStripLegendHint, type AllocationDay } from "./AllocationStrip";
import { EmptyState } from "./EmptyState";

export function PeriodShareBreakdown({
  period,
  rooms,
  roommates,
  currency,
  todayDate,
}: {
  period: Period;
  rooms: Room[];
  roommates: Roommate[];
  currency: string;
  todayDate?: string;
}) {
  const theme = useTheme();

  if (roommates.length === 0 || rooms.length === 0) {
    return <EmptyState title="No roommates yet" description="Add rooms and roommates in the House tab first." />;
  }

  const splitRooms: SplitRoom[] = rooms.map((r) => ({ id: r.id, weight: r.weight }));
  const splitRoommates: SplitRoommate[] = roommates.map((r) => ({
    id: r.id,
    room_id: r.room_id,
    move_in_date: r.move_in_date,
    move_out_date: r.move_out_date,
  }));
  const splitPeriod: SplitPeriod = { start_date: period.start_date, end_date: period.end_date, total_rent: period.total_rent };

  const { daily, perRoommate } = computeShares(splitPeriod, splitRoommates, splitRooms);
  const roomById = new Map(rooms.map((r) => [r.id, r]));

  const days: AllocationDay[] = daily.map((d) => ({
    date: d.date,
    segments: d.segments.map((s) => {
      const roommate = roommates.find((r) => r.id === s.roommateId);
      return { color: roommate?.color ?? theme.colors.inkFaint, weight: s.weight };
    }),
  }));

  const rows = roommates
    .filter((r) => (perRoommate.get(r.id) ?? 0) > 0)
    .sort((a, b) => (perRoommate.get(b.id) ?? 0) - (perRoommate.get(a.id) ?? 0));

  return (
    <View>
      <AllocationStrip days={days} todayDate={todayDate} />
      <AllocationStripLegendHint />

      <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.sm }}>
        {rows.map((r, i) => {
          const room = roomById.get(r.room_id);
          const movedOut = r.move_out_date && r.move_out_date <= period.end_date;
          return (
            <Animated.View key={r.id} entering={FadeInDown.delay(staggerDelay(i)).duration(400)}>
              <Card style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.md }}>
                <RoommateAvatar name={r.name} color={r.color} faded={!!movedOut} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>{r.name}</Text>
                  <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                    {room?.name ?? "Unknown room"}
                    {movedOut ? ` · moved out ${formatDateLabel(r.move_out_date!)}` : ""}
                  </Text>
                </View>
                <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>
                  {formatMoney(perRoommate.get(r.id) ?? 0, currency)}
                </Text>
              </Card>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}
