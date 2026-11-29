CREATE TABLE public.thirteenth_salary_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES public.employees(id) ON DELETE RESTRICT,
  reference_year INTEGER NOT NULL CHECK (reference_year BETWEEN 2000 AND 2100),
  installment SMALLINT NOT NULL CHECK (installment IN (1, 2)),
  net_amount NUMERIC(12, 2) NOT NULL CHECK (net_amount > 0),
  payment_date DATE NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'PIX',
  pix_id TEXT UNIQUE,
  bank_document TEXT,
  receipt_filename TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX thirteenth_salary_payments_year_employee_idx
  ON public.thirteenth_salary_payments (reference_year, employee_id, installment);

ALTER TABLE public.thirteenth_salary_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read thirteenth_salary_payments" ON public.thirteenth_salary_payments FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins can insert thirteenth_salary_payments" ON public.thirteenth_salary_payments FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can update thirteenth_salary_payments" ON public.thirteenth_salary_payments FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
