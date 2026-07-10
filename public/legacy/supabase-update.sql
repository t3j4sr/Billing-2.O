-- ========================================
-- UPDATE EXISTING BILLS TABLE
-- ========================================
-- Run this SQL in your Supabase SQL Editor
-- to add the missing columns to your existing table

-- Add invoice_date column
ALTER TABLE bills 
ADD COLUMN IF NOT EXISTS invoice_date DATE;

-- Add dc_no column
ALTER TABLE bills 
ADD COLUMN IF NOT EXISTS dc_no TEXT;

-- Add ref_no column
ALTER TABLE bills 
ADD COLUMN IF NOT EXISTS ref_no TEXT;

-- Add ref_date column
ALTER TABLE bills 
ADD COLUMN IF NOT EXISTS ref_date DATE;

-- Add invoice_no column (formatted bill number e.g. "21/26-27")
-- This stores the exact string printed on the bill, so DB and PDF always match.
ALTER TABLE bills
ADD COLUMN IF NOT EXISTS invoice_no TEXT;

-- Backfill invoice_no for rows that don't have it yet (optional convenience)
-- UPDATE bills SET invoice_no = bill_number::TEXT WHERE invoice_no IS NULL;

-- ========================================
-- VERIFICATION
-- ========================================
-- After running, you can verify the columns exist:
-- SELECT column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_name = 'bills';
