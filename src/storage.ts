import AsyncStorage from '@react-native-async-storage/async-storage';
import { Visit } from './types';

const STORAGE_KEY = '@field_visits_v1';

export const loadVisits = async (): Promise<Visit[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return []
    }
    return JSON.parse(raw) as Visit[];
  } catch {
    return [];
  }
};

export const saveVisits = async (visits: Visit[]): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(visits));
};

export const getTodaysVisits = (visits: Visit[]): Visit[] => {
  const today = new Date().toISOString().slice(0, 10);
  return visits
    .filter((v) => v.createdAt.slice(0, 10) === today)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};