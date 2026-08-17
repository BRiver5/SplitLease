import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useTheme } from "../theme";
import { ROOM_WEIGHT_PRESETS, addRoom, updateRoom, type Room } from "../data/rooms";
import { FormModal } from "./FormModal";
import { FormField } from "./FormField";
import { Chip } from "./Chip";
import { PrimaryButton } from "./PrimaryButton";

export function RoomModal({
  visible,
  onClose,
  onSaved,
  existingRoom,
}: {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  existingRoom?: Room;
}) {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [weight, setWeight] = useState<number | null>(null);
  const [customWeight, setCustomWeight] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    if (existingRoom) {
      setName(existingRoom.name);
      const preset = ROOM_WEIGHT_PRESETS.find((p) => p.weight === existingRoom.weight);
      if (preset) {
        setWeight(existingRoom.weight);
        setUseCustom(false);
      } else {
        setUseCustom(true);
        setCustomWeight(String(existingRoom.weight));
      }
    } else {
      setName("");
      setWeight(1.0);
      setUseCustom(false);
      setCustomWeight("");
    }
    setError("");
  }, [visible, existingRoom]);

  async function submit() {
    const finalWeight = useCustom ? Number(customWeight) : weight;
    if (!name.trim()) return setError("Give the room a name.");
    if (!finalWeight || finalWeight <= 0) return setError("Pick a weight preset or enter a positive number.");

    if (existingRoom) {
      await updateRoom(existingRoom.id, name.trim(), finalWeight);
    } else {
      await addRoom(name.trim(), finalWeight);
    }
    onSaved();
  }

  return (
    <FormModal visible={visible} title={existingRoom ? "Edit room" : "New room"} onClose={onClose}>
      <FormField label="Room name" value={name} onChangeText={setName} placeholder="Bedroom 1" />

      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label, marginBottom: theme.spacing.xs }}>
        Size (sets the rent weight)
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        {ROOM_WEIGHT_PRESETS.map((p) => (
          <Chip
            key={p.label}
            label={`${p.label} · ×${p.weight}`}
            selected={!useCustom && weight === p.weight}
            onPress={() => {
              setUseCustom(false);
              setWeight(p.weight);
            }}
          />
        ))}
        <Chip label="Custom" selected={useCustom} onPress={() => setUseCustom(true)} />
      </View>

      {useCustom ? (
        <FormField label="Custom weight" value={customWeight} onChangeText={setCustomWeight} placeholder="1.1" keyboardType="decimal-pad" />
      ) : null}

      {error ? (
        <Text style={{ color: theme.colors.danger, ...theme.typography.caption, marginBottom: theme.spacing.md }}>{error}</Text>
      ) : null}

      <PrimaryButton label={existingRoom ? "Save changes" : "Add room"} onPress={submit} />
    </FormModal>
  );
}
