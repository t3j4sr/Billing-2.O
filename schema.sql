CREATE TABLE bills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bill_number INTEGER UNIQUE NOT NULL,
    invoice_no TEXT,
    buyer_name TEXT NOT NULL,
    buyer_address TEXT,
    buyer_gstin TEXT,
    items JSONB NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    cgst DECIMAL(10, 2) NOT NULL,
    sgst DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    pdf_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    invoice_date DATE,
    dc_no TEXT,
    ref_no TEXT,
    ref_date DATE
);

CREATE INDEX idx_bills_bill_number ON bills(bill_number);
CREATE INDEX idx_bills_created_at ON bills(created_at DESC);

ALTER TABLE bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on bills" ON bills
    FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE TABLE payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    buyer_name TEXT NOT NULL,
    amount_received DECIMAL(10, 2) NOT NULL,
    date_received DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payments_buyer_name ON payments(buyer_name);
CREATE INDEX idx_payments_date_received ON payments(date_received DESC);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on payments" ON payments
    FOR ALL
    USING (true)
    WITH CHECK (true);
