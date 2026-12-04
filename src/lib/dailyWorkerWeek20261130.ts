import { supabase } from '@/integrations/supabase/client';

const entries = [
  {
    worker_name: 'Gustavo', period_start: '2026-11-30', period_end: '2026-12-04',
    work_days: [
      { date: '2026-11-30', hours: 7.5, amount: 113.75, mealTaken: false, note: 'Saiu as 16h30' },
      { date: '2026-12-01', hours: 9, amount: 132.5, mealTaken: false, note: '' },
      { date: '2026-12-02', hours: 9, amount: 132.5, mealTaken: false, note: '' },
      { date: '2026-12-03', hours: 8, amount: 120, mealTaken: false, note: '' },
      { date: '2026-12-04', hours: 8, amount: 120, mealTaken: false, note: '' },
    ],
    labor_amount: 618.75, payments: [], notes: 'Total apurado informado pelo usuario. Pagamento nao confirmado.',
    source_key: 'diarista-20261130-gustavo',
  },
  {
    worker_name: 'Antônio', period_start: '2026-11-30', period_end: '2026-12-04',
    work_days: ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']
      .map(date => ({ date, hours: 8, amount: 120, mealTaken: false, note: '' })),
    labor_amount: 600, payments: [], notes: 'Cinco diarias de R$ 120,00. Pagamento nao confirmado.',
    source_key: 'diarista-20261130-antonio',
  },
  {
    worker_name: 'Cauã', period_start: '2026-11-30', period_end: '2026-12-04',
    work_days: [
      ...['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03']
        .map(date => ({ date, hours: 9, amount: 132.5, mealTaken: false, note: '' })),
      { date: '2026-12-04', hours: 8, amount: 120, mealTaken: false, note: '' },
    ],
    labor_amount: 650,
    payments: [{ date: '2026-12-03', amount: 50, kind: 'Adiantamento', note: 'Pix informado pelo usuario; comprovante pendente' }],
    notes: 'Total apurado de R$ 650,00. Restam R$ 600,00 sem pagamento confirmado.',
    source_key: 'diarista-20261130-caua',
  },
  {
    worker_name: 'Mário', period_start: '2026-12-02', period_end: '2026-12-04',
    work_days: [
      { date: '2026-12-02', hours: 9, amount: 132.5, mealTaken: false, note: '' },
      { date: '2026-12-03', hours: 5, amount: 62.5, mealTaken: false, note: 'Sem adicional de alimentacao; valor confirmado pelo usuario' },
      { date: '2026-12-04', hours: 9, amount: 132.5, mealTaken: false, note: '' },
    ],
    labor_amount: 327.5,
    payments: [{ date: '2026-12-02', amount: 50, kind: 'Adiantamento', note: 'Pix informado pelo usuario; comprovante pendente' }],
    notes: 'Total apurado de R$ 327,50 conforme confirmado pelo usuario. Restam R$ 277,50 sem pagamento confirmado.',
    source_key: 'diarista-20261202-mario',
  },
] as const;

const normalize = (value: string) => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export async function ensureDailyWorkerWeek20261130() {
  for (const entry of entries) {
    const { data, error } = await supabase.from('daily_worker_settlements')
      .select('worker_name, source_key, period_start, period_end')
      .lte('period_start', entry.period_end).gte('period_end', entry.period_start);
    if (error) throw error;
    if (data?.some(row => row.source_key === entry.source_key || normalize(row.worker_name) === normalize(entry.worker_name))) continue;
    const { error: insertError } = await supabase.from('daily_worker_settlements').insert({
      ...entry,
      work_days: [...entry.work_days],
      payments: [...entry.payments],
      meal_amount: 0,
      carry_advance: 0,
    });
    if (insertError && insertError.code !== '23505') throw insertError;
  }
}
