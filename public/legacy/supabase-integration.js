// ========================================
// SUPABASE INTEGRATION FUNCTIONS
// ========================================

// Helper to get items from the DOM if window.currentItems is not set (new bill)
function getItemsFromDOM() {
    return window.currentItems || [];
}

/**
 * Format a raw bill number into the GST invoice number format: "N/YY-ZZ"
 * e.g. 21 → "21/26-27"  (if current fiscal year is 2026-27)
 * Fiscal year starts on April 1. If the invoice date field is filled in, use
 * that date; otherwise fall back to today.
 */
function formatBillNumber(rawNumber) {
    // Try to read the invoice date from the form; fall back to today
    let refDate = new Date();
    const invoiceDateEl = document.getElementById('invoiceDate');
    if (invoiceDateEl && invoiceDateEl.value) {
        refDate = new Date(invoiceDateEl.value + 'T00:00:00');
    }

    const month = refDate.getMonth() + 1; // 1-12
    const year  = refDate.getFullYear(); // e.g. 2026

    // Fiscal year: April (month 4) starts the new FY
    const fyStart = month >= 4 ? year       : year - 1; // e.g. 2026
    const fyEnd   = fyStart + 1;                          // e.g. 2027

    // Short year format: last two digits
    const fyStartShort = String(fyStart).slice(-2); // "26"
    const fyEndShort   = String(fyEnd).slice(-2);   // "27"

    return `${rawNumber}/${fyStartShort}-${fyEndShort}`;
}

/**
 * Lock the Invoice No field to prevent accidental edits after saving.
 * Shows a green '🔒 Locked' badge beneath the input.
 */
function lockInvoiceNo() {
    const input = document.getElementById('invoiceNo');
    if (input) {
        input.disabled = true;
        input.title = 'Invoice number is locked — matches the saved DB record';
    }
    // Add badge if not already there
    if (!document.getElementById('invoiceNoLockBadge')) {
        const badge = document.createElement('div');
        badge.id = 'invoiceNoLockBadge';
        badge.style.cssText = [
            'color: #10b981',
            'font-size: 0.78rem',
            'margin-top: 4px',
            'display: flex',
            'align-items: center',
            'gap: 4px',
            'opacity: 1',
            'transition: opacity 0.3s'
        ].join(';');
        badge.textContent = '🔒 Locked — matches saved DB record';
        const invoiceNoField = input && input.closest('.field');
        if (invoiceNoField) invoiceNoField.appendChild(badge);
    } else {
        const badge = document.getElementById('invoiceNoLockBadge');
        badge.style.opacity = '1';
    }
}

/**
 * Unlock the Invoice No field (called when a new bill number is loaded).
 */
function unlockInvoiceNo() {
    const input = document.getElementById('invoiceNo');
    if (input) {
        input.disabled = false;
        input.removeAttribute('title');
    }
    const badge = document.getElementById('invoiceNoLockBadge');
    if (badge) badge.remove();
}

/**
 * Initialize Supabase integration when Generate Bill section is shown
 */
async function initializeSupabaseIntegration() {
    // Check if already initialized to prevent double listener attachment
    if (window.supabaseIntegrationInitialized) return;

    try {
        // Initialize Supabase client
        window.getSupabaseClient();

        // Load next bill number
        await loadNextBillNumber();

        // Setup save button handler
        const saveBillBtn = document.getElementById('saveBillBtn');
        if (saveBillBtn) {
            saveBillBtn.addEventListener('click', saveBillToDatabase);
        }

        // Mark as initialized
        window.supabaseIntegrationInitialized = true;
        console.log('Supabase integration initialized');
    } catch (error) {
        console.error('Error initializing Supabase:', error);
    }
}

/**
 * Load next bill number from database
 */
