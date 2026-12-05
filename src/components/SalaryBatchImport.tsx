import { useState } from 'react';
import { FileUp } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatCurrency } from '@/lib/format';

type SalaryRow = {
  employee: string;
  month: string;
  grossSalary: number;
  advanceDiscount: number;
  otherDiscounts: number;
  otherAdditions: number;
  netSalary: number;
  paymentDate: string;
  paymentMethod: string;
  notes: string;
};

const cents = (value: number) => Math.round(value * 100);
const normalize = (value: string) => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ');
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`));

function parseRows(value: unknown): SalaryRow[] {
  if (!Array.isArray(value) || value.length === 0) throw new Error('O arquivo deve conter uma lista de pagamentos.');
  const keys = new Set<string>();
  return value.map((item, index) => {
    const row = item as Partial<SalaryRow>;
    if (!row || typeof row !== 'object' || typeof row.employee !== 'string' || !row.employee.trim() ||
        typeof row.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month) ||
        typeof row.paymentDate !== 'string' || !validDate(row.paymentDate) ||
        typeof row.paymentMethod !== 'string' || typeof row.notes !== 'string' ||
        !(['grossSalary', 'advanceDiscount', 'otherDiscounts', 'otherAdditions', 'netSalary'] as const)
          .every(key => typeof row[key] === 'number' && Number.isFinite(row[key]) && row[key] >= 0) ||
        row.netSalary! <= 0 ||
        cents(row.grossSalary! - row.advanceDiscount! - row.otherDiscounts! + row.otherAdditions!) !== cents(row.netSalary!)) {
      throw new Error(`Pagamento ${index + 1} inválido ou com cálculo divergente.`);
    }
    const key = `${normalize(row.employee)}:${row.month}`;
    if (keys.has(key)) throw new Error(`Funcionário e competência repetidos no arquivo: ${row.employee}.`);
    keys.add(key);
    return row as SalaryRow;
  });
}

export default function SalaryBatchImport() {
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<SalaryRow[]>([]);
  const [busy, setBusy] = useState(false);

  if (!isAdmin) return null;

  const readFile = async (file?: File) => {
    if (!file) return;
    try {
      setRows(parseRows(JSON.parse(await file.text())));
    } catch (error) {
      setRows([]);
      toast.error(error instanceof Error ? error.message : 'Arquivo inválido.');
    }
  };

  const importRows = async () => {
    setBusy(true);
    let added = 0;
    let skipped = 0;
    try {
      const { data: employees, error: employeeError } = await supabase.from('employees').select('id,name');
      if (employeeError) throw employeeError;
      const { data: existing, error: paymentError } = await supabase.from('salary_payments')
        .select('employee_id,month,net_salary,payment_date').in('month', [...new Set(rows.map(row => row.month))]);
      if (paymentError) throw paymentError;

      const prepared = rows.map(row => {
        const matches = (employees || []).filter(employee => normalize(employee.name) === normalize(row.employee));
        if (matches.length !== 1) throw new Error(`Funcionário não identificado de forma única: ${row.employee}.`);
        const prior = (existing || []).filter(payment => payment.employee_id === matches[0].id && payment.month === row.month);
        if (prior.length > 1 || (prior.length === 1 &&
            (cents(Number(prior[0].net_salary)) !== cents(row.netSalary) || prior[0].payment_date !== row.paymentDate))) {
          throw new Error(`Pagamento anterior divergente para ${row.employee} em ${row.month}; confira antes de importar.`);
        }
        return { row, employeeId: matches[0].id, alreadyRecorded: prior.length === 1 };
      });

      for (const { row, employeeId, alreadyRecorded } of prepared) {
        if (alreadyRecorded) { skipped++; continue; }
        const { data, error } = await supabase.from('salary_payments').insert({
          employee_id: employeeId, month: row.month, gross_salary: row.grossSalary,
          advance_discount: row.advanceDiscount, other_discounts: row.otherDiscounts,
          other_additions: row.otherAdditions, net_salary: row.netSalary,
          payment_date: row.paymentDate, payment_method: row.paymentMethod, notes: row.notes,
        }).select('id').single();
        if (error) throw error;
        if (!data?.id) throw new Error(`O banco não confirmou o lançamento de ${row.employee}.`);
        added++;
      }
      toast.success(`${added} salário(s) registrado(s); ${skipped} já existente(s).`);
      setOpen(false);
      setRows([]);
      if (added) window.location.reload();
    } catch (error) {
      toast.error(`Importação interrompida após ${added} registro(s): ${error instanceof Error ? error.message : 'erro no banco'}`);
    } finally {
      setBusy(false);
    }
  };

  return <>
    <Button variant="outline" onClick={() => setOpen(true)}><FileUp className="mr-2 h-4 w-4" />Importar salários</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Importar salários pagos</DialogTitle></DialogHeader>
      <input aria-label="Arquivo de salários" type="file" accept="application/json,.json" onChange={event => void readFile(event.target.files?.[0])} />
      {rows.length > 0 && <div className="max-h-60 overflow-y-auto text-sm space-y-1">{rows.map(row => <p key={`${row.employee}:${row.month}`}>{row.employee} · {row.month} · {formatCurrency(row.netSalary)} · {row.paymentDate}</p>)}</div>}
      <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button disabled={busy || rows.length === 0} onClick={() => void importRows()}>{busy ? 'Importando...' : 'Confirmar importação'}</Button></DialogFooter>
    </DialogContent></Dialog>
  </>;
}
