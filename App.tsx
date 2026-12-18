import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Visit, VisitOutcome } from "./src/types";
import { loadVisits, saveVisits, getTodaysVisits } from "./src/storage";
import { syncVisit, syncUnsyncedVisits } from "./src/syncService";
import VisitsListScreen from "./src/screens/VisitsListScreen";
import LogVisitScreen from "./src/screens/LogVisitScreen";

export type RootStackParamList = {
  VisitsList: undefined;
  LogVisit: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // fetch the visits already saved initially
  useEffect(() => {
    const fetchSavedVisits = async () => {
      const stored = await loadVisits();
      setVisits(stored);
    };
    fetchSavedVisits();
  }, []);

  // Helper: update React state and AsyncStorage together
  const saveAllVisits = async (nextVisits: Visit[]) => {
    setVisits(nextVisits);
    await saveVisits(nextVisits);
  };

  // Helper: replace one visit by id in both state and storage
  const updateOneVisit = async (updatedVisit: Visit) => {
    setVisits((prev) => {
      const next = prev.map((v) =>
        v.id === updatedVisit.id ? updatedVisit : v,
      );
      saveVisits(next);
      return next;
    });
  };

  const handleSaveVisit = async (data: {
    shopName: string;
    outcome: VisitOutcome;
    note: string;
  }) => {
    const newVisit: Visit = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      shopName: data.shopName,
      outcome: data.outcome,
      note: data.note,
      createdAt: new Date().toISOString(),
      syncStatus: "pending",
      retryCount: 0,
    };

    // 1. Save locally first so data is never lost
    await saveAllVisits([newVisit, ...visits]);

    // 2. Try syncing to the fake API in the background
    const syncedVisit = await syncVisit(newVisit);
    await updateOneVisit(syncedVisit);
  };

  const handleRetryOne = async (id: string) => {
    const target = visits.find((v) => v.id === id);
    if (!target) return;

    // Show "Syncing..." badge immediately
    await updateOneVisit({ ...target, syncStatus: "syncing" });

    const syncedVisit = await syncVisit(target);
    await updateOneVisit(syncedVisit);
  };

  const handleRetryAll = async () => {
    setIsSyncing(true);
    try {
      const updated = await syncUnsyncedVisits(visits);
      await saveAllVisits(updated);
    } finally {
      setIsSyncing(false);
    }
  };

  const todaysVisits = getTodaysVisits(visits);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="VisitsList" options={{ title: "Today's Visits" }}>
          {({ navigation }) => (
            <VisitsListScreen
              visits={todaysVisits}
              isSyncing={isSyncing}
              onAddPress={() => navigation.navigate("LogVisit")}
              onRetryAll={handleRetryAll}
              onRetryOne={handleRetryOne}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="LogVisit" options={{ title: "Log a Visit" }}>
          {({ navigation }) => (
            <LogVisitScreen
              onSave={async (data) => {
                handleSaveVisit(data);
                navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