async function loadNextBillNumber() {
    try {
        const nextNumber = await getNextBillNumber();
        const billNumberInput = document.getElementById('billNumber');
        if (billNumberInput) {
            billNumberInput.value = nextNumber;
        }
        // Mirror to Invoice No with fiscal-year formatting
        const invoiceNoInput = document.getElementById('invoiceNo');
        if (invoiceNoInput) {
            invoiceNoInput.value = formatBillNumber(nextNumber);
            invoiceNoInput.dataset.autoSynced = 'true';
            invoiceNoInput.dispatchEvent(new Event('input'));
        }
        // Phase 2: unlock for the fresh bill
        unlockInvoiceNo();
        // Phase 3: new bill = dirty until saved
        if (typeof window.markBillClean === 'function') {
            window.markBillClean(null); // reset saved id; bill is technically unsaved
        }
        window.billIsDirty = false; // fresh bill = no changes yet
    } catch (error) {
        console.error('Error loading next bill number:', error);
    }
}

/**
 * Save bill to database
 */
async function saveBillToDatabase() {
    try {
        const saveBillBtn = document.getElementById('saveBillBtn');
        const originalText = 'Save to DB';

        if (saveBillBtn.disabled) return;

        saveBillBtn.textContent = 'Saving...';
        saveBillBtn.disabled = true;

        // --- HELPER FUNCTIONS FOR SAFE EXTRACTION ---
        const getVal = (id) => {
            const el = document.getElementById(id);
            return el ? el.value : '';
        };

        const getNum = (id) => {
            const el = document.getElementById(id);
            // Handle both input values and textContent (for static displays)
            const text = el ? (el.value || el.textContent || '0') : '0';
            return parseFloat(text.replace(/[^\d.-]/g, '')) || 0;
        };

        const getText = (id) => {
            const el = document.getElementById(id);
            return el ? el.textContent.replace('₹', '').trim() : '0';
        };

        // --- COLLECT DATA ---
        const billData = {
            id: window.billSavedId || null,
            billNumber: getVal('billNumber'),
            invoiceNo: getVal('invoiceNo'),   // formatted invoice number e.g. "21/26-27"
            buyerName: getVal('buyerName'),
            buyerAddress: getVal('buyerAddress'),
            buyerGstin: getVal('buyerGst'), // Corrected ID
            invoiceDate: getVal('invoiceDate'),
            dcNo: getVal('dcNo'),
            refNo: getVal('refNo'),
            refDate: getVal('refDate'),
            items: getItemsFromDOM(),
            subtotal: parseFloat(getText('pTotalAmount') || 0),
            cgst: parseFloat(getText('pTotalCGST') || 0),
            sgst: parseFloat(getText('pTotalSGST') || 0),
            total: parseFloat(getText('pGrandTotal') || 0)
        };

        // Handle optional dates (convert empty string to null)
        if (!billData.refDate) billData.refDate = null;
        if (!billData.invoiceDate) billData.invoiceDate = null;

        // Validate bill number
        if (!billData.billNumber) {
            alert('Please enter a bill number');
            saveBillBtn.textContent = originalText;
            saveBillBtn.disabled = false;
            return;
        }

        console.log('Attempting to save bill with data:', billData);

        // Save to database
        const result = await saveBill(billData);
        console.log('Save result:', result);

        if (result.success) {
            saveBillBtn.textContent = 'Saved!';
            setTimeout(() => {
                saveBillBtn.textContent = originalText;
                saveBillBtn.disabled = false;
            }, 2000);

            // Deduct billed items from inventory (Supabase Cloud + localStorage fallback)
            try {
                if (Array.isArray(billData.items) && billData.items.length > 0) {
                    if (typeof deductInventoryFromDB === 'function') {
                        deductInventoryFromDB(billData.items);
                    }
                    const invRaw = localStorage.getItem('rst_inventory_data_v1');
                    let invData = invRaw ? JSON.parse(invRaw) : {};
                    billData.items.forEach(it => {
                        const itName = (it.desc || it.description || it.name || '').trim();
                        const itQty = parseFloat(it.qty) || 0;
                        if (itName && itQty > 0) {
                            let matchKey = Object.keys(invData).find(k => k.toLowerCase() === itName.toLowerCase()) || itName;
                            const currentStock = invData[matchKey] !== undefined ? invData[matchKey] : 0;
                            invData[matchKey] = Math.max(0, currentStock - itQty);
                        }
                    });
                    localStorage.setItem('rst_inventory_data_v1', JSON.stringify(invData));
                    console.log('Inventory successfully deducted after bill save.');
                }
            } catch (invErr) {
                console.error('Error updating inventory:', invErr);
            }

            // Phase 2: lock invoice no so it can't be changed after saving
            lockInvoiceNo();

            // Phase 3: mark bill as clean (no unsaved changes)
            if (typeof window.markBillClean === 'function') {
                window.markBillClean(result.data ? result.data.id : null);
            }

            // ✅ DO NOT auto-advance bill number here.
            // The page STAYS on the current bill so the user can print it.
            // The user must click "New Bill" to advance to the next number.
            // Show the New Bill button to prompt the user
            const newBillBtn = document.getElementById('newBillBtn');
            if (newBillBtn) {
                newBillBtn.style.display = 'inline-flex';
                newBillBtn.style.animation = 'none'; // reset
                // Briefly pulse to draw attention
                setTimeout(() => { newBillBtn.style.animation = ''; }, 50);
            }
        } else {
            console.error('Save failed:', result.error);
            alert('❌ Auto-save failed. Reason: ' + JSON.stringify(result.error));
            saveBillBtn.textContent = 'Error';
            setTimeout(() => {
                saveBillBtn.textContent = originalText;
                saveBillBtn.disabled = false;
            }, 3000);
        }
    } catch (error) {
        console.error('Critical Error in saveBillToDatabase:', error);
        alert('Critical Error: ' + error.message);
        const saveBillBtn = document.getElementById('saveBillBtn');
        if (saveBillBtn) {
            saveBillBtn.textContent = 'Save to DB';
            saveBillBtn.disabled = false;
        }
    }
}

