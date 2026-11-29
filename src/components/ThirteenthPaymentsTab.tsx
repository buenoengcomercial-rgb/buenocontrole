import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Pencil, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useEmployeeData } from '@/context/EmployeeContext';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { formatCurrency, formatDate } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type Payment = Tables<'thirteenth_salary_payments'>;
type Form = {
  employeeId: string;
  recipientKind: 'employee' | 'partner';
  recipientName: string;
  payerCnpj: string;
  referenceYear: number;
  installment: number;
  netAmount: string;
  paymentDate: string;
  paymentMethod: string;
  pixId: string;
  bankDocument: string;
  receiptFilename: string;
  notes: string;
};

const COMPANY_CNPJ = '39973085000120';
const blank = (year: number): Form => ({ employeeId: '', recipientKind: 'employee', recipientName: '', payerCnpj: COMPANY_CNPJ, referenceYear: year, installment: 1, netAmount: '', paymentDate: '', paymentMethod: 'PIX', pixId: '', bankDocument: '', receiptFilename: '', notes: '' });
const asForm = (row: Payment): Form => ({ employeeId: row.employee_id || '', recipientKind: row.recipient_kind as Form['recipientKind'], recipientName: row.recipient_name || '', payerCnpj: row.payer_cnpj, referenceYear: row.reference_year, installment: row.installment, netAmount: String(row.net_amount), paymentDate: row.payment_date, paymentMethod: row.payment_method, pixId: row.pix_id || '', bankDocument: row.bank_document || '', receiptFilename: row.receipt_filename || '', notes: row.notes });

