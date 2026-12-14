import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { dailyWorkerPaymentsByMonth, type DailyWorkerPayrollRow } from '@/lib/dashboard-diaristas';
import { useAppData } from '@/context/AppContext';
import { useEmployeeData } from '@/context/EmployeeContext';
import { useSafetyData } from '@/context/SafetyContext';
import { useProjectData } from '@/context/ProjectContext';
import { formatCurrency } from '@/lib/format';
import { companyTaxes, taxSummary, TAX_GROUPS } from '@/lib/dashboard-taxes';
import { calculate13thDailyCost, getSalaryPaymentTotal } from '@/types/employee';
import { daysUntilExpiry } from '@/types/safety';
import { TrendingUp, Users, Shield, Palmtree, AlertTriangle, Package, DollarSign, Stethoscope, GraduationCap, FileText, HardHat, Receipt, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Link } from 'react-router-dom';

type PayrollTrendDetail = {
  label: string;
  value: number;
  description?: string;
};

type PayrollTrendCategoryKey = 'salarios' | 'diaristas' | 'inss' | 'fgts' | 'ferias' | 'rescisoes';
const dailyWorkerColor = '#a21caf';

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [dailyWorkerRows, setDailyWorkerRows] = useState<DailyWorkerPayrollRow[]>([]);
  const [dailyWorkersUnavailable, setDailyWorkersUnavailable] = useState(false);
  const { purchases } = useAppData();
  const { employees, workDays, payments, terminations } = useEmployeeData();
  const { charges, chargeSchemaReady, vacations, asos, trainings } = useSafetyData();
  const { projects, allocations, outsourcedServices, projectDocuments, dasExpenses } = useProjectData();
  const [hoveredPayrollCategory, setHoveredPayrollCategory] = useState<PayrollTrendCategoryKey | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function loadDailyWorkers() {
      const rows: DailyWorkerPayrollRow[] = [];
      for (let offset = 0; !cancelled; offset += 500) {
        const { data, error } = await supabase.from('daily_worker_settlements')
          .select('worker_name,period_end,payments').order('id').range(offset, offset + 499);
        if (cancelled) return;
        if (error) { setDailyWorkersUnavailable(true); return; }
        rows.push(...data);
        if (data.length < 500) break;
      }
      if (!cancelled) { setDailyWorkerRows(rows); setDailyWorkersUnavailable(false); }
    }
    void loadDailyWorkers().catch(() => { if (!cancelled) setDailyWorkersUnavailable(true); });
    return () => { cancelled = true; };
  }, [isAdmin]);
  const dailyWorkerMonths = useMemo(() => dailyWorkerPaymentsByMonth(isAdmin ? dailyWorkerRows : []), [isAdmin, dailyWorkerRows]);

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const today = `${currentMonth}-${String(now.getDate()).padStart(2, '0')}`;
  const previousTaxMonth = getPreviousMonth(currentMonth);
  const previousTaxMonthLabel = formatMonthLabel(previousTaxMonth);
  const activeEmployees = employees.filter(e => e.status === 'ativo');
  const taxes = useMemo(() => companyTaxes(charges), [charges]);
  const openTaxes = useMemo(() => taxSummary(taxes, today), [taxes, today]);
  const taxMonth = useMemo(() => taxes.filter(charge => charge.month === previousTaxMonth), [taxes, previousTaxMonth]);
  const showLegacyDAS = previousTaxMonth < '2026-09';

  // A série de diaristas usa os pagamentos efetivos das apurações.
  // Adiantamento e vale alimentação já entram no fechamento de salários.
  const totalSalariesPaid = useMemo(() => payments.filter(p => p.month === currentMonth).reduce((s, p) => s + getSalaryPaymentTotal(p), 0), [payments, currentMonth]);
  const totalVacationsPaid = useMemo(() => {
    return vacations.filter(v => v.paymentDate && v.paymentDate.startsWith(currentMonth)).reduce((s, v) => s + v.totalPaid, 0);
  }, [vacations, currentMonth]);
  const totalMealVoucher = useMemo(() => workDays.filter(w => w.date.startsWith(currentMonth)).reduce((s, w) => s + w.mealVoucherValue, 0), [workDays, currentMonth]);
  const totalTerminations = useMemo(() => terminations.filter(t => t.paymentDate && t.paymentDate.startsWith(currentMonth)).reduce((s, t) => s + t.value, 0), [terminations, currentMonth]);
  const totalDailyWorkers = (dailyWorkerMonths.get(currentMonth) ?? []).reduce((sum, item) => sum + item.value, 0);
  const totalPayroll = totalSalariesPaid + totalVacationsPaid + totalTerminations + totalDailyWorkers;

  const totalDASMonth = useMemo(() => dasExpenses.filter(d => d.month === previousTaxMonth && !d.paid).reduce((s, d) => s + d.value, 0), [dasExpenses, previousTaxMonth]);

  const onVacation = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return vacations.filter(v => v.status === 'em_ferias' && v.startDate <= today && v.endDate >= today);
  }, [vacations]);

  const expiringASOs = useMemo(() => asos.filter(a => daysUntilExpiry(a.expiryDate) <= 30), [asos]);
  const expiringTrainings = useMemo(() => trainings.filter(t => daysUntilExpiry(t.expiryDate) <= 30), [trainings]);
  const expiringProjectDocs = useMemo(() => projectDocuments.filter(d => d.expiryDate && daysUntilExpiry(d.expiryDate) <= 30), [projectDocuments]);
  const totalMaterialsMonth = useMemo(() => purchases.filter(p => p.date.startsWith(currentMonth)).reduce((s, p) => s + p.finalPrice, 0), [purchases, currentMonth]);

  // DAS status
  const dasCurrentMonth = useMemo(() => dasExpenses.find(d => d.month === previousTaxMonth), [dasExpenses, previousTaxMonth]);

  const projectCostData = useMemo(() => {
    const activeProjectCount = projects.length || 1;
    const totalDAS = dasExpenses.reduce((s, d) => s + d.value, 0);
    const totalChargesAll = taxes.reduce((s, c) => s + c.value, 0);
    return projects.map(p => {
      const projAllocs = allocations.filter(a => a.projectId === p.id && a.worked);
      const projPurchases = purchases.filter(pu => pu.city === p.city);
      const projOutsourced = outsourcedServices.filter(s => s.projectId === p.id);

      const materialCost = projPurchases.reduce((s, pu) => s + pu.finalPrice, 0);
      const outsourcedCost = projOutsourced.reduce((s, sv) => s + sv.value, 0);

      let laborCost = 0;
      projAllocs.forEach(a => {
        const emp = employees.find(e => e.id === a.employeeId);
        if (!emp) return;
        laborCost += emp.grossSalary / 22 + calculate13thDailyCost(emp.grossSalary);
      });

      const dasProporcional = totalDAS / activeProjectCount;
      const chargesProporcional = totalChargesAll / activeProjectCount;

      const total = materialCost + laborCost + outsourcedCost + dasProporcional + chargesProporcional;
      const percentUsed = p.contractValue > 0 ? (total / p.contractValue) * 100 : 0;

      return {
        name: p.name.length > 20 ? p.name.slice(0, 20) + '…' : p.name,
        materiais: materialCost,
        maoDeObra: laborCost,
        terceirizados: outsourcedCost,
        das: dasProporcional,
        encargos: chargesProporcional,
        total,
        contractValue: p.contractValue,
        percentUsed,
      };
    });
  }, [projects, allocations, purchases, outsourcedServices, employees, taxes, dasExpenses]);

  const payrollTrendData = useMemo(() => {
    const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' });
    const today = new Date();
    const getEmployeeName = (employeeId: string) => employees.find(employee => employee.id === employeeId)?.name || 'Colaborador nao identificado';

    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - (11 - index), 1);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const dailyWorkerDetails = dailyWorkerMonths.get(month) ?? [];

      const salaryPayments = payments.filter(p => p.month === month);
      const inssCharges = taxes.filter(c => c.month === month && c.chargeType === 'INSS');
      const fgtsCharges = taxes.filter(c => c.month === month && c.chargeType === 'FGTS');
      const paidVacations = vacations.filter(v => v.paymentDate && v.paymentDate.startsWith(month));
      const paidTerminations = terminations.filter(t => t.paymentDate && t.paymentDate.startsWith(month));

      const salaryDetails = salaryPayments.map(payment => ({
        label: getEmployeeName(payment.employeeId),
        value: getSalaryPaymentTotal(payment),
        description: payment.paymentDate ? `Pago em ${formatDateLabel(payment.paymentDate)}` : undefined,
      }));
      const inssDetails = inssCharges.map(charge => ({
        label: charge.notes?.trim() || 'INSS',
        value: charge.value,
        description: charge.dueDate ? `Venc. ${formatDateLabel(charge.dueDate)}` : undefined,
      }));
      const fgtsDetails = fgtsCharges.map(charge => ({
        label: charge.notes?.trim() || 'FGTS',
        value: charge.value,
        description: charge.dueDate ? `Venc. ${formatDateLabel(charge.dueDate)}` : undefined,
      }));
      const vacationDetails = paidVacations.map(vacation => ({
        label: getEmployeeName(vacation.employeeId),
        value: vacation.totalPaid,
        description: `${formatDateLabel(vacation.startDate)} a ${formatDateLabel(vacation.endDate)}`,
      }));
      const terminationDetails = paidTerminations.map(termination => ({
        label: getEmployeeName(termination.employeeId),
        value: termination.value,
        description: termination.paymentDate ? `Pago em ${formatDateLabel(termination.paymentDate)}` : undefined,
      }));

      const salarios = salaryDetails.reduce((sum, item) => sum + item.value, 0);
      const diaristas = dailyWorkerDetails.reduce((sum, item) => sum + item.value, 0);
      const inss = inssDetails.reduce((sum, item) => sum + item.value, 0);
      const fgts = fgtsDetails.reduce((sum, item) => sum + item.value, 0);
      const ferias = vacationDetails.reduce((sum, item) => sum + item.value, 0);
      const rescisoes = terminationDetails.reduce((sum, item) => sum + item.value, 0);

      return {
        month,
        label: monthFormatter.format(date).replace('.', ''),
        salarios,
        diaristas,
        inss,
        fgts,
        ferias,
        rescisoes,
        total: salarios + diaristas + inss + fgts + ferias + rescisoes,
        details: {
          salarios: salaryDetails,
          diaristas: dailyWorkerDetails,
          inss: inssDetails,
          fgts: fgtsDetails,
          ferias: vacationDetails,
          rescisoes: terminationDetails,
        },
      };
    });
  }, [payments, taxes, vacations, terminations, employees, dailyWorkerMonths]);

  const payrollTrendTotal = useMemo(
    () => payrollTrendData.reduce((sum, month) => sum + month.total, 0),
    [payrollTrendData]
  );

  const payrollTrendMonthsWithData = useMemo(
    () => payrollTrendData.filter(month => month.total > 0).length,
    [payrollTrendData]
  );

  const payrollTrendAverage = payrollTrendMonthsWithData > 0 ? payrollTrendTotal / payrollTrendMonthsWithData : 0;

  const kpis = [
    { label: 'Folha de Pagamento', value: formatCurrency(totalPayroll), icon: DollarSign, accent: true, subtitle: `Sal: ${formatCurrency(totalSalariesPaid)} | Férias: ${formatCurrency(totalVacationsPaid)}${totalTerminations > 0 ? ` | Resc: ${formatCurrency(totalTerminations)}` : ''}${isAdmin && !dailyWorkersUnavailable ? ` | Diaristas: ${formatCurrency(totalDailyWorkers)}` : ''}` },
    { label: 'Impostos em aberto', value: formatCurrency(openTaxes.openValue), icon: Shield, subtitle: `${openTaxes.openCount} guia(s) · todas as competências` },
    { label: 'Vale Alimentação', value: formatCurrency(totalMealVoucher), icon: HardHat },
    showLegacyDAS
      ? { label: 'DAS a pagar', value: formatCurrency(totalDASMonth), icon: Receipt, subtitle: `Competência ${previousTaxMonthLabel}` }
      : { label: 'Comprovantes pendentes', value: String(openTaxes.proofPendingCount), icon: Receipt, subtitle: 'Pago no Nibo; ainda não comprovado' },
    { label: 'Materiais no Mês', value: formatCurrency(totalMaterialsMonth), icon: Package },
  ];

  return (
    <div className="space-y-8">
      <h1>Dashboard Geral</h1>

      {/* Color Legend */}
      <div className="bg-card rounded-xl p-4 shadow-card">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Legenda dos Indicadores</span>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-success" />
            <span className="text-sm text-muted-foreground">Regular / Pago / Dentro do prazo</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-sm text-muted-foreground">Atenção / Prazo próximo</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-sm text-muted-foreground">Vencido / Pendente</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map(kpi => (
          <div key={kpi.label} className={`rounded-xl p-6 shadow-card ${kpi.accent ? 'bg-primary text-primary-foreground' : 'bg-card'}`}>
            <div className="flex items-center justify-between mb-3">
              <span className={`label-caps text-xs ${kpi.accent ? 'text-primary-foreground/70' : ''}`}>{kpi.label}</span>
              <kpi.icon className={`w-5 h-5 ${kpi.accent ? 'text-primary-foreground/50' : 'text-muted-foreground'}`} />
            </div>
            <p className="text-2xl font-semibold tracking-tight">{kpi.value}</p>
            {'subtitle' in kpi && kpi.subtitle && <p className={`text-xs mt-1 ${kpi.accent ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>{kpi.subtitle}</p>}
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2>Impostos · {previousTaxMonthLabel}</h2>
          <Link to="/financeiro/impostos" className="text-sm text-primary hover:underline">Ver todos os lançamentos</Link>
        </div>
        {!chargeSchemaReady && <p className="text-sm text-warning">Migração dos impostos pendente; confira os lançamentos na aba Impostos.</p>}
        {TAX_GROUPS.map(group => <div key={group.title} className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">{group.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {group.types.map(type => {
              const summary = taxSummary(taxMonth.filter(charge => charge.chargeType === type), today);
              return <Link key={type} to="/financeiro/impostos" className="border rounded-md bg-card p-4 hover:bg-muted/30 transition-colors min-w-0">
                <div className="flex items-center justify-between gap-2"><strong className="text-sm">{type}</strong>
                  {summary.overdueCount > 0 ? <span className="text-xs text-destructive">Vencido</span>
                    : summary.openCount > 0 ? <span className="text-xs text-warning">Em aberto</span>
                    : summary.proofPendingCount > 0 ? <span className="text-xs text-warning">A comprovar</span>
                    : summary.count > 0 ? <span className="text-xs text-success">Pago</span>
                    : <span className="text-xs text-muted-foreground">Sem registro</span>}
                </div>
                <p className="mt-2 text-lg font-semibold">{summary.count ? formatCurrency(summary.openValue) : '—'}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary.openCount > 0 ? `${summary.openCount} guia(s) em aberto${summary.dueDates[0] ? ` · vence ${formatDateLabel(summary.dueDates[0])}` : ''}`
                    : summary.proofPendingCount > 0 ? `${summary.proofPendingCount} comprovante(s) pendente(s)`
                    : summary.count > 0 ? `${summary.paidCount} guia(s) paga(s)` : 'Nenhuma guia desta competência'}
                </p>
                {summary.openCount > 0 && summary.proofPendingCount > 0 && <p className="text-xs text-warning mt-1">{summary.proofPendingCount} pagamento(s) a comprovar</p>}
              </Link>;
            })}
          </div>
        </div>)}
        {showLegacyDAS && <Link to="/financeiro/das" className="block border rounded-md bg-card p-4 hover:bg-muted/30">
          <div className="flex items-center justify-between"><strong className="text-sm">DAS</strong><span className="text-xs text-muted-foreground">Simples Nacional</span></div>
          <p className="mt-2 text-lg font-semibold">{dasCurrentMonth ? formatCurrency(totalDASMonth) : '—'}</p>
          <p className="text-xs text-muted-foreground">{dasCurrentMonth ? dasCurrentMonth.paid ? 'Pago' : 'Em aberto' : 'Sem registro desta competência'}</p>
        </Link>}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AlertCard icon={Palmtree} label="Em Férias" count={onVacation.length} color="blue" link="/colaboradores/ferias" />
        <AlertCard icon={Stethoscope} label="ASO Vencendo" count={expiringASOs.length} color="red" link="/seguranca/aso" />
        <AlertCard icon={GraduationCap} label="Treinamentos Vencendo" count={expiringTrainings.length} color="orange" link="/seguranca/treinamentos" />
        <AlertCard icon={FileText} label="Docs Obra Vencendo" count={expiringProjectDocs.length} color="amber" link="/obras" />
      </div>

      <div className="bg-card rounded-xl p-6 shadow-card">
        <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2>Folha de Pagamentos - Últimos 12 Meses</h2>
            <p className="text-sm text-muted-foreground mt-1">Salários{isAdmin ? ', pagamentos de diaristas' : ''}, encargos trabalhistas (INSS e FGTS), férias e rescisões por mês. PIS, COFINS, IRPJ, CSLL e ISSQN ficam no quadro de impostos acima.</p>
            {isAdmin && dailyWorkersUnavailable && <p role="status" className="text-sm text-amber-700 mt-1">Pagamentos de diaristas indisponíveis. Os totais não incluem essa categoria.</p>}
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-muted-foreground">Total no período</p>
            <p className="text-lg font-semibold">{formatCurrency(payrollTrendTotal)}</p>
            <p className="text-xs text-muted-foreground">
              {payrollTrendMonthsWithData > 0
                ? `Média dos meses com dados: ${formatCurrency(payrollTrendAverage)}`
                : 'Sem dados lançados no período'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[hsl(221_83%_53%)]" />Salários</span>
          {isAdmin && <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ backgroundColor: dailyWorkerColor }} />Diaristas</span>}
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[hsl(162_72%_36%)]" />INSS</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[hsl(142_76%_36%)]" />FGTS</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[hsl(38_92%_50%)]" />Férias</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[hsl(0_84%_60%)]" />Rescisões</span>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={payrollTrendData} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 90%)" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="hsl(240 4% 46%)" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(240 4% 46%)" tickFormatter={value => `R$${(Number(value) / 1000).toFixed(0)}k`} />
              <Tooltip content={<PayrollTrendTooltip expandedCategory={hoveredPayrollCategory} showDailyWorkers={isAdmin && !dailyWorkersUnavailable} />} />
              <Legend />
              <Bar dataKey="salarios" name="Salários" fill="hsl(221 83% 53%)" stackId="folha" radius={[0, 0, 0, 0]} onMouseEnter={() => setHoveredPayrollCategory('salarios')} onMouseLeave={() => setHoveredPayrollCategory(null)} />
              {isAdmin && <Bar dataKey="diaristas" name="Diaristas" fill={dailyWorkerColor} stackId="folha" onMouseEnter={() => setHoveredPayrollCategory('diaristas')} onMouseLeave={() => setHoveredPayrollCategory(null)} />}
              <Bar dataKey="inss" name="INSS" fill="hsl(162 72% 36%)" stackId="folha" onMouseEnter={() => setHoveredPayrollCategory('inss')} onMouseLeave={() => setHoveredPayrollCategory(null)} />
              <Bar dataKey="fgts" name="FGTS" fill="hsl(142 76% 36%)" stackId="folha" onMouseEnter={() => setHoveredPayrollCategory('fgts')} onMouseLeave={() => setHoveredPayrollCategory(null)} />
              <Bar dataKey="ferias" name="Férias" fill="hsl(38 92% 50%)" stackId="folha" onMouseEnter={() => setHoveredPayrollCategory('ferias')} onMouseLeave={() => setHoveredPayrollCategory(null)} />
              <Bar dataKey="rescisoes" name="Rescisões" fill="hsl(0 84% 60%)" stackId="folha" radius={[4, 4, 0, 0]} onMouseEnter={() => setHoveredPayrollCategory('rescisoes')} onMouseLeave={() => setHoveredPayrollCategory(null)} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {projectCostData.length > 0 && (
        <div className="bg-card rounded-xl p-6 shadow-card">
          <h2 className="mb-4">Custo por Obra</h2>

          <div className="flex flex-wrap gap-4 mb-4 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'hsl(142 76% 36%)' }} />
              <span className="text-xs text-muted-foreground">Dentro do custo previsto (&lt;70%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'hsl(38 92% 50%)' }} />
              <span className="text-xs text-muted-foreground">Próximo do limite (70-100%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'hsl(0 84% 60%)' }} />
              <span className="text-xs text-muted-foreground">Acima do previsto (&gt;100%)</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {projectCostData.map(p => {
              const statusColor = p.percentUsed > 100 ? 'bg-destructive/10 text-destructive' : p.percentUsed > 70 ? 'bg-warning/20 text-warning' : 'bg-success/10 text-success';
              return (
                <span key={p.name} className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${statusColor}`}>
                  {p.name}: {p.percentUsed.toFixed(0)}%
                </span>
              );
            })}
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectCostData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 90%)" />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(240 4% 46%)" tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="hsl(240 4% 46%)" width={130} />
                <Tooltip formatter={(value: number) => [formatCurrency(value)]} contentStyle={{ borderRadius: 8, border: '1px solid hsl(240 6% 90%)' }} />
                <Legend />
                <Bar dataKey="materiais" name="Materiais" fill="hsl(221 83% 53%)" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="maoDeObra" name="Mão de Obra" fill="hsl(142 76% 36%)" stackId="a" />
                <Bar dataKey="terceirizados" name="Terceirizados" fill="hsl(38 92% 50%)" stackId="a" />
                <Bar dataKey="encargos" name="Impostos" fill="hsl(200 70% 50%)" stackId="a" />
                <Bar dataKey="das" name="DAS" fill="hsl(280 60% 50%)" stackId="a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-card rounded-xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h2>Colaboradores Ativos</h2>
          <span className="text-sm font-medium text-primary">{activeEmployees.length}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeEmployees.slice(0, 6).map(e => (
            <div key={e.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">{e.name.charAt(0)}</div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{e.name}</p>
                <p className="text-xs text-muted-foreground">{e.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PayrollTrendTooltip({ active, payload, expandedCategory, showDailyWorkers }: { active?: boolean; payload?: any[]; expandedCategory: PayrollTrendCategoryKey | null; showDailyWorkers: boolean }) {
  if (!active || !payload?.length) return null;

  const data = payload[0]?.payload || {};
  const rows: Array<{ key: PayrollTrendCategoryKey; label: string; color: string }> = [
    { key: 'salarios', label: 'Pagamento de salário', color: 'hsl(221 83% 53%)' },
    ...(showDailyWorkers ? [{ key: 'diaristas' as const, label: 'Diaristas', color: dailyWorkerColor }] : []),
    { key: 'inss', label: 'Imposto INSS', color: 'hsl(162 72% 36%)' },
    { key: 'fgts', label: 'Imposto FGTS', color: 'hsl(142 76% 36%)' },
    { key: 'ferias', label: 'Férias', color: 'hsl(38 92% 50%)' },
    { key: 'rescisoes', label: 'Rescisões', color: 'hsl(0 84% 60%)' },
  ];
  const expandedRow = expandedCategory ? rows.find(row => row.key === expandedCategory) : undefined;
  const expandedDetails = expandedRow ? (data.details?.[expandedRow.key] || []) as PayrollTrendDetail[] : [];

  return (
    <div className="rounded-lg border bg-card p-3 shadow-md min-w-[280px] max-w-[340px]">
      <p className="text-sm font-semibold mb-2">{data.label || data.month}</p>

      <div className="space-y-1.5">
        {rows.map(row => {
          const value = Number(data[row.key] || 0);
          const isExpanded = row.key === expandedCategory;

          return (
            <div key={row.key} className={isExpanded ? 'rounded-md bg-muted/40 p-2' : undefined}>
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className={`inline-flex items-center gap-2 ${isExpanded ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                  <span className={isExpanded ? 'w-3 h-3 rounded-sm' : 'w-2.5 h-2.5 rounded-sm'} style={{ backgroundColor: row.color }} />
                  {row.label}
                </span>
                <span className="font-medium text-foreground">{formatCurrency(value)}</span>
              </div>

              {isExpanded && (
                <div className="max-h-56 overflow-y-auto pr-1 mt-2">
                  {expandedDetails.length > 0 ? (
                    <div className="space-y-1.5 border-l pl-2">
                      {expandedDetails.map((item, index) => (
                        <div key={`${row.key}-${index}`} className="grid grid-cols-[1fr_auto] gap-x-3 text-[11px] leading-tight">
                          <span className="text-muted-foreground truncate" title={item.label}>{item.label}</span>
                          <span className="font-medium text-foreground">{formatCurrency(item.value)}</span>
                          {item.description && <span className="col-span-2 text-muted-foreground/80">{item.description}</span>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground mt-1">Sem despesas nesta categoria.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 border-t mt-2 pt-2 text-sm font-semibold">
        <span>Total do mês</span>
        <span>{formatCurrency(Number(data.total || 0))}</span>
      </div>
      <p className="text-[11px] text-muted-foreground mt-2">Adiantamento e vale alimentação não são somados novamente.</p>
    </div>
  );
}

function formatDateLabel(date: string): string {
  if (!date) return '';

  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;

  return `${day}/${month}/${year}`;
}

function AlertCard({ icon: Icon, label, count, color, link }: { icon: React.ElementType; label: string; count: number; color: string; link: string }) {
  const colorClasses: Record<string, string> = {
    red: 'bg-destructive/10 text-destructive',
    orange: 'bg-warning/20 text-warning',
    blue: 'bg-primary/10 text-primary',
    amber: 'bg-warning/10 text-warning',
  };
  return (
    <Link to={link} className="bg-card rounded-xl p-4 shadow-card hover:shadow-md transition-shadow flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-semibold">{count}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
      {count > 0 && <AlertTriangle className="w-4 h-4 ml-auto text-warning" />}
    </Link>
  );
}

function getPreviousMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  if (!year || !monthNumber) return month;

  const previousYear = monthNumber === 1 ? year - 1 : year;
  const previousMonth = monthNumber === 1 ? 12 : monthNumber - 1;

  return `${previousYear}-${String(previousMonth).padStart(2, '0')}`;
}

function formatMonthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  if (!year || !monthNumber) return month;

  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(year, monthNumber - 1, 1));
}