/**
 * Load bill from database by bill number
 */
async function loadBillFromDatabase() {
    try {
        const loadBillNumber = document.getElementById('loadBillNumber').value;
        const statusDiv = document.getElementById('loadBillStatus');

        if (!loadBillNumber) {
            statusDiv.innerHTML = '<span style="color: #ef4444;">Please enter a bill number</span>';
            return;
        }

        statusDiv.innerHTML = '<span style="color: #10b981;">⏳ Loading...</span>';

        const result = await getBillByNumber(loadBillNumber);

        if (result.success) {
            // Populate form with bill data
            populateBillForm(result.data);
            statusDiv.innerHTML = '<span style="color: #10b981;">✅ Bill loaded successfully!</span>';

            setTimeout(() => {
                statusDiv.innerHTML = '';
            }, 3000);
        } else {
            statusDiv.innerHTML = '<span style="color: #ef4444;">❌ ' + result.error + '</span>';
        }
    } catch (error) {
        console.error('Error in loadBillFromDatabase:', error);
        const statusDiv = document.getElementById('loadBillStatus');
        statusDiv.innerHTML = '<span style="color: #ef4444;">❌ Error: ' + error.message + '</span>';
    }
}

/**
 * Populate form with loaded bill data
 */
function populateBillForm(billData) {
    // Helper to safely set value and trigger input event
    const setValue = (id, value) => {
        const el = document.getElementById(id);
        if (el) {
            el.value = value || '';
            // Critical: Trigger input event so script.js listeners update the preview
            el.dispatchEvent(new Event('input'));
        }
    };

    // Set bill number (no event needed as it doesn't affect preview directly)
    document.getElementById('billNumber').value = billData.bill_number;

    // Mirror to Invoice No — use saved invoice_no if present, else format from bill_number
    const invoiceNoInput = document.getElementById('invoiceNo');
    if (invoiceNoInput) {
        invoiceNoInput.value = billData.invoice_no || formatBillNumber(billData.bill_number);
        invoiceNoInput.dataset.autoSynced = 'true';
        invoiceNoInput.dispatchEvent(new Event('input'));
    }

    // Phase 2: bill loaded from DB is already saved — lock it
    lockInvoiceNo();
    // Phase 3: loaded bill is clean (it's the saved version)
    if (typeof window.markBillClean === 'function') {
        window.markBillClean(billData.id || null);
    }
    window.billIsDirty = false;

    // Set buyer details
    setValue('buyerName', billData.buyer_name);
    setValue('buyerAddress', billData.buyer_address);
    setValue('buyerGst', billData.buyer_gstin); // Corrected ID

    // Set other details
    setValue('invoiceDate', billData.invoice_date);
    setValue('dcNo', billData.dc_no);
    setValue('refNo', billData.ref_no);
    if (document.getElementById('refDate')) {
        setValue('refDate', billData.ref_date);
    }

    // Load items using the global function exposed in script.js
    if (window.loadInvoiceItems && Array.isArray(billData.items)) {
        window.loadInvoiceItems(billData.items);
    } else {
        console.warn('window.loadInvoiceItems not found or invalid items data');
    }

    alert('Bill Data loaded. Please verify details.');
}