export default function ThirteenthPaymentsTab() {
  const { employees } = useEmployeeData();
  const [year, setYear] = useState(new Date().getFullYear());
  const [rows, setRows] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(() => blank(new Date().getFullYear()));
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    const result: Payment[] = [];
    for (let offset = 0; ; offset += 1000) {
      const response = await supabase.from('thirteenth_salary_payments').select('*').order('payment_date', { ascending: false }).range(offset, offset + 999);
      if (response.error) { setError(response.error.message); setLoading(false); return; }
      result.push(...(response.data || []));
      if (!response.data || response.data.length < 1000) break;
    }
    setRows(result);
    setError('');
    setLoading(false);
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const visible = useMemo(() => rows.filter(row => row.reference_year === year), [rows, year]);
  const groups = useMemo(() => {
    const byRecipient = new Map<string, Payment[]>();
    for (const row of visible) {
      const key = row.recipient_kind === 'partner' ? `partner:${row.recipient_name?.trim().toLocaleLowerCase('pt-BR')}` : `employee:${row.employee_id}`;
      byRecipient.set(key, [...(byRecipient.get(key) || []), row]);
    }
    return [...byRecipient].map(([key, payments]) => ({
      key,
      name: payments[0].recipient_kind === 'partner' ? payments[0].recipient_name || 'Sócio não identificado' : employees.find(employee => employee.id === payments[0].employee_id)?.name || 'Colaborador não encontrado',
      kind: payments[0].recipient_kind,
      payments,
      first: payments.filter(payment => payment.installment === 1).reduce((sum, payment) => sum + Number(payment.net_amount), 0),
      second: payments.filter(payment => payment.installment === 2).reduce((sum, payment) => sum + Number(payment.net_amount), 0),
    })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [visible, employees]);

  const startNew = () => { setEditingId(null); setForm(blank(year)); setOpen(true); };
  const startEdit = (row: Payment) => { setEditingId(row.id); setForm(asForm(row)); setOpen(true); };
  const save = async () => {
    const amount = Number(form.netAmount);
    const payerCnpj = form.payerCnpj.replace(/\D/g, '');
    if ((form.recipientKind === 'employee' ? !form.employeeId : !form.recipientName.trim()) || payerCnpj.length !== 14 || !Number.isInteger(form.referenceYear) || form.referenceYear < 2000 || form.referenceYear > 2100 || ![1, 2].includes(form.installment) || !Number.isFinite(amount) || amount <= 0 || !form.paymentDate) {
      toast.error('Confira destinatário, CNPJ pagador, ano, parcela, valor e data.');
      return;
    }
    const pixId = form.pixId.trim() || null;
    if (pixId && rows.some(row => row.pix_id === pixId && row.id !== editingId)) { toast.error('Este ID Pix já foi registrado.'); return; }
    const values = {
      employee_id: form.recipientKind === 'employee' ? form.employeeId : null,
      recipient_kind: form.recipientKind,
      recipient_name: form.recipientKind === 'partner' ? form.recipientName.trim() : null,
      payer_cnpj: payerCnpj,
      expense_cnpj: COMPANY_CNPJ,
      reference_year: form.referenceYear,
      installment: form.installment,
      net_amount: amount,
      payment_date: form.paymentDate,
      payment_method: form.paymentMethod,
      pix_id: pixId,
      bank_document: form.bankDocument.trim() || null,
      receipt_filename: form.receiptFilename.trim() || null,
      notes: form.notes.trim(),
      updated_at: new Date().toISOString(),
    };
    setSaving(true);
    const { error: saveError } = editingId
      ? await supabase.from('thirteenth_salary_payments').update(values).eq('id', editingId)
      : await supabase.from('thirteenth_salary_payments').insert(values);
    setSaving(false);
    if (saveError) { toast.error(saveError.code === '23505' ? 'ID Pix já registrado.' : `Não foi possível salvar: ${saveError.message}`); return; }
    setOpen(false);
    setYear(form.referenceYear);
    toast.success('Pagamento do 13º registrado.');
    void reload();
  };

  return <div className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><Label htmlFor="thirteenth-year">Ano de referência</Label><Input id="thirteenth-year" type="number" min="2000" max="2100" className="w-32" value={year} onChange={event => setYear(Number(event.target.value))} /></div>
      <Button onClick={startNew} disabled={!!error}><Plus className="mr-2 h-4 w-4" />Registrar 13º</Button>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">13º indisponível: {error}</p>}
    <div className="grid grid-cols-1 gap-3 border-y py-4 text-sm sm:grid-cols-3">
      <div><span className="text-muted-foreground">1ª parcela paga</span><strong className="block text-lg">{formatCurrency(groups.reduce((sum, group) => sum + group.first, 0))}</strong></div>
      <div><span className="text-muted-foreground">2ª parcela paga</span><strong className="block text-lg">{formatCurrency(groups.reduce((sum, group) => sum + group.second, 0))}</strong></div>
      <div><span className="text-muted-foreground">Total pago</span><strong className="block text-lg">{formatCurrency(visible.reduce((sum, row) => sum + Number(row.net_amount), 0))}</strong></div>
    </div>
    {loading ? <p className="text-muted-foreground">Carregando...</p> : !error && groups.length === 0 ? <p className="text-muted-foreground">Nenhum pagamento de 13º registrado neste ano.</p> : <div className="divide-y border bg-background">{groups.map(group => <div key={group.key}>
      <button className="flex w-full flex-wrap items-center gap-3 p-4 text-left hover:bg-muted/40" onClick={() => setExpanded(expanded === group.key ? null : group.key)} aria-expanded={expanded === group.key}>
        {expanded === group.key ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
        <strong className="min-w-0 flex-1">{group.name}</strong>
        {group.kind === 'partner' && <span className="text-xs text-muted-foreground">Sócio</span>}
        <span className="text-sm text-muted-foreground">1ª: {formatCurrency(group.first)} · 2ª: {group.second ? formatCurrency(group.second) : 'sem registro'}</span>
        <strong className="min-w-24 text-right">{formatCurrency(group.first + group.second)}</strong>
      </button>
      {expanded === group.key && <div className="divide-y border-t bg-muted/10">{group.payments.map(payment => <div key={payment.id} className="flex flex-wrap items-center gap-3 px-4 py-3 pl-11 text-sm">
        <span className="min-w-0 flex-1"><strong>{payment.installment}ª parcela · {formatDate(payment.payment_date)}</strong><span className="block text-muted-foreground">{payment.payment_method}{payment.bank_document ? ` · BB ${payment.bank_document}` : ''}{payment.pix_id ? ` · Pix ${payment.pix_id}` : ''}{payment.receipt_filename ? ` · ${payment.receipt_filename}` : ''}{payment.payer_cnpj !== payment.expense_cnpj ? ` · Pago pelo CNPJ ${payment.payer_cnpj}; despesa do CNPJ ${payment.expense_cnpj}` : ''}{payment.notes ? ` · ${payment.notes}` : ''}</span></span>
        <strong>{formatCurrency(Number(payment.net_amount))}</strong><Button variant="ghost" size="icon" title="Editar pagamento" aria-label={`Editar pagamento de ${group.name}`} onClick={() => startEdit(payment)}><Pencil className="h-4 w-4" /></Button>
      </div>)}</div>}
    </div>)}</div>}

    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl"><DialogHeader><DialogTitle>{editingId ? 'Editar' : 'Registrar'} pagamento do 13º</DialogTitle></DialogHeader>
      <div className="grid gap-3">
        <div><Label htmlFor="thirteenth-kind">Destinatário</Label><select id="thirteenth-kind" className="flex h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.recipientKind} onChange={event => setForm(current => ({ ...current, recipientKind: event.target.value as Form['recipientKind'], employeeId: '', recipientName: '' }))}><option value="employee">Colaborador</option><option value="partner">Sócio</option></select></div>
        {form.recipientKind === 'employee' ? <div><Label htmlFor="thirteenth-employee">Colaborador</Label><select id="thirteenth-employee" className="flex h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.employeeId} onChange={event => setForm(current => ({ ...current, employeeId: event.target.value }))}><option value="">Selecione...</option>{[...employees].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')).map(employee => <option key={employee.id} value={employee.id}>{employee.name}</option>)}</select></div> : <div><Label htmlFor="thirteenth-partner">Nome do sócio</Label><Input id="thirteenth-partner" value={form.recipientName} onChange={event => setForm(current => ({ ...current, recipientName: event.target.value }))} /></div>}
        <div><Label htmlFor="thirteenth-payer">CNPJ que realizou o pagamento</Label><Input id="thirteenth-payer" inputMode="numeric" value={form.payerCnpj} onChange={event => setForm(current => ({ ...current, payerCnpj: event.target.value }))} /></div>
        <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="thirteenth-reference-year">Ano</Label><Input id="thirteenth-reference-year" type="number" min="2000" max="2100" value={form.referenceYear} onChange={event => setForm(current => ({ ...current, referenceYear: Number(event.target.value) }))} /></div><div><Label htmlFor="thirteenth-installment">Parcela</Label><select id="thirteenth-installment" className="flex h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.installment} onChange={event => setForm(current => ({ ...current, installment: Number(event.target.value) }))}><option value="1">1ª parcela</option><option value="2">2ª parcela</option></select></div></div>
        <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="thirteenth-amount">Valor líquido pago</Label><Input id="thirteenth-amount" type="number" min="0.01" step="0.01" value={form.netAmount} onChange={event => setForm(current => ({ ...current, netAmount: event.target.value }))} /></div><div><Label htmlFor="thirteenth-date">Data do pagamento</Label><Input id="thirteenth-date" type="date" value={form.paymentDate} onChange={event => setForm(current => ({ ...current, paymentDate: event.target.value }))} /></div></div>
        <div><Label htmlFor="thirteenth-method">Forma de pagamento</Label><select id="thirteenth-method" className="flex h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.paymentMethod} onChange={event => setForm(current => ({ ...current, paymentMethod: event.target.value }))}><option>PIX</option><option>Transferência</option><option>Dinheiro</option><option>Outro</option></select></div>
        <div><Label htmlFor="thirteenth-pix">ID Pix</Label><Input id="thirteenth-pix" value={form.pixId} onChange={event => setForm(current => ({ ...current, pixId: event.target.value }))} /></div>
        <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="thirteenth-document">Documento bancário</Label><Input id="thirteenth-document" value={form.bankDocument} onChange={event => setForm(current => ({ ...current, bankDocument: event.target.value }))} /></div><div><Label htmlFor="thirteenth-filename">Arquivo do comprovante</Label><Input id="thirteenth-filename" value={form.receiptFilename} onChange={event => setForm(current => ({ ...current, receiptFilename: event.target.value }))} /></div></div>
        <div><Label htmlFor="thirteenth-notes">Observações</Label><Textarea id="thirteenth-notes" value={form.notes} onChange={event => setForm(current => ({ ...current, notes: event.target.value }))} /></div>
      </div>
      <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button disabled={saving} onClick={() => void save()}>{saving ? 'Salvando...' : 'Salvar'}</Button></DialogFooter>
    </DialogContent></Dialog>
  </div>;
}
