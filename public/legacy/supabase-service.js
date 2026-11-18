// Supabase Service Layer
// All database operations for bill management

/**
 * Get the next available bill number
 * @returns {Promise<number>} Next bill number
 */
async function getNextBillNumber() {
    try {
        const supabase = window.getSupabaseClient();

        // Query for the maximum bill_number among regular bills (which must have items and positive numbers)
        const { data, error } = await supabase
            .from('bills')
            .select('bill_number')
            .gt('bill_number', 0)
            .not('items', 'eq', '[]')
            .order('bill_number', { ascending: false })
            .limit(1);

        if (error) {
            console.error('Error fetching max bill number:', error);
            return 1; // Default to 1 if error
        }

        // If no bills exist, start from 1
        if (!data || data.length === 0) {
            return 1;
        }

        // Return max + 1
        return data[0].bill_number + 1;
    } catch (error) {
        console.error('Exception in getNextBillNumber:', error);
        return 1;
    }
}

/**
 * Save a bill to the database
 * @param {Object} billData - Bill data to save
 * @returns {Promise<Object>} Result with success status and data/error
 */
async function saveBill(billData) {
    try {
        const supabase = window.getSupabaseClient();

        // Prepare bill record
        const billRecord = {
            bill_number: parseInt(billData.billNumber),
            invoice_no: billData.invoiceNo || null,  // formatted e.g. "21/26-27"
            buyer_name: billData.buyerName,
            buyer_address: billData.buyerAddress,
            buyer_gstin: billData.buyerGstin || null,
            invoice_date: billData.invoiceDate || null,
            dc_no: billData.dcNo || null,
            ref_no: billData.refNo || null,
            ref_date: billData.refDate || null,
            items: billData.items, // JSON array
            subtotal: parseFloat(billData.subtotal),
            cgst: parseFloat(billData.cgst),
            sgst: parseFloat(billData.sgst),
            total: parseFloat(billData.total)
        };

        if (billData.pdfUrl !== undefined) {
            billRecord.pdf_url = billData.pdfUrl || null;
        }

        let response;
        if (billData.id) {
            // Update existing bill by UUID
            response = await supabase
                .from('bills')
                .update(billRecord)
                .eq('id', billData.id)
                .select();
        } else {
            // Insert new bill
            response = await supabase
                .from('bills')
                .insert([billRecord])
                .select();
        }

        const { data, error } = response;

        if (error) {
            // Check if it's a duplicate bill number error
            if (error.code === '23505') { // Unique constraint violation
                return {
                    success: false,
                    error: 'Bill number already exists. Please use a different number.'
                };
            }

            console.error('Error saving bill:', error);
            return {
                success: false,
                error: error.message
            };
        }

        return {
            success: true,
            data: data[0]
        };
    } catch (error) {
        console.error('Exception in saveBill:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Get a bill by bill number
 * @param {number} billNumber - Bill number to search for
 * @returns {Promise<Object>} Result with success status and data/error
 */
async function getBillByNumber(billNumber) {
    try {
        const supabase = window.getSupabaseClient();

        const { data, error } = await supabase
            .from('bills')
            .select('*')
            .eq('bill_number', parseInt(billNumber))
            .single();

        if (error) {
            if (error.code === 'PGRST116') { // No rows returned
                return {
                    success: false,
                    error: 'Bill not found'
                };
            }

            console.error('Error fetching bill:', error);
            return {
                success: false,
                error: error.message
            };
        }

        return {
            success: true,
            data: data
        };
    } catch (error) {
        console.error('Exception in getBillByNumber:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Get all bills (for future list view)
 * @param {number} limit - Number of bills to fetch
 * @returns {Promise<Object>} Result with success status and data/error
 */
async function getAllBills(limit = 50) {
    try {
        const supabase = window.getSupabaseClient();

        const { data, error } = await supabase
            .from('bills')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('Error fetching bills:', error);
            return {
                success: false,
                error: error.message
            };
        }

        return {
            success: true,
            data: data
        };
    } catch (error) {
        console.error('Exception in getAllBills:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Upload PDF to Supabase Storage (optional)
 * @param {Blob} pdfBlob - PDF file as blob
 * @param {number} billNumber - Bill number for filename
 * @returns {Promise<Object>} Result with success status and URL/error
 */
async function uploadPDFToStorage(pdfBlob, billNumber) {
    try {
        const supabase = window.getSupabaseClient();

        const fileName = `bill_${billNumber}_${Date.now()}.pdf`;

        const { data, error } = await supabase.storage
            .from('bill-pdfs')
            .upload(fileName, pdfBlob, {
                contentType: 'application/pdf',
                upsert: false
            });

        if (error) {
            console.error('Error uploading PDF:', error);
            return {
                success: false,
                error: error.message
            };
        }

        // Get public URL
        const { data: urlData } = supabase.storage
            .from('bill-pdfs')
            .getPublicUrl(fileName);

        return {
            success: true,
            url: urlData.publicUrl
        };
    } catch (error) {
        console.error('Exception in uploadPDFToStorage:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Check if bill number exists
 * @param {number} billNumber - Bill number to check
 * @returns {Promise<boolean>} True if exists, false otherwise
 */
async function billNumberExists(billNumber) {
    try {
        const supabase = window.getSupabaseClient();

        const { data, error } = await supabase
            .from('bills')
            .select('bill_number')
            .eq('bill_number', parseInt(billNumber))
            .single();

        if (error && error.code === 'PGRST116') {
            return false; // Bill doesn't exist
        }

        return data !== null;
    } catch (error) {
        console.error('Exception in billNumberExists:', error);
        return false;
    }
}

/**
 * Fetch all inventory records from Supabase
 * @returns {Promise<Array>} List of inventory items
 */
async function fetchInventoryFromDB() {
    try {
        const supabase = window.getSupabaseClient();
        const { data, error } = await supabase
            .from('inventory')
            .select('*');
        if (error) throw error;
        return data || [];
    } catch (err) {
        console.error('Error fetching inventory from Supabase:', err);
        return [];
    }
}

/**
 * Upsert an inventory item quantity in Supabase
 * @param {string} itemName - Name of item
 * @param {number} quantity - New quantity
 * @param {string} hsn - Optional HSN code
 */
async function updateInventoryInDB(itemName, quantity, hsn = '') {
    try {
        const supabase = window.getSupabaseClient();
        const { data, error } = await supabase
            .from('inventory')
            .upsert(
                { item_name: itemName, quantity: Math.max(0, quantity), hsn: hsn || '', updated_at: new Date().toISOString() },
                { onConflict: 'item_name' }
            );
        if (error) throw error;
        return { success: true, data };
    } catch (err) {
        console.error('Error updating inventory in Supabase:', err);
        return { success: false, error: err };
    }
}

/**
 * Delete an inventory item from Supabase
 * @param {string} itemName - Name of item to delete
 */
async function deleteInventoryFromDB(itemName) {
    try {
        const supabase = window.getSupabaseClient();
        const { data, error } = await supabase
            .from('inventory')
            .delete()
            .eq('item_name', itemName);
        if (error) throw error;
        return { success: true, data };
    } catch (err) {
        console.error('Error deleting inventory item from Supabase:', err);
        return { success: false, error: err };
    }
}

/**
 * Deduct quantities of billed items in Supabase
 * @param {Array} items - List of billed items {desc, qty, ...}
 */
async function deductInventoryFromDB(items) {
    try {
        const supabase = window.getSupabaseClient();
        if (!items || !items.length) return;

        // Fetch current stock
        const { data: currentStock, error } = await supabase
            .from('inventory')
            .select('item_name, quantity');

        if (error) throw error;

        const stockMap = {};
        (currentStock || []).forEach(row => {
            stockMap[row.item_name.toLowerCase()] = { name: row.item_name, qty: row.quantity };
        });

        const updates = [];
        for (const it of items) {
            const rawName = (it.desc || it.description || it.name || '').trim();
            const billedQty = parseFloat(it.qty) || 0;
            if (!rawName || billedQty <= 0) continue;

            const existing = stockMap[rawName.toLowerCase()];
            if (existing) {
                const newQty = Math.max(0, existing.qty - billedQty);
                updates.push({
                    item_name: existing.name,
                    quantity: newQty,
                    updated_at: new Date().toISOString()
                });
                existing.qty = newQty; // update local map in case item is repeated
            }
        }

        if (updates.length > 0) {
            const { error: upsertErr } = await supabase
                .from('inventory')
                .upsert(updates, { onConflict: 'item_name' });
            if (upsertErr) console.error('Error applying inventory deduction:', upsertErr);
        }
    } catch (err) {
        console.error('Exception in deductInventoryFromDB:', err);
    }
}