// Initialize Supabase when Generate Bill section becomes visible
document.addEventListener('DOMContentLoaded', () => {
    const generateBillSection = document.getElementById('generateBillSection');
    if (generateBillSection) {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'style' && generateBillSection.style.display !== 'none') {
                    initializeSupabaseIntegration();
                }
            });
        });
        observer.observe(generateBillSection, { attributes: true });
    }

    // Keep Invoice No in sync with Bill Number — unless user manually edits Invoice No
    const billNumberInput = document.getElementById('billNumber');
    const invoiceNoInput = document.getElementById('invoiceNo');

    if (billNumberInput && invoiceNoInput) {
        // When user manually edits Invoice No → stop auto-sync
        invoiceNoInput.addEventListener('input', () => {
            const billVal = String(billNumberInput.value || '').trim();
            const invoiceVal = String(invoiceNoInput.value || '').trim();
            // If it differs from the bill number, user is customising it
            if (invoiceVal !== billVal) {
                invoiceNoInput.dataset.autoSynced = 'false';
            }
        });

        // When bill number changes → mirror to Invoice No only if still auto-synced
        billNumberInput.addEventListener('input', () => {
            if (invoiceNoInput.dataset.autoSynced !== 'false') {
                invoiceNoInput.value = formatBillNumber(billNumberInput.value);
                invoiceNoInput.dispatchEvent(new Event('input'));
            }
        });
    }

    // Wire up the "New Bill" button
    const newBillBtn = document.getElementById('newBillBtn');
    if (newBillBtn) {
        newBillBtn.addEventListener('click', startNewBill);
    }
});

/**
 * Start a completely fresh bill.
 * This is the ONLY place bill number advances — never auto-called after save.
 */
async function startNewBill() {
    const confirmed = window.billIsDirty
        ? confirm('⚠️ You have unsaved changes on the current bill.\n\nAre you sure you want to start a new bill? Unsaved data will be lost.')
        : true;

    if (!confirmed) return;

    // 1. Reset the form
    const form = document.getElementById('invoiceForm');
    if (form) form.reset();

    // 2. Clear items array via the global reset exposed by script.js
    if (typeof window.resetBillItems === 'function') {
        window.resetBillItems();
    }

    // 3. Unlock invoice no and remove lock badge
    unlockInvoiceNo();

    // 4. Re-set today's date on the invoice date field
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISODate = new Date(now.getTime() - offset).toISOString().split('T')[0];
    const invoiceDateEl = document.getElementById('invoiceDate');
    if (invoiceDateEl) {
        invoiceDateEl.value = localISODate;
        invoiceDateEl.dispatchEvent(new Event('input'));
    }

    // 5. Disable buttons until items are added
    const saveBillBtn = document.getElementById('saveBillBtn');
    const printBtn    = document.getElementById('printBtn');
    if (saveBillBtn) { saveBillBtn.disabled = true; saveBillBtn.textContent = 'Save to DB'; }
    if (printBtn)    printBtn.disabled = true;

    // 6. Hide New Bill button (it will re-appear after next save)
    const newBillBtn = document.getElementById('newBillBtn');
    if (newBillBtn) newBillBtn.style.display = 'none';

    // 7. Load next bill number from DB (advance counter HERE, on user intent)
    await loadNextBillNumber();

    // 8. Reset dirty state — fresh bill, nothing to save yet
    window.billIsDirty = false;

    console.log('New bill started.');
}
