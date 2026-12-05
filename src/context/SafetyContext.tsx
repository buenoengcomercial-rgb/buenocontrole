import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { TablesInsert, TablesUpdate } from '@/integrations/supabase/types';
import type { CompanyCharge, Vacation, EmployeeDocument, EPIDelivery, ASO, Training } from '@/types/safety';
import { toast } from 'sonner';
import { notesForLegacyStorage, readImportedNotes } from '@/lib/tax-import';

interface SafetyState {
  charges: CompanyCharge[];
  chargeSchemaReady: boolean;
  vacations: Vacation[];
  documents: EmployeeDocument[];
  epiDeliveries: EPIDelivery[];
  asos: ASO[];
  trainings: Training[];
  loading: boolean;
  addCharge: (c: Omit<CompanyCharge, 'id' | 'createdAt'>) => Promise<void>;
  updateCharge: (c: CompanyCharge) => Promise<void>;
  deleteCharge: (id: string) => Promise<void>;
  addVacation: (v: Omit<Vacation, 'id' | 'createdAt'>) => void;
  updateVacation: (v: Vacation) => void;
  deleteVacation: (id: string) => void;
  addDocument: (d: Omit<EmployeeDocument, 'id' | 'createdAt'>) => void;
  updateDocument: (d: EmployeeDocument) => void;
  deleteDocument: (id: string) => void;
  addEPIDelivery: (e: Omit<EPIDelivery, 'id' | 'createdAt'>) => void;
  deleteEPIDelivery: (id: string) => void;
  addASO: (a: Omit<ASO, 'id' | 'createdAt'>) => void;
  updateASO: (a: ASO) => void;
  deleteASO: (id: string) => void;
  addTraining: (t: Omit<Training, 'id' | 'createdAt'>) => void;
  updateTraining: (t: Training) => void;
  deleteTraining: (id: string) => void;
}

const SafetyContext = createContext<SafetyState | null>(null);

function mapCharge(r: any): CompanyCharge {
  const imported = readImportedNotes(r.notes || '');
  return { id: r.id, chargeType: r.charge_type as CompanyCharge['chargeType'], month: r.month, value: Number(r.value), dueDate: r.due_date || '', paid: r.paid, paymentDate: r.payment_date || '', notes: imported.notes, payerCnpj: r.payer_cnpj || '39973085000120', source: r.source || imported.metadata?.source || 'Manual', sourceDocumentId: r.source_document_id || imported.metadata?.sourceDocumentId || '', documentNumber: r.document_number || imported.metadata?.documentNumber || '', documentUrl: r.document_url || imported.metadata?.documentUrl || '', documentHash: r.document_hash || '', verificationStatus: r.verification_status || imported.metadata?.verificationStatus || 'A confirmar', createdAt: r.created_at };
}
function mapVacation(r: any): Vacation {
  return { id: r.id, employeeId: r.employee_id, startDate: r.start_date, endDate: r.end_date, status: r.status as Vacation['status'], vacationValue: Number(r.vacation_value), bonusValue: Number(r.bonus_value), totalPaid: Number(r.total_paid), paymentDate: r.payment_date || '', notes: r.notes, createdAt: r.created_at };
}
function mapDoc(r: any): EmployeeDocument {
  return { id: r.id, employeeId: r.employee_id, type: r.type as EmployeeDocument['type'], completed: r.completed, date: r.date, fileName: r.file_name, createdAt: r.created_at };
}
function mapEPI(r: any): EPIDelivery {
  return { id: r.id, employeeId: r.employee_id, epiType: r.epi_type, unit: r.unit, deliveryDate: r.delivery_date, quantity: Number(r.quantity), notes: r.notes, fileName: r.file_name, createdAt: r.created_at };
}
function mapASO(r: any): ASO {
  return { id: r.id, employeeId: r.employee_id, type: r.type as ASO['type'], examDate: r.exam_date, expiryDate: r.expiry_date, fileName: r.file_name, createdAt: r.created_at };
}
function mapTraining(r: any): Training {
  return { id: r.id, employeeId: r.employee_id, trainingType: r.training_type, trainingDate: r.training_date, expiryDate: r.expiry_date, fileName: r.file_name, createdAt: r.created_at };
}

const CHARGE_COLUMNS = 'id, charge_type, month, value, due_date, paid, payment_date, notes, payer_cnpj, source, source_document_id, document_number, document_url, document_hash, verification_status, created_at';
const VACATION_COLUMNS = 'id, employee_id, start_date, end_date, status, vacation_value, bonus_value, total_paid, payment_date, notes, created_at';
const DOCUMENT_COLUMNS = 'id, employee_id, type, completed, date, file_name, created_at';
const EPI_COLUMNS = 'id, employee_id, epi_type, unit, delivery_date, quantity, notes, file_name, created_at';
const ASO_COLUMNS = 'id, employee_id, type, exam_date, expiry_date, file_name, created_at';
const TRAINING_COLUMNS = 'id, employee_id, training_type, training_date, expiry_date, file_name, created_at';

