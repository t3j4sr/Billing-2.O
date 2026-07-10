-- ========================================
-- SUPABASE DATABASE SCHEMA
-- ========================================
-- Run this SQL in your Supabase SQL Editor
-- to create the bills table and indexes

-- Create bills table
CREATE TABLE bills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bill_number INTEGER UNIQUE NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_address TEXT,
    buyer_gstin TEXT,
    invoice_date DATE,
    dc_no TEXT,
    ref_no TEXT,
    ref_date DATE,
    items JSONB NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    cgst DECIMAL(10, 2) NOT NULL,
    sgst DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    pdf_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on bill_number for fast lookups
CREATE INDEX idx_bills_bill_number ON bills(bill_number);

-- Create index on created_at for sorting
CREATE INDEX idx_bills_created_at ON bills(created_at DESC);

-- ========================================
-- OPTIONAL: CREATE STORAGE BUCKET FOR PDFs
-- ========================================
-- Run this in Supabase Storage section:
-- 1. Go to Storage in Supabase Dashboard
-- 2. Create a new bucket named "bill-pdfs"
-- 3. Set it to Public if you want PDFs to be accessible via URL
-- 4. Or keep it Private and use signed URLs

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- ========================================
-- Enable RLS on the bills table
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (adjust as needed for your security requirements)
CREATE POLICY "Allow all operations on bills" ON bills
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- For production, you should create more restrictive policies based on your auth setup
-- Example: Only allow authenticated users
-- CREATE POLICY "Authenticated users can read bills" ON bills
--     FOR SELECT
--     USING (auth.role() = 'authenticated');

-- CREATE POLICY "Authenticated users can insert bills" ON bills
--     FOR INSERT
--     WITH CHECK (auth.role() = 'authenticated');
