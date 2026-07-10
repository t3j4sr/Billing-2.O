-- ========================================
-- PAYMENTS TABLE SCHEMA
-- ========================================
-- Run this SQL in your Supabase SQL Editor

-- Create payments table to track payment receipts
CREATE TABLE IF NOT EXISTS payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    buyer_name TEXT NOT NULL,
    amount_received DECIMAL(10, 2) NOT NULL,
    date_received DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on buyer_name for fast lookups
CREATE INDEX IF NOT EXISTS idx_payments_buyer_name ON payments(buyer_name);

-- Create index on date_received for sorting
CREATE INDEX IF NOT EXISTS idx_payments_date_received ON payments(date_received DESC);

-- Enable RLS
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Allow all operations (same as bills table)
CREATE POLICY "Allow all operations on payments" ON payments
    FOR ALL
    USING (true)
    WITH CHECK (true);
