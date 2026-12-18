import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { VisitOutcome } from "../types";

const OUTCOMES: VisitOutcome[] = [
  "Order Placed",
  "Follow Up",
  "Not Interested",
];

interface Props {
  onSave: (data: {
    shopName: string;
    outcome: VisitOutcome;
    note: string;
  }) => Promise<void>;
}

const LogVisitScreen = ({ onSave }: Props) => {
  const [shopName, setShopName] = useState("");
  const [outcome, setOutcome] = useState<VisitOutcome>("Order Placed");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    const trimmedShop = shopName.trim();
    if (!trimmedShop) {
      Alert.alert(
        "Shop name required",
        "Please enter the shop name before saving.",
      );
      return;
    }

    setSaving(true);
    try {
      // callback fn for saving the details
      await onSave({ shopName: trimmedShop, outcome, note: note.trim() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.label}>Shop Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Ganesh Kirana Store"
        value={shopName}
        onChangeText={setShopName}
        autoFocus
      />

      <Text style={styles.label}>Outcome</Text>
      <View style={styles.outcomesRow}>
        {OUTCOMES.map((item) => {
          const active = item === outcome;
          return (
            <TouchableOpacity
              key={item}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setOutcome(item)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Note</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Any order details or follow-up notes..."
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSubmit}
        disabled={saving}
      >
        <Text style={styles.saveBtnText}>
          {saving ? "Saving..." : "Save Visit"}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
  },
  textArea: { height: 100 },
  outcomesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
  },
  chipActive: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  chipTextActive: { color: "#fff" },
  saveBtn: {
    marginTop: 24,
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default LogVisitScreen;
