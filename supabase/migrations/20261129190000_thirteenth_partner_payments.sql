ALTER TABLE public.thirteenth_salary_payments
  ALTER COLUMN employee_id DROP NOT NULL,
  ADD COLUMN recipient_kind TEXT NOT NULL DEFAULT 'employee',
  ADD COLUMN recipient_name TEXT,
  ADD COLUMN payer_cnpj TEXT NOT NULL DEFAULT '39973085000120',
  ADD COLUMN expense_cnpj TEXT NOT NULL DEFAULT '39973085000120',
  ADD CONSTRAINT thirteenth_recipient_check CHECK (
    (recipient_kind = 'employee' AND employee_id IS NOT NULL)
    OR (recipient_kind = 'partner' AND employee_id IS NULL AND NULLIF(BTRIM(recipient_name), '') IS NOT NULL)
  ),
  ADD CONSTRAINT thirteenth_cnpj_check CHECK (
    payer_cnpj ~ '^[0-9]{14}$' AND expense_cnpj ~ '^[0-9]{14}$'
  );
