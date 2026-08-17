import { useCallback, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Plus, Trash2 } from "lucide-react-native";
import { useTheme } from "../../src/theme";
import { staggerDelay } from "../../src/theme/motion";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Card } from "../../src/components/Card";
import { EmptyState } from "../../src/components/EmptyState";
import { PressableScale } from "../../src/components/PressableScale";
import { RoommateAvatar } from "../../src/components/RoommateAvatar";
import { RoomModal } from "../../src/components/RoomModal";
import { RoommateModal } from "../../src/components/RoommateModal";
import { listRooms, deleteRoom, type Room } from "../../src/data/rooms";
import { listRoommates, deleteRoommate, type Roommate } from "../../src/data/roommates";

function SectionHeader({ title, onAdd }: { title: string; onAdd: () => void }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing.md }}>
      <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>{title}</Text>
      <PressableScale
        onPress={onAdd}
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: theme.colors.accent,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Plus size={18} color={theme.colors.onAccent} />
      </PressableScale>
    </View>
  );
}

export default function HouseScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [roomModal, setRoomModal] = useState<{ visible: boolean; room?: Room }>({ visible: false });
  const [roommateModal, setRoommateModal] = useState<{ visible: boolean; roommate?: Roommate }>({ visible: false });

  const load = useCallback(() => {
    listRooms().then(setRooms);
    listRoommates().then(setRoommates);
  }, []);

  useFocusEffect(load);

  const roomById = new Map(rooms.map((r) => [r.id, r]));

  function confirmDeleteRoom(room: Room) {
    Alert.alert("Remove room?", `"${room.name}" and any roommates assigned to it will be removed.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => deleteRoom(room.id).then(load) },
    ]);
  }

  function confirmDeleteRoommate(roommate: Roommate) {
    Alert.alert("Remove roommate?", `"${roommate.name}" will be removed from past and future splits.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => deleteRoommate(roommate.id).then(load) },
    ]);
  }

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
        <ScreenHeader title="House" subtitle="Rooms and roommates — the two things a split is built from." />

        <SectionHeader title="Rooms" onAdd={() => setRoomModal({ visible: true })} />
        {rooms.length === 0 ? (
          <EmptyState title="No rooms yet" description="Add a room to give it a rent weight." />
        ) : (
          <View style={{ gap: theme.spacing.sm, marginBottom: theme.spacing.xl }}>
            {rooms.map((room, i) => (
              <Animated.View key={room.id} entering={FadeInDown.delay(staggerDelay(i)).duration(400)}>
                <PressableScale onPress={() => setRoomModal({ visible: true, room })}>
                  <Card style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <View>
                      <Text style={{ color: theme.colors.ink, ...theme.typography.body }}>{room.name}</Text>
                      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>Weight ×{room.weight}</Text>
                    </View>
                    <PressableScale onPress={() => confirmDeleteRoom(room)} style={{ padding: theme.spacing.xs }}>
                      <Trash2 size={18} color={theme.colors.inkFaint} />
                    </PressableScale>
                  </Card>
                </PressableScale>
              </Animated.View>
            ))}
          </View>
        )}

        <SectionHeader title="Roommates" onAdd={() => setRoommateModal({ visible: true })} />
        {roommates.length === 0 ? (
          <EmptyState title="No roommates yet" description="Add the people splitting rent in this house." />
        ) : (
          <View style={{ gap: theme.spacing.sm }}>
            {roommates.map((roommate, i) => (
              <Animated.View key={roommate.id} entering={FadeInDown.delay(staggerDelay(i)).duration(400)}>
                <PressableScale onPress={() => setRoommateModal({ visible: true, roommate })}>
                  <Card style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.md }}>
                    <RoommateAvatar name={roommate.name} color={roommate.color} faded={!!roommate.move_out_date} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.colors.ink, ...theme.typography.body }}>{roommate.name}</Text>
                      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                        {roomById.get(roommate.room_id)?.name ?? "Unknown room"}
                        {roommate.move_out_date ? ` · moved out ${roommate.move_out_date}` : ""}
                      </Text>
                    </View>
                    <PressableScale onPress={() => confirmDeleteRoommate(roommate)} style={{ padding: theme.spacing.xs }}>
                      <Trash2 size={18} color={theme.colors.inkFaint} />
                    </PressableScale>
                  </Card>
                </PressableScale>
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>

      <RoomModal
        visible={roomModal.visible}
        existingRoom={roomModal.room}
        onClose={() => setRoomModal({ visible: false })}
        onSaved={() => {
          setRoomModal({ visible: false });
          load();
        }}
      />
      <RoommateModal
        visible={roommateModal.visible}
        existingRoommate={roommateModal.roommate}
        rooms={rooms}
        onClose={() => setRoommateModal({ visible: false })}
        onSaved={() => {
          setRoommateModal({ visible: false });
          load();
        }}
      />
    </View>
  );
}
