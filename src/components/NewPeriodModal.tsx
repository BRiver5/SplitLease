import { useState } from "react";
import { Text, View } from "react-native";
import { useTheme } from "../theme";
import { monthRange } from "../lib/dates";
import { addPeriod } from "../data/periods";
import { FormModal } from "./FormModal";
import { FormField } from "./FormField";
import { Chip } from "./Chip";
import { PrimaryButton } from "./PrimaryButton";

export function NewPeriodModal({
  visible,
  onClose,
  onCreated,
}: {
  visible: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const theme = useTheme();
  const [label, setLabel] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [totalRent, setTotalRent] = useState("");
  const [preset, setPreset] = useState<"this" | "next" | null>(null);
  const [error, setError] = useState("");

  function applyPreset(which: "this" | "next") {
    const offset = which === "this" ? 0 : 1;
    const range = monthRange(offset);
    setLabel(range.label);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    setPreset(which);
  }

  function reset() {
    setLabel("");
    setStartDate("");
    setEndDate("");
    setTotalRent("");
    setPreset(null);
    setError("");
  }

  async function submit() {
    const rent = Number(totalRent);
    if (!label.trim()) return setError("Give this period a name.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      return setError("Dates must look like 2026-08-01.");
    }
    if (startDate > endDate) return setError("Start date must be before end date.");
    if (!rent || rent <= 0) return setError("Total rent must be a positive number.");

    await addPeriod({ label: label.trim(), startDate, endDate, totalRent: rent });
    reset();
    onCreated();
  }

  return (
    <FormModal
      visible={visible}
      title="New period"
      onClose={() => {
        reset();
        onClose();
      }}
    >
      <View style={{ flexDirection: "row", gap: theme.spacing.sm, marginBottom: theme.spacing.lg }}>
        <Chip label="This month" selected={preset === "this"} onPress={() => applyPreset("this")} />
        <Chip label="Next month" selected={preset === "next"} onPress={() => applyPreset("next")} />
      </View>

      <FormField label="Label" value={label} onChangeText={setLabel} placeholder="August 2026" />
      <FormField label="Start date" value={startDate} onChangeText={setStartDate} placeholder="2026-08-01" />
      <FormField label="End date" value={endDate} onChangeText={setEndDate} placeholder="2026-08-31" />
      <FormField label="Total rent" value={totalRent} onChangeText={setTotalRent} placeholder="1800" keyboardType="decimal-pad" />

      {error ? (
        <Text style={{ color: theme.colors.danger, ...theme.typography.caption, marginBottom: theme.spacing.md }}>{error}</Text>
      ) : null}

      <PrimaryButton label="Create period" onPress={submit} />
    </FormModal>
  );
}
