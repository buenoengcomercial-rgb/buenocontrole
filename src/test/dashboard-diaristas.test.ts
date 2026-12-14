import { describe, expect, it } from 'vitest';
import { dailyWorkerPaymentsByMonth } from '@/lib/dashboard-diaristas';

describe('daily worker payments in the payroll dashboard', () => {
  it('attributes an advance to its payment month and an undated balance to closing month', () => {
    const months = dailyWorkerPaymentsByMonth([{
      worker_name: 'Diarista A', period_end: '2026-12-04',
      payments: [{ date: '2026-11-30', amount: 100 }, { date: null, amount: 562.5 }],
    }]);
    expect(months.get('2026-11')?.map(entry => entry.value)).toEqual([100]);
    expect(months.get('2026-12')?.map(entry => entry.value)).toEqual([562.5]);
  });

  it('ignores unpaid settlements and malformed values without hiding dated payments', () => {
    const months = dailyWorkerPaymentsByMonth([
      { worker_name: 'A', period_end: '2026-12-11', payments: [] },
      { worker_name: 'B', period_end: '2026-12-11', payments: [null, { amount: true }, { amount: -1 }, { date: '2027-01-02', amount: '75.50' }] },
    ]);
    expect(months.has('2026-12')).toBe(false);
    expect(months.get('2027-01')?.map(entry => entry.value)).toEqual([75.5]);
  });
});
