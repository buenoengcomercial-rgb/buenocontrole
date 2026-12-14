type Day = { date: string; hours: number; amount?: number; mealTaken: boolean; note: string };
type Payment = { date: string | null; amount: number; kind: string; note: string };
type Row = {
  worker_name: string; period_start: string; period_end: string;
  work_days: Day[]; labor_amount: number; payments: Payment[]; notes: string;
};

export const workerBatchKey = (name: string) => name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
const date = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(time.getTime()) && time.toISOString().slice(0, 10) === value;
};
const money = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n < 1e10 && Math.abs(n * 100 - Math.round(n * 100)) < 0.0001;

export function parseDailyWorkerBatch(value: unknown) {
  if (!Array.isArray(value) || !value.length || value.length > 100) throw new Error('Lote inválido.');
  const rows: Array<Row & { source_key: string; meal_amount: number; carry_advance: number }> = [];
  for (const [index, item] of value.entries()) {
    const row = item as Row | null;
    if (!row || typeof row.worker_name !== 'string' || !workerBatchKey(row.worker_name) ||
      !date(row.period_start) || !date(row.period_end) || row.period_start > row.period_end ||
      !money(row.labor_amount) || typeof row.notes !== 'string' ||
      !Array.isArray(row.work_days) || !row.work_days.length || !row.work_days.every(d =>
        d && date(d.date) && d.date >= row.period_start && d.date <= row.period_end &&
        Number.isFinite(d.hours) && d.hours > 0 && d.hours <= 24 && typeof d.mealTaken === 'boolean' &&
        typeof d.note === 'string' && (d.amount === undefined || money(d.amount))) ||
      new Set(row.work_days.map(d => d.date)).size !== row.work_days.length ||
      !Array.isArray(row.payments) || !row.payments.every(p => p && (p.date === null || date(p.date)) &&
        money(p.amount) && p.amount > 0 && ['Saldo', 'Adiantamento', 'Outro'].includes(p.kind) && typeof p.note === 'string')) {
      throw new Error(`Apuração inválida na linha ${index + 1}.`);
    }
    const key = workerBatchKey(row.worker_name);
    if (rows.some(prior => workerBatchKey(prior.worker_name) === key &&
      prior.period_start <= row.period_end && prior.period_end >= row.period_start)) {
      throw new Error(`Períodos sobrepostos para ${row.worker_name}.`);
    }
    rows.push({
      worker_name: row.worker_name.trim(), period_start: row.period_start, period_end: row.period_end,
      work_days: row.work_days, labor_amount: row.labor_amount, payments: row.payments, notes: row.notes,
      source_key: `diarista-batch:${key}:${row.period_start}:${row.period_end}`, meal_amount: 0, carry_advance: 0,
    });
  }
  return rows;
}
