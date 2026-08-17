import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useTheme } from "../../src/theme";
import { staggerDelay } from "../../src/theme/motion";
import { useSettingsStore } from "../../src/store/settingsStore";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { PressableScale } from "../../src/components/PressableScale";
import { PeriodShareBreakdown } from "../../src/components/PeriodShareBreakdown";
import { listRooms, type Room } from "../../src/data/rooms";
import { listRoommates, type Roommate } from "../../src/data/roommates";
import { listPeriods, type Period } from "../../src/data/periods";
import { formatMoney } from "../../src/lib/money";

export default function PeriodsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const currency = useSettingsStore((s) => s.currency);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      listRooms().then(setRooms);
      listRoommates().then(setRoommates);
      listPeriods().then(setPeriods);
    }, [])
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          paddingBottom: theme.spacing.xxxl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Periods" subtitle="Every billing period, and exactly how it was split." />

        {periods.length === 0 ? (
          <EmptyState title="No periods yet" description="Create your first period from the Home tab." />
        ) : (
          <View style={{ gap: theme.spacing.sm }}>
            {periods.map((period, i) => {
              const expanded = expandedId === period.id;
              return (
                <Animated.View key={period.id} entering={FadeInDown.delay(staggerDelay(i)).duration(400)}>
                  <Card>
                    <PressableScale onPress={() => setExpandedId(expanded ? null : period.id)}>
                      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: theme.colors.ink, ...theme.typography.body }}>{period.label}</Text>
                          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                            {period.start_date} → {period.end_date}
                          </Text>
                        </View>
                        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginRight: theme.spacing.sm }}>
                          {formatMoney(period.total_rent, currency)}
                        </Text>
                        {expanded ? (
                          <ChevronUp size={20} color={theme.colors.inkFaint} />
                        ) : (
                          <ChevronDown size={20} color={theme.colors.inkFaint} />
                        )}
                      </View>
                    </PressableScale>

                    {expanded ? (
                      <View style={{ marginTop: theme.spacing.lg }}>
                        <PeriodShareBreakdown period={period} rooms={rooms} roommates={roommates} currency={currency} />
                      </View>
                    ) : null}
                  </Card>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
