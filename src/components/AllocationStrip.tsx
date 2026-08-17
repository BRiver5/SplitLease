import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from "react-native-reanimated";
import { useTheme } from "../theme";
import { staggerDelay } from "../theme/motion";

export type AllocationDay = {
  date: string; // YYYY-MM-DD
  segments: { color: string; weight: number }[]; // empty = nobody active that day
};

// Сигнатурный виджет SplitLease: горизонтальная лента дней периода, каждый
// день — вертикальный столбик, разбитый на цветные сегменты по факту
// присутствия соседей в этот конкретный день (не по среднему за период).
// Когда сосед выезжает, его сегмент исчезает из последующих дней и доли
// оставшихся визуально растут прямо на ленте — это и есть переаллокация
// остатка аренды, показанная как факт, а не отдельный текстовый вывод.
function DayColumn({
  day,
  index,
  isToday,
  height,
  width,
  emptyColor,
}: {
  day: AllocationDay;
  index: number;
  isToday: boolean;
  height: number;
  width: number;
  emptyColor: string;
}) {
  const theme = useTheme();
  const grow = useSharedValue(0);

  useEffect(() => {
    grow.value = 0;
    grow.value = withDelay(staggerDelay(index, 18, 24), withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [day.segments.length]);

  const style = useAnimatedStyle(() => ({ height: height * grow.value }));

  const totalWeight = day.segments.reduce((sum, s) => sum + s.weight, 0);

  return (
    <View style={{ alignItems: "center", width }}>
      <View style={{ height, width, justifyContent: "flex-end" }}>
        <Animated.View
          style={[
            {
              width,
              borderRadius: theme.radius.sm,
              overflow: "hidden",
              flexDirection: "column-reverse",
              backgroundColor: totalWeight > 0 ? "transparent" : emptyColor,
              borderWidth: totalWeight > 0 ? 0 : 1,
              borderColor: theme.colors.border,
              borderStyle: totalWeight > 0 ? "solid" : "dashed",
            },
            style,
          ]}
        >
          {totalWeight > 0
            ? day.segments.map((seg, i) => (
                <View
                  key={i}
                  style={{
                    flex: seg.weight,
                    width,
                    backgroundColor: seg.color,
                    marginTop: i === 0 ? 0 : 2,
                  }}
                />
              ))
            : null}
        </Animated.View>
      </View>
      <View
        style={{
          marginTop: theme.spacing.xs,
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: isToday ? theme.colors.accent : "transparent",
        }}
      />
    </View>
  );
}

export function AllocationStrip({
  days,
  todayDate,
  barHeight = 72,
  barWidth = 12,
  gap = 5,
}: {
  days: AllocationDay[];
  todayDate?: string;
  barHeight?: number;
  barWidth?: number;
  gap?: number;
}) {
  const theme = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ flexDirection: "row", gap, paddingVertical: theme.spacing.xs }}>
        {days.map((day, i) => (
          <DayColumn
            key={day.date}
            day={day}
            index={i}
            isToday={day.date === todayDate}
            height={barHeight}
            width={barWidth}
            emptyColor={theme.colors.surfaceAlt}
          />
        ))}
      </View>
    </ScrollView>
  );
}

export function AllocationStripLegendHint() {
  const theme = useTheme();
  return (
    <Text style={{ color: theme.colors.inkFaint, ...theme.typography.caption, marginTop: theme.spacing.xs }}>
      Each bar is one day. Colors shift when someone moves in or out.
    </Text>
  );
}
