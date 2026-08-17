import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useTheme } from "../theme";
import { todayIso } from "../lib/dates";
import { addRoommate, updateRoommate, type Roommate } from "../data/roommates";
import type { Room } from "../data/rooms";
import { FormModal } from "./FormModal";
import { FormField } from "./FormField";
import { Chip } from "./Chip";
import { PrimaryButton } from "./PrimaryButton";

export function RoommateModal({
  visible,
  onClose,
  onSaved,
  rooms,
  existingRoommate,
}: {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  rooms: Room[];
  existingRoommate?: Roommate;
}) {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState<string | null>(null);
  const [moveInDate, setMoveInDate] = useState("");
  const [hasMovedOut, setHasMovedOut] = useState(false);
  const [moveOutDate, setMoveOutDate] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    if (existingRoommate) {
      setName(existingRoommate.name);
      setRoomId(existingRoommate.room_id);
      setMoveInDate(existingRoommate.move_in_date);
      setHasMovedOut(!!existingRoommate.move_out_date);
      setMoveOutDate(existingRoommate.move_out_date ?? "");
    } else {
      setName("");
      setRoomId(rooms[0]?.id ?? null);
      setMoveInDate(todayIso());
      setHasMovedOut(false);
      setMoveOutDate("");
    }
    setError("");
  }, [visible, existingRoommate, rooms]);

  async function submit() {
    if (!name.trim()) return setError("Give this roommate a name.");
    if (!roomId) return setError("Add a room first, then assign it here.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(moveInDate)) return setError("Move-in date must look like 2026-08-01.");
    if (hasMovedOut && !/^\d{4}-\d{2}-\d{2}$/.test(moveOutDate)) return setError("Move-out date must look like 2026-08-15.");
    if (hasMovedOut && moveOutDate < moveInDate) return setError("Move-out date must be after move-in date.");

    if (existingRoommate) {
      await updateRoommate(existingRoommate.id, {
        name: name.trim(),
        roomId,
        moveInDate,
        moveOutDate: hasMovedOut ? moveOutDate : null,
      });
    } else {
      await addRoommate({ name: name.trim(), roomId, moveInDate });
    }
    onSaved();
  }

  if (rooms.length === 0) {
    return (
      <FormModal visible={visible} title="New roommate" onClose={onClose}>
        <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body }}>
          Add a room first — every roommate needs one to split rent by.
        </Text>
      </FormModal>
    );
  }

  return (
    <FormModal visible={visible} title={existingRoommate ? "Edit roommate" : "New roommate"} onClose={onClose}>
      <FormField label="Name" value={name} onChangeText={setName} placeholder="Jordan" />

      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label, marginBottom: theme.spacing.xs }}>Room</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        {rooms.map((r) => (
          <Chip key={r.id} label={r.name} selected={roomId === r.id} onPress={() => setRoomId(r.id)} />
        ))}
      </View>

      <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
        <Chip label="Move-in: today" selected={moveInDate === todayIso()} onPress={() => setMoveInDate(todayIso())} />
      </View>
      <FormField label="Move-in date" value={moveInDate} onChangeText={setMoveInDate} placeholder="2026-08-01" />

      <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
        <Chip label="Already moved out" selected={hasMovedOut} onPress={() => setHasMovedOut(!hasMovedOut)} />
      </View>
      {hasMovedOut ? (
        <FormField label="Move-out date" value={moveOutDate} onChangeText={setMoveOutDate} placeholder="2026-08-15" />
      ) : null}

      {error ? (
        <Text style={{ color: theme.colors.danger, ...theme.typography.caption, marginBottom: theme.spacing.md }}>{error}</Text>
      ) : null}

      <PrimaryButton label={existingRoommate ? "Save changes" : "Add roommate"} onPress={submit} />
    </FormModal>
  );
}
