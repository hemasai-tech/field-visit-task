export type VisitOutcome = 'Order Placed' | 'Follow Up' | 'Not Interested';

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface Visit {
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  createdAt: string;
  syncStatus: SyncStatus;
  retryCount: number;
  lastError?: string;
}
