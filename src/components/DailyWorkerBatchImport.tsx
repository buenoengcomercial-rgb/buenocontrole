import { useState } from 'react';
import { FileUp } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/format';
import { parseDailyWorkerBatch, workerBatchKey } from '@/lib/dailyWorkerBatch';

export default function DailyWorkerBatchImport({ onImported }: { onImported: () => Promise<void> }) {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<ReturnType<typeof parseDailyWorkerBatch>>([]);
  if (!isAdmin) return null;

  const read = async (file?: File) => {
    setRows([]);
    if (!file) return;
    try { setRows(parseDailyWorkerBatch(JSON.parse(await file.text()))); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Arquivo inválido.'); }
  };

  const save = async () => {
    setBusy(true);
    try {
      const starts = rows.map(row => row.period_start).sort();
      const ends = rows.map(row => row.period_end).sort();
      const { data: existing, error } = await supabase.from('daily_worker_settlements')
        .select('worker_name,period_start,period_end')
        .lte('period_start', ends[ends.length - 1]).gte('period_end', starts[0]);
      if (error) throw new Error(error.message);
      const pending = rows.filter(row => !(existing ?? []).some(prior =>
        workerBatchKey(prior.worker_name) === workerBatchKey(row.worker_name) &&
        prior.period_start <= row.period_end && prior.period_end >= row.period_start));
      let added = 0;
      if (pending.length) {
        const { data, error: writeError } = await supabase.from('daily_worker_settlements')
          .upsert(pending, { onConflict: 'source_key', ignoreDuplicates: true }).select('id');
        if (writeError) throw new Error(writeError.message);
        added = data?.length ?? 0;
      }
      toast.success(`${added} apuração(ões) registrada(s); ${rows.length - added} sobreposta(s) ou já existente(s), sem alteração.`);
      setRows([]);
      setOpen(false);
      await onImported();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro na importação.');
    } finally { setBusy(false); }
  };

  return <>
    <Button variant="outline" onClick={() => { setRows([]); setOpen(true); }}><FileUp className="mr-2 h-4 w-4" />Importar diárias</Button>
    <Dialog open={open} onOpenChange={value => { if (!busy) setOpen(value); }}>
      <DialogContent>
        <DialogHeader><DialogTitle>Importar apurações de diaristas</DialogTitle></DialogHeader>
        <input type="file" aria-label="Arquivo de diárias" accept="application/json,.json" disabled={busy} onChange={event => void read(event.target.files?.[0])} />
        <div className="max-h-60 overflow-y-auto text-sm">{rows.map(row =>
          <p key={row.source_key}>{row.worker_name} · {formatCurrency(row.labor_amount)} apurado · {formatCurrency(row.payments.reduce((sum, payment) => sum + payment.amount, 0))} pago</p>)}</div>
        <DialogFooter><Button disabled={busy || !rows.length} onClick={() => void save()}>Confirmar importação</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
