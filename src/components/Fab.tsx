import { Plus } from "lucide-react-native";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";
import { PressableScale } from "./PressableScale";

export function Fab({ onPress, bottom }: { onPress: () => void; bottom: number }) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={() => {
        haptics.press();
        onPress();
      }}
      style={{
        position: "absolute",
        right: theme.spacing.lg,
        bottom,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: theme.colors.accent,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
      }}
    >
      <Plus size={26} color={theme.colors.onAccent} />
    </PressableScale>
  );
}
