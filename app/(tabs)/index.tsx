import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../src/theme";
import { useSettingsStore } from "../../src/store/settingsStore";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { Fab } from "../../src/components/Fab";
import { NewPeriodModal } from "../../src/components/NewPeriodModal";
import { PeriodShareBreakdown } from "../../src/components/PeriodShareBreakdown";
import { AnimatedRing } from "../../src/components/AnimatedRing";
import { AnimatedCounter } from "../../src/components/AnimatedCounter";
import { SuccessBurst } from "../../src/components/SuccessBurst";
import { listRooms, type Room } from "../../src/data/rooms";
import { listRoommates, type Roommate } from "../../src/data/roommates";
import { listPeriods, type Period } from "../../src/data/periods";
import { eachDateInRange } from "../../src/lib/splitlease";
import { todayIso } from "../../src/lib/dates";

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const currency = useSettingsStore((s) => s.currency);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [burstVisible, setBurstVisible] = useState(false);

  const load = useCallback(() => {
    listRooms().then(setRooms);
    listRoommates().then(setRoommates);
    listPeriods().then(setPeriods);
  }, []);

  useFocusEffect(load);

  const today = todayIso();
  const current = periods.find((p) => p.start_date <= today && today <= p.end_date) ?? null;

  const totalDays = current ? eachDateInRange(current.start_date, current.end_date).length : 0;
  const elapsedDays = current ? eachDateInRange(current.start_date, today).length : 0;
  const remainingDays = current ? eachDateInRange(today, current.end_date).length - 1 : 0;
  const progress = totalDays > 0 ? elapsedDays / totalDays : 0;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
        }}
      >
        <ScreenHeader title="SplitLease" subtitle="Fair rent, split by room and days actually lived." />

        {current ? (
          <>
            <Card style={{ alignItems: "center", marginBottom: theme.spacing.lg }}>
              <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label }}>{current.label.toUpperCase()}</Text>
              <AnimatedRing
                progress={progress}
                size={132}
                strokeWidth={14}
                color={theme.colors.accent}
                trackColor={theme.colors.surfaceAlt}
                style={{ marginVertical: theme.spacing.md }}
              >
                <AnimatedCounter
                  value={Math.max(0, remainingDays)}
                  formatter={(v) => {
                    "worklet";
                    return `${Math.round(v)}`;
                  }}
                  style={{ ...theme.typography.display, color: theme.colors.ink, textAlign: "center" }}
                />
                <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>days left</Text>
              </AnimatedRing>
              <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                {current.start_date} → {current.end_date}
              </Text>
            </Card>

            <PeriodShareBreakdown period={current} rooms={rooms} roommates={roommates} currency={currency} todayDate={today} />
          </>
        ) : (
          <EmptyState
            title="No active period"
            description="Start a new billing period to see how this month's rent splits up."
          />
        )}
      </View>

      <Fab bottom={insets.bottom + theme.spacing.xl} onPress={() => setModalVisible(true)} />

      <NewPeriodModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onCreated={() => {
          setModalVisible(false);
          load();
          setBurstVisible(true);
        }}
      />

      {burstVisible ? (
        <View style={{ position: "absolute", top: "45%", alignSelf: "center" }} pointerEvents="none">
          <SuccessBurst visible={burstVisible} onDone={() => setBurstVisible(false)} />
        </View>
      ) : null}
    </View>
  );
}
