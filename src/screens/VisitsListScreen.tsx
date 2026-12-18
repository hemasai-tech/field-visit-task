import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Visit } from "../types";
import VisitCard from "../components/VisitCard";

interface Props {
  visits: Visit[];
  isSyncing: boolean;
  onAddPress: () => void;
  onRetryAll: () => void;
  onRetryOne: (id: string) => void;
}

const VisitsListScreen = ({
  visits,
  isSyncing,
  onAddPress,
  onRetryAll,
  onRetryOne,
}: Props) => {
  const unsyncedCount = visits.filter(
    (v) => v.syncStatus === "pending" || v.syncStatus === "failed",
  ).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.subtitle}>
            {visits.length} visit{visits.length === 1 ? "" : "s"} today
            {unsyncedCount > 0
              ? ` • ${unsyncedCount} unsynced`
              : " • All synced"}
          </Text>

          {unsyncedCount > 0 && (
            <TouchableOpacity
              style={styles.retryAllBtn}
              onPress={onRetryAll}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.retryAllText}>
                  Retry Sync ({unsyncedCount})
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={visits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={
            visits.length === 0 ? styles.emptyContainer : styles.list
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No visits logged today. Tap "+ Log Visit" to add one.
            </Text>
          }
          renderItem={({ item }) => (
            <VisitCard item={item} onRetry={onRetryOne} />
          )}
        />

        <TouchableOpacity style={styles.fab} onPress={onAddPress}>
          <Text style={styles.fabText}>+ Log Visit</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, backgroundColor: "#F5F6F8" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  subtitle: { fontSize: 14, color: "#4B5563", fontWeight: "500" },
  retryAllBtn: {
    backgroundColor: "#111827",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryAllText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  list: { padding: 16, paddingBottom: 100 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    backgroundColor: "#111827",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 999,
    elevation: 4,
  },
  fabText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});

export default VisitsListScreen;
