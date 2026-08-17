import { Text, View } from "react-native";
import { useTheme } from "../theme";

type Props = {
  name: string;
  color: string;
  size?: number;
  faded?: boolean; // moved-out roommate — shown but visually de-emphasized
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

export function RoommateAvatar({ name, color, size = 40, faded = false }: Props) {
  const theme = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: faded ? 0.4 : 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: theme.colors.onAccent, fontSize: size * 0.38, fontWeight: "700" }}>{initials(name)}</Text>
    </View>
  );
}
