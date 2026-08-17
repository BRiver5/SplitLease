import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../src/theme";
import { useSettingsStore } from "../../src/store/settingsStore";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { AnimatedCounter } from "../../src/components/AnimatedCounter";
import { BarChart, type BarDatum } from "../../src/components/BarChart";
import { DonutChart, type DonutSegment } from "../../src/components/DonutChart";
import { Heatmap, type HeatmapCell } from "../../src/components/Heatmap";
import { listRooms, type Room } from "../../src/data/rooms";
import { listRoommates, type Roommate } from "../../src/data/roommates";
import { listPeriods, type Period } from "../../src/data/periods";
import { computeShares, eachDateInRange, isActiveOnDate, type SplitRoom, type SplitRoommate } from "../../src/lib/splitlease";
import { formatMoney } from "../../src/lib/money";
import { formatDateLabel, todayIso } from "../../src/lib/dates";
import { mixHex } from "../../src/lib/color";

export default function StatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const currency = useSettingsStore((s) => s.currency);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);

  useFocusEffect(
    useCallback(() => {
      listRooms().then(setRooms);
      listRoommates().then(setRoommates);
      listPeriods().then(setPeriods);
    }, [])
  );

  if (periods.length === 0 || roommates.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top + theme.spacing.lg, paddingHorizontal: theme.spacing.lg }}>
        <ScreenHeader title="Stats" />
        <EmptyState title="Nothing to show yet" description="Add roommates and a billing period to see stats here." />
      </View>
    );
  }

  const splitRooms: SplitRoom[] = rooms.map((r) => ({ id: r.id, weight: r.weight }));
  const splitRoommates: SplitRoommate[] = roommates.map((r) => ({
    id: r.id,
    room_id: r.room_id,
    move_in_date: r.move_in_date,
    move_out_date: r.move_out_date,
  }));

  const totalCollected = periods.reduce((sum, p) => sum + p.total_rent, 0);

  const chronological = [...periods].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const barData: BarDatum[] = chronological.slice(-7).map((p) => ({
    label: formatDateLabel(p.start_date),
    value: p.total_rent,
  }));

  const allTimeTotals = new Map<string, number>();
  for (const period of periods) {
    const { perRoommate } = computeShares(
      { start_date: period.start_date, end_date: period.end_date, total_rent: period.total_rent },
      splitRoommates,
      splitRooms
    );
    for (const [id, amount] of perRoommate) {
      allTimeTotals.set(id, (allTimeTotals.get(id) ?? 0) + amount);
    }
  }
  const donutSegments: DonutSegment[] = roommates
    .filter((r) => (allTimeTotals.get(r.id) ?? 0) > 0)
    .map((r) => ({ value: allTimeTotals.get(r.id) ?? 0, color: r.color }));

  const today = todayIso();
  const heatmapStart = new Date(Date.now() - 83 * 86_400_000).toISOString().slice(0, 10);
  const heatmapDates = eachDateInRange(heatmapStart, today);
  const occupancyByDay = heatmapDates.map((date) => splitRoommates.filter((r) => isActiveOnDate(r, date)).length);
  const maxOccupancy = Math.max(1, ...occupancyByDay);
  const heatmapCells: HeatmapCell[] = heatmapDates.map((date, i) => ({
    key: date,
    intensity: occupancyByDay[i] / maxOccupancy,
  }));

  const sortedByRent = [...periods].sort((a, b) => b.total_rent - a.total_rent);
  const mostExpensive = sortedByRent[0];
  const cheapest = sortedByRent[sortedByRent.length - 1];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
        paddingBottom: theme.spacing.xxxl,
      }}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader title="Stats" subtitle="How the house's rent has actually broken down." />

      <View style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <AnimatedCounter
            value={totalCollected}
            formatter={(v) => {
              "worklet";
              return `${currency}${Math.round(v)}`;
            }}
            style={{ ...theme.typography.title, color: theme.colors.ink }}
          />
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginTop: theme.spacing.xs }}>Total collected</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <AnimatedCounter
            value={periods.length}
            style={{ ...theme.typography.title, color: theme.colors.ink }}
          />
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginTop: theme.spacing.xs }}>Periods tracked</Text>
        </Card>
      </View>

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>Rent per period</Text>
        <BarChart data={barData} color={theme.colors.accent} />
      </Card>

      <Card style={{ marginBottom: theme.spacing.lg, alignItems: "center" }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, alignSelf: "flex-start", marginBottom: theme.spacing.md }}>
          All-time split by roommate
        </Text>
        <DonutChart segments={donutSegments} />
        <View style={{ marginTop: theme.spacing.md, width: "100%", gap: theme.spacing.xs }}>
          {roommates
            .filter((r) => (allTimeTotals.get(r.id) ?? 0) > 0)
            .map((r) => (
              <View key={r.id} style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.sm }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: r.color }} />
                <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, flex: 1 }}>{r.name}</Text>
                <Text style={{ color: theme.colors.ink, ...theme.typography.caption }}>
                  {formatMoney(allTimeTotals.get(r.id) ?? 0, currency)}
                </Text>
              </View>
            ))}
        </View>
      </Card>

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>
          Occupancy — last 12 weeks
        </Text>
        <Heatmap
          cells={heatmapCells}
          colorForIntensity={(intensity) =>
            intensity === 0 ? theme.colors.surfaceAlt : mixHex(theme.colors.surfaceAlt, theme.colors.accent, 0.25 + intensity * 0.75)
          }
        />
      </Card>

      {mostExpensive && cheapest && mostExpensive.id !== cheapest.id ? (
        <Card>
          <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.sm }}>Best and worst</Text>
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body }}>
            Most expensive: {mostExpensive.label} at {formatMoney(mostExpensive.total_rent, currency)}
          </Text>
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.xs }}>
            Cheapest: {cheapest.label} at {formatMoney(cheapest.total_rent, currency)}
          </Text>
        </Card>
      ) : null}
    </ScrollView>
  );
}
