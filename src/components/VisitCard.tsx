import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Visit, SyncStatus } from "../types";

interface VisitCardProps {
  item: Visit;
  onRetry: (id: string) => void;
}

const STATUS_STYLE: Record<
  SyncStatus,
  { bg: string; text: string; label: string }
> = {
  synced: {
    bg: "#E6F4EA",
    text: "#137333",
    label: "Synced",
  },
  pending: {
    bg: "#FEF7E0",
    text: "#B06000",
    label: "Pending",
  },
  syncing: {
    bg: "#E8F0FE",
    text: "#1967D2",
    label: "Syncing...",
  },
  failed: {
    bg: "#FCE8E6",
    text: "#C5221F",
    label: "Failed",
  },
};

const VisitCard = ({ item, onRetry }: VisitCardProps) => {
  const badge = STATUS_STYLE[item.syncStatus];

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.shopName}>{item.shopName}</Text>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.text }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      <Text style={styles.outcome}>{item.outcome}</Text>
      {item.note ? <Text style={styles.note}>{item.note}</Text> : null}

      <View style={styles.cardFooter}>
        <Text style={styles.time}>
          {new Date(item.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          {item.retryCount > 0 ? ` • Retries: ${item.retryCount}` : ""}
        </Text>

        {item.syncStatus === "failed" && (
          <TouchableOpacity onPress={() => onRetry(item.id)}>
            <Text style={styles.retryLink}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>

      {item.lastError ? (
        <Text style={styles.errorText}>{item.lastError}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  shopName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  outcome: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginTop: 6,
  },
  note: {
    fontSize: 14,
    color: "#4B5563",
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  time: {
    fontSize: 12,
    color: "#6B7280",
  },
  retryLink: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1967D2",
  },
  errorText: {
    fontSize: 12,
    color: "#C5221F",
    marginTop: 4,
  },
});

export default VisitCard;
