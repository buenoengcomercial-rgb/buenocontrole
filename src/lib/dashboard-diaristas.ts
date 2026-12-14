import type { Tables } from '@/integrations/supabase/types';
import { formatDate } from '@/lib/format';

export type DailyWorkerPayrollRow = Pick<Tables<'daily_worker_settlements'>, 'worker_name' | 'period_end' | 'payments'>;

export function dailyWorkerPaymentsByMonth(rows: readonly DailyWorkerPayrollRow[]) {
  const months = new Map<string, { label: string; value: number; description: string }[]>();
  for (const row of rows) {
    if (!Array.isArray(row.payments)) continue;
    for (const payment of row.payments) {
      if (!payment || typeof payment !== 'object' || Array.isArray(payment)) continue;
      if (typeof payment.amount !== 'number' && typeof payment.amount !== 'string') continue;
      const amount = Number(payment.amount);
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const date = typeof payment.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(payment.date) &&
        Number.isFinite(Date.parse(payment.date)) ? payment.date : null;
      const month = (date ?? row.period_end).slice(0, 7);
      const entries = months.get(month) ?? [];
      entries.push({
        label: row.worker_name,
        value: amount,
        description: date ? `Pago em ${formatDate(date)}` : 'Data não informada; mês de fechamento da apuração',
      });
      months.set(month, entries);
    }
  }
  return months;
}
