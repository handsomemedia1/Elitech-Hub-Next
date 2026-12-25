-- Migration 013: Invoices made in the admin dashboard (/admin/invoices)
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    number TEXT UNIQUE NOT NULL,                      -- EH-2026-0001
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    customer_address TEXT,
    items JSONB NOT NULL,                             -- [{ description, quantity, price }]
    currency VARCHAR(3) NOT NULL DEFAULT 'NGN',
    discount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    amount_paid NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE,
    payment_details TEXT,
    notes TEXT,
    void BOOLEAN NOT NULL DEFAULT FALSE,              -- cancelled, but kept for the records
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_created ON public.invoices(created_at DESC);

-- No policies on purpose: only the server (service role) can read or write invoices.
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

NOTIFY pgrst, 'reload schema';