export function SafetyProvider({ children }: { children: React.ReactNode }) {
  const [charges, setCharges] = useState<CompanyCharge[]>([]);
  const [chargeSchemaReady, setChargeSchemaReady] = useState(true);
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [epiDeliveries, setEPIDeliveries] = useState<EPIDelivery[]>([]);
  const [asos, setASOs] = useState<ASO[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('company_charges').select(CHARGE_COLUMNS).then(async ({ data, error }) => {
        if (!error) { setChargeSchemaReady(true); setCharges((data || []).map(mapCharge)); return; }
        if (error.code !== '42703' && error.code !== 'PGRST204') {
          toast.error(`Não foi possível carregar impostos: ${error.message}`);
          return;
        }
        const legacy = await supabase.from('company_charges').select('id, charge_type, month, value, due_date, paid, payment_date, notes, created_at');
        if (legacy.error) toast.error(`Não foi possível carregar impostos: ${legacy.error.message}`);
        else { setChargeSchemaReady(false); setCharges((legacy.data || []).map(mapCharge)); toast.warning('Migração dos impostos pendente: os dados de conferência serão preservados nas observações até a atualização do banco.'); }
      }),
      supabase.from('vacations').select(VACATION_COLUMNS).then(({ data }) => setVacations((data || []).map(mapVacation))),
      supabase.from('employee_documents').select(DOCUMENT_COLUMNS).then(({ data }) => setDocuments((data || []).map(mapDoc))),
      supabase.from('epi_deliveries').select(EPI_COLUMNS).then(({ data }) => setEPIDeliveries((data || []).map(mapEPI))),
      supabase.from('asos').select(ASO_COLUMNS).then(({ data }) => setASOs((data || []).map(mapASO))),
      supabase.from('trainings').select(TRAINING_COLUMNS).then(({ data }) => setTrainings((data || []).map(mapTraining))),
    ]).finally(() => setLoading(false));
  }, []);

  // Company Charges
  const addCharge = useCallback(async (c: Omit<CompanyCharge, 'id' | 'createdAt'>) => {
    const payload = {
      charge_type: c.chargeType, month: c.month, value: c.value,
      due_date: c.dueDate || null, paid: c.paid, payment_date: c.paymentDate || null, notes: c.notes,
      payer_cnpj: c.payerCnpj, source: c.source, source_document_id: c.sourceDocumentId || null,
      document_number: c.documentNumber, document_url: c.documentUrl, document_hash: c.documentHash,
      verification_status: c.verificationStatus,
    };
    // The readiness check gates extended columns; retain them at runtime while
    // checking the base fields against the generated legacy schema.
    const compatiblePayload: TablesInsert<'company_charges'> = payload;
    const { data, error } = chargeSchemaReady
      ? await supabase.from('company_charges').insert(compatiblePayload).select().single()
      : await supabase.from('company_charges').insert({
          charge_type: c.chargeType, month: c.month, value: c.value,
          due_date: c.dueDate || null, paid: c.paid, payment_date: c.paymentDate || null,
          notes: notesForLegacyStorage(c),
        }).select().single();
    if (error) throw error;
    if (data) setCharges(prev => [...prev, mapCharge(data)]);
  }, [chargeSchemaReady]);
  const updateCharge = useCallback(async (c: CompanyCharge) => {
    const payload = {
      charge_type: c.chargeType, month: c.month, value: c.value,
      due_date: c.dueDate || null, paid: c.paid, payment_date: c.paymentDate || null, notes: c.notes,
      payer_cnpj: c.payerCnpj, source: c.source, source_document_id: c.sourceDocumentId || null,
      document_number: c.documentNumber, document_url: c.documentUrl, document_hash: c.documentHash,
      verification_status: c.verificationStatus,
    };
    const compatiblePayload: TablesUpdate<'company_charges'> = payload;
    const { error } = chargeSchemaReady
      ? await supabase.from('company_charges').update(compatiblePayload).eq('id', c.id)
      : await supabase.from('company_charges').update({
          charge_type: c.chargeType, month: c.month, value: c.value,
          due_date: c.dueDate || null, paid: c.paid, payment_date: c.paymentDate || null,
          notes: notesForLegacyStorage(c),
        }).eq('id', c.id);
    if (error) throw error;
    setCharges(prev => prev.map(x => x.id === c.id ? c : x));
  }, [chargeSchemaReady]);
  const deleteCharge = useCallback(async (id: string) => {
    const { error } = await supabase.from('company_charges').delete().eq('id', id);
    if (error) throw error;
    setCharges(prev => prev.filter(x => x.id !== id));
  }, []);

  // Vacations
  const addVacation = useCallback(async (v: Omit<Vacation, 'id' | 'createdAt'>) => {
    const { data } = await supabase.from('vacations').insert({
      employee_id: v.employeeId, start_date: v.startDate, end_date: v.endDate, status: v.status,
      vacation_value: v.vacationValue, bonus_value: v.bonusValue, total_paid: v.totalPaid,
      payment_date: v.paymentDate || null, notes: v.notes,
    }).select().single();
    if (data) setVacations(prev => [...prev, mapVacation(data)]);
  }, []);
  const updateVacation = useCallback(async (v: Vacation) => {
    await supabase.from('vacations').update({
      employee_id: v.employeeId, start_date: v.startDate, end_date: v.endDate, status: v.status,
      vacation_value: v.vacationValue, bonus_value: v.bonusValue, total_paid: v.totalPaid,
      payment_date: v.paymentDate || null, notes: v.notes,
    }).eq('id', v.id);
    setVacations(prev => prev.map(x => x.id === v.id ? v : x));
  }, []);
  const deleteVacation = useCallback(async (id: string) => {
    await supabase.from('vacations').delete().eq('id', id);
    setVacations(prev => prev.filter(x => x.id !== id));
  }, []);

  // Documents
  const addDocument = useCallback(async (d: Omit<EmployeeDocument, 'id' | 'createdAt'>) => {
    const { data } = await supabase.from('employee_documents').insert({
      employee_id: d.employeeId, type: d.type, completed: d.completed, date: d.date, file_name: d.fileName,
    }).select().single();
    if (data) setDocuments(prev => [...prev, mapDoc(data)]);
  }, []);
  const updateDocument = useCallback(async (d: EmployeeDocument) => {
    await supabase.from('employee_documents').update({
      employee_id: d.employeeId, type: d.type, completed: d.completed, date: d.date, file_name: d.fileName,
    }).eq('id', d.id);
    setDocuments(prev => prev.map(x => x.id === d.id ? d : x));
  }, []);
  const deleteDocument = useCallback(async (id: string) => {
    await supabase.from('employee_documents').delete().eq('id', id);
    setDocuments(prev => prev.filter(x => x.id !== id));
  }, []);

  // EPI
  const addEPIDelivery = useCallback(async (e: Omit<EPIDelivery, 'id' | 'createdAt'>) => {
    const { data } = await supabase.from('epi_deliveries').insert({
      employee_id: e.employeeId, epi_type: e.epiType, unit: e.unit, delivery_date: e.deliveryDate, quantity: e.quantity, notes: e.notes, file_name: e.fileName,
    }).select().single();
    if (data) setEPIDeliveries(prev => [...prev, mapEPI(data)]);
  }, []);
  const deleteEPIDelivery = useCallback(async (id: string) => {
    await supabase.from('epi_deliveries').delete().eq('id', id);
    setEPIDeliveries(prev => prev.filter(x => x.id !== id));
  }, []);

  // ASO
  const addASO = useCallback(async (a: Omit<ASO, 'id' | 'createdAt'>) => {
    const { data } = await supabase.from('asos').insert({
      employee_id: a.employeeId, type: a.type, exam_date: a.examDate, expiry_date: a.expiryDate, file_name: a.fileName,
    }).select().single();
    if (data) setASOs(prev => [...prev, mapASO(data)]);
  }, []);
  const updateASO = useCallback(async (a: ASO) => {
    await supabase.from('asos').update({
      employee_id: a.employeeId, type: a.type, exam_date: a.examDate, expiry_date: a.expiryDate, file_name: a.fileName,
    }).eq('id', a.id);
    setASOs(prev => prev.map(x => x.id === a.id ? a : x));
  }, []);
  const deleteASO = useCallback(async (id: string) => {
    await supabase.from('asos').delete().eq('id', id);
    setASOs(prev => prev.filter(x => x.id !== id));
  }, []);

  // Training
  const addTraining = useCallback(async (t: Omit<Training, 'id' | 'createdAt'>) => {
    const { data } = await supabase.from('trainings').insert({
      employee_id: t.employeeId, training_type: t.trainingType, training_date: t.trainingDate, expiry_date: t.expiryDate, file_name: t.fileName,
    }).select().single();
    if (data) setTrainings(prev => [...prev, mapTraining(data)]);
  }, []);
  const updateTraining = useCallback(async (t: Training) => {
    await supabase.from('trainings').update({
      employee_id: t.employeeId, training_type: t.trainingType, training_date: t.trainingDate, expiry_date: t.expiryDate, file_name: t.fileName,
    }).eq('id', t.id);
    setTrainings(prev => prev.map(x => x.id === t.id ? t : x));
  }, []);
  const deleteTraining = useCallback(async (id: string) => {
    await supabase.from('trainings').delete().eq('id', id);
    setTrainings(prev => prev.filter(x => x.id !== id));
  }, []);

  return (
    <SafetyContext.Provider value={{
      charges, chargeSchemaReady, vacations, documents, epiDeliveries, asos, trainings, loading,
      addCharge, updateCharge, deleteCharge,
      addVacation, updateVacation, deleteVacation,
      addDocument, updateDocument, deleteDocument,
      addEPIDelivery, deleteEPIDelivery,
      addASO, updateASO, deleteASO,
      addTraining, updateTraining, deleteTraining,
    }}>
      {children}
    </SafetyContext.Provider>
  );
}

export function useSafetyData() {
  const ctx = useContext(SafetyContext);
  if (!ctx) throw new Error('useSafetyData must be used within SafetyProvider');
  return ctx;
}
