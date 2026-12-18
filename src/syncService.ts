import { Visit } from './types';

export interface SyncResult {
  ok: boolean;
  error?: string;
}

export type SyncTransport = (visit: Visit) => Promise<SyncResult>;

export const fakeRemoteApi: SyncTransport = async (_visit: Visit) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const success = Math.random() >= 0.5;
  return success
    ? { ok: true }
    : { ok: false, error: 'Network timeout (simulated)' };
};

export async function syncVisit(
  visit: Visit,
  transport: SyncTransport = fakeRemoteApi
): Promise<Visit> {
  if (visit.syncStatus === 'synced') return visit;

  try {
    const result = await transport(visit);
    if (result.ok) {
      return {
        ...visit,
        syncStatus: 'synced',
        lastError: undefined,
      };
    }
    return {
      ...visit,
      syncStatus: 'failed',
      retryCount: visit.retryCount + 1,
      lastError: result.error ?? 'Unknown sync error',
    };
  } catch (err) {
    return {
      ...visit,
      syncStatus: 'failed',
      retryCount: visit.retryCount + 1,
      lastError: err instanceof Error ? err.message : 'Unexpected network error',
    };
  }
}

export async function syncUnsyncedVisits(
  visits: Visit[],
  transport: SyncTransport = fakeRemoteApi
): Promise<Visit[]> {
  const updated: Visit[] = [];
  for (const visit of visits) {
    if (visit.syncStatus === 'pending' || visit.syncStatus === 'failed') {
      const result = await syncVisit(visit, transport);
      updated.push(result);
    } else {
      updated.push(visit);
    }
  }
  return updated;
}
