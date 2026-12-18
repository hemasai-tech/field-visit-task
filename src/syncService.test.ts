import { syncVisit, syncUnsyncedVisits } from './syncService';
import { Visit } from './types';

const baseVisit = (overrides: Partial<Visit> = {}): Visit => ({
  id: 'v-1',
  shopName: 'Sri Lakshmi Stores',
  outcome: 'Order Placed',
  note: 'Requested 2 cases',
  createdAt: new Date().toISOString(),
  syncStatus: 'pending',
  retryCount: 0,
  ...overrides,
});

describe('syncVisit', () => {
  it('marks a pending visit as synced when transport succeeds', async () => {
    const visit = baseVisit();
    const result = await syncVisit(visit, async () => ({ ok: true }));

    expect(result.syncStatus).toBe('synced');
    expect(result.retryCount).toBe(0);
    expect(result.lastError).toBeUndefined();
  });

  it('marks a visit as failed and increments retryCount when transport fails', async () => {
    const visit = baseVisit();
    const result = await syncVisit(visit, async () => ({
      ok: false,
      error: 'No signal',
    }));

    expect(result.syncStatus).toBe('failed');
    expect(result.retryCount).toBe(1);
    expect(result.lastError).toBe('No signal');
  });

  it('does not re-sync an already synced visit', async () => {
    const transport = jest.fn();
    const visit = baseVisit({ syncStatus: 'synced' });
    const result = await syncVisit(visit, transport);

    expect(transport).not.toHaveBeenCalled();
    expect(result.syncStatus).toBe('synced');
  });
});

describe('syncUnsyncedVisits', () => {
  it('retries only pending and failed visits', async () => {
    const visits: Visit[] = [
      baseVisit({ id: '1', syncStatus: 'synced' }),
      baseVisit({ id: '2', syncStatus: 'pending' }),
      baseVisit({ id: '3', syncStatus: 'failed', retryCount: 1 }),
    ];

    const result = await syncUnsyncedVisits(visits, async (v) =>
      v.id === '2' ? { ok: true } : { ok: false, error: 'Still offline' }
    );

    expect(result[0].syncStatus).toBe('synced');
    expect(result[1].syncStatus).toBe('synced');
    expect(result[2].syncStatus).toBe('failed');
    expect(result[2].retryCount).toBe(2);
  });
});
