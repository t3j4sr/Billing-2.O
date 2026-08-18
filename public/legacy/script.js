document.addEventListener('DOMContentLoaded', () => {

    // --- STATE ---
    let items = [];
    let igstMode = false; // false = CGST+SGST (default), true = IGST
    let showAllFromCatalog = false;

    // --- DIRTY STATE (Phase 3) ---
    // billIsDirty = true  → unsaved changes exist; print should warn
    // billIsDirty = false → bill is clean (just saved OR freshly loaded from DB)
    window.billIsDirty = false;
    window.billSavedId  = null; // Supabase row id of the last successful save

    function markDirty() {
        window.billIsDirty = true;
        // Dim the lock badge (if visible) to hint that it's out of date
        const badge = document.getElementById('invoiceNoLockBadge');
        if (badge) badge.style.opacity = '0.4';
    }

    function markClean(savedId) {
        window.billIsDirty = false;
        window.billSavedId  = savedId || null;
    }

    // Expose so supabase-integration.js can call markClean after a successful save
    window.markBillClean = markClean;

    // --- DOM ELEMENTS ---
    const invoiceForm = document.getElementById('invoiceForm');
    const addItemBtn = document.getElementById('addItemBtn');
    const addedItemsList = document.getElementById('addedItemsList');
    const printBtn = document.getElementById('printBtn');
    const igstModeBtn = document.getElementById('igstModeBtn');
    const courierChargeInput = document.getElementById('courierCharge');

    // --- IGST TOGGLE ---
    if (igstModeBtn) {
        igstModeBtn.addEventListener('click', () => {
            igstMode = !igstMode;
            igstModeBtn.style.opacity = igstMode ? '1' : '0.65';
            igstModeBtn.style.boxShadow = igstMode ? '0 0 8px #8b5cf6' : 'none';
            igstModeBtn.title = igstMode
                ? 'IGST mode ON — click to switch back to CGST+SGST'
                : 'Toggle IGST mode — shows IGST 18% instead of CGST 9% + SGST 9%';
            markDirty();
            generateBill();
        });
    }

    // --- COURIER CHARGE LISTENER ---
    if (courierChargeInput) {
        courierChargeInput.addEventListener('input', () => {
            markDirty();
            generateBill();
        });
    }

    // --- COURIER BUTTON ---
    const courierBtn = document.getElementById('courierBtn');
    function updateCourierBtn() {
        if (!courierBtn || !courierChargeInput) return;
        const amt = parseFloat(courierChargeInput.value) || 0;
        if (amt > 0) {
            courierBtn.textContent = `📦 Courier: ₹${amt.toFixed(2)}`;
            courierBtn.classList.add('active');
        } else {
            courierBtn.textContent = '📦 Courier Charges';
            courierBtn.classList.remove('active');
        }
    }

    if (courierBtn && courierChargeInput) {
        courierBtn.addEventListener('click', () => {
            const current = parseFloat(courierChargeInput.value) || 0;
            const input = prompt('Enter Courier Charges (₹):\n(Enter 0 to remove)', current > 0 ? current.toFixed(2) : '');
            if (input === null) return; // user cancelled
            const parsed = parseFloat(input);
            const newVal = isNaN(parsed) || parsed < 0 ? 0 : parsed;
            courierChargeInput.value = newVal.toFixed(2);
            courierChargeInput.dispatchEvent(new Event('input'));
            updateCourierBtn();
        });

        // Keep button in sync when the hidden input is changed by any other code
        courierChargeInput.addEventListener('input', updateCourierBtn);
    }


    // Inputs
    const itemDesc = document.getElementById('itemDesc');
    const itemHsn = document.getElementById('itemHsn');
    const itemQty = document.getElementById('itemQty');
    const itemUnit = document.getElementById('itemUnit');
    const itemRate = document.getElementById('itemRate');
    const itemGst = document.getElementById('itemGst');

    // Preview Fields (Meta) - Auto-sync on input
    const metaFields = ['invoiceNo', 'invoiceDate', 'dcNo', 'refNo', 'refDate', 'buyerName', 'buyerAddress', 'buyerGst'];
    metaFields.forEach(id => {
        const el = document.getElementById(id);
        const pId = 'p' + id.charAt(0).toUpperCase() + id.slice(1);
        const pEl = document.getElementById(pId);
        if (el && pEl) {
            // Initial sync
            if (id.includes('Date') && el.value) {
                pEl.textContent = formatDate(el.value);
            } else {
                pEl.textContent = el.value;
            }
            // Listener for changes
            el.addEventListener('input', () => {
                markDirty(); // any field change = unsaved
                if (id.includes('Date') && el.value) {
                    pEl.textContent = formatDate(el.value);
                } else {
                    pEl.textContent = el.value;
                }

                // Hide/show GSTIN row based on buyerGst value
                if (id === 'buyerGst') {
                    const gstRow = document.getElementById('buyerGstRow');
                    if (gstRow) {
                        gstRow.style.display = el.value.trim() ? 'block' : 'none';
                    }
                }
            });
        }
    });

    // Set default date to today for Invoice Date only
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISODate = new Date(now.getTime() - offset).toISOString().split('T')[0];

    const invoiceDateEl = document.getElementById('invoiceDate');
    if (invoiceDateEl) {
        invoiceDateEl.value = localISODate;
        invoiceDateEl.dispatchEvent(new Event('input'));
    }

    // Initially hide GSTIN row if empty
    const buyerGstInput = document.getElementById('buyerGst');
    const buyerGstRow = document.getElementById('buyerGstRow');
    if (buyerGstInput && buyerGstRow && !buyerGstInput.value.trim()) {
        buyerGstRow.style.display = 'none';
    }

    // --- BUYER AUTOCOMPLETE LOGIC ---
    const buyerInput = document.getElementById('buyerName');
    const buyerDropdown = document.getElementById('buyerAutocomplete');
    const buyerAddressInput = document.getElementById('buyerAddress');

    buyerInput.addEventListener('input', () => {
        const query = buyerInput.value.toLowerCase().trim();
        buyerDropdown.innerHTML = '';

        if (!query || typeof BUYERS_DATABASE === 'undefined') {
            buyerDropdown.style.display = 'none';
            return;
        }

        const startsWithMatches = BUYERS_DATABASE.filter(b =>
            b.name.toLowerCase().startsWith(query)
        );
        const containsMatches = BUYERS_DATABASE.filter(b =>
            !b.name.toLowerCase().startsWith(query) &&
            b.name.toLowerCase().includes(query)
        );
        const matches = [...startsWithMatches, ...containsMatches];

        if (matches.length > 0) {
            matches.forEach(buyer => {
                const item = document.createElement('div');
                item.className = 'autocomplete-item';
                item.innerHTML = `
                    <strong>${buyer.name}</strong>
                    <span>${buyer.gst ? buyer.gst + ' - ' : ''}${buyer.address.split('\n')[0]}</span>
                `;
                item.addEventListener('click', () => {
                    buyerInput.value = buyer.name;
                    buyerAddressInput.value = buyer.address;
                    buyerGstInput.value = buyer.gst || ''; // Default to empty string if missing

                    // Trigger input events to sync preview
                    buyerInput.dispatchEvent(new Event('input'));
                    buyerAddressInput.dispatchEvent(new Event('input'));
                    buyerGstInput.dispatchEvent(new Event('input'));

                    buyerDropdown.style.display = 'none';
                });
                buyerDropdown.appendChild(item);
            });
            buyerDropdown.style.display = 'block';
        } else {
            buyerDropdown.style.display = 'none';
        }
    });

    // Close dropdown on click outside
    document.addEventListener('click', (e) => {
        if (!buyerInput.contains(e.target) && !buyerDropdown.contains(e.target)) {
            buyerDropdown.style.display = 'none';
        }
    });

    // --- FUZZY DUPLICATE BUYER WARNING ---
    // Loads all unique buyer names from Supabase once, then warns if the typed
    // name closely resembles an existing buyer without being in the catalog.

    let _dbBuyerNames = []; // cache of known buyer names from DB

    // Simple similarity: what % of characters in 'a' appear in 'b' (case-insensitive)
    function _nameSimilarity(a, b) {
        a = a.toLowerCase().trim();
        b = b.toLowerCase().trim();
        if (a === b) return 1;
        if (b.includes(a) || a.includes(b)) return 0.85;
        // Count matching bigrams
        const bigrams = (s) => {
            const set = new Set();
            for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
            return set;
        };
        const aGrams = bigrams(a), bGrams = bigrams(b);
        let matches = 0;
        aGrams.forEach(g => { if (bGrams.has(g)) matches++; });
        return (2 * matches) / (aGrams.size + bGrams.size || 1);
    }

    // Fetch buyer names once after Supabase is ready
    async function _loadDbBuyerNames() {
        try {
            const sb = window.getSupabaseClient ? window.getSupabaseClient() : null;
            if (!sb) return;
            const { data } = await sb.from('bills').select('buyer_name');
            if (data) {
                const names = [...new Set(data.map(r => (r.buyer_name || '').trim()).filter(Boolean))];
                _dbBuyerNames = names;
            }
        } catch (_) { /* silent — non-critical */ }
    }
    _loadDbBuyerNames();

    // Warning element injected below the buyer input
    let _warnEl = null;
    function _getOrCreateWarn() {
        if (!_warnEl) {
            _warnEl = document.createElement('div');
            _warnEl.id = 'buyerDupeWarn';
            _warnEl.style.cssText = [
                'margin-top:6px', 'padding:8px 12px',
                'background:rgba(245,158,11,0.12)',
                'border:1px solid rgba(245,158,11,0.35)',
                'border-radius:8px', 'font-size:0.82rem',
                'color:#fbbf24', 'display:none',
                'cursor:pointer', 'user-select:none',
                'transition:background 0.2s'
            ].join(';');
            buyerInput.closest('.field') && buyerInput.closest('.field').appendChild(_warnEl);
        }
        return _warnEl;
    }

    buyerInput.addEventListener('input', () => {
        const typed = buyerInput.value.trim();
        const warn = _getOrCreateWarn();
        warn.style.display = 'none';
        warn.onclick = null;

        if (!typed || typed.length < 4) return;

        // Only show warning if typed name doesn't exactly match a catalog buyer
        const inCatalog = typeof BUYERS_DATABASE !== 'undefined' &&
            BUYERS_DATABASE.some(b => b.name.toLowerCase() === typed.toLowerCase());
        if (inCatalog) return;

        // Find best matching DB buyer name
        let bestName = null, bestScore = 0;
        _dbBuyerNames.forEach(name => {
            const score = _nameSimilarity(typed, name);
            if (score > bestScore) { bestScore = score; bestName = name; }
        });

        // Show if ≥68% similar but not identical
        if (bestScore >= 0.68 && bestName && bestName.toLowerCase() !== typed.toLowerCase()) {
            warn.textContent = `⚠️ Similar buyer exists: "${bestName}" — click to use it`;
            warn.style.display = 'block';
            warn.onclick = () => {
                buyerInput.value = bestName;
                buyerInput.dispatchEvent(new Event('input'));
                warn.style.display = 'none';
            };
        }
    });


    // --- PRODUCT AUTOCOMPLETE LOGIC ---
    const productDropdown = document.getElementById('productAutocomplete');

    function getAvailableProducts() {
        if (typeof PRODUCTS_DATABASE === 'undefined') return [];
        
        const currentBuyer = buyerInput.value.trim().replace(/\s+/g, ' ');
        
        // Find if this is a known buyer in BUYERS_DATABASE
        const buyer = (typeof BUYERS_DATABASE !== 'undefined')
            ? BUYERS_DATABASE.find(b => b.name.toLowerCase() === currentBuyer.toLowerCase())
            : null;
            
        const allProducts = Array.isArray(PRODUCTS_DATABASE) ? [...PRODUCTS_DATABASE] : [];

        if (buyer && buyer.custom_prices) {
            const customPrices = buyer.custom_prices;
            const matchedKeys = new Set();
            
            // Map existing products in database to custom prices if available
            const productsWithCustomPrices = allProducts.map(p => {
                const matchedKey = Object.keys(customPrices).find(k => k.toLowerCase() === p.name.toLowerCase());
                if (matchedKey) {
                    matchedKeys.add(matchedKey.toLowerCase());
                    return {
                        ...p,
                        price: customPrices[matchedKey]
                    };
                }
                return p;
            });
            
            // Add any custom price items that are NOT in PRODUCTS_DATABASE
            const extraCustomProducts = [];
            for (const [name, price] of Object.entries(customPrices)) {
                if (!matchedKeys.has(name.toLowerCase())) {
                    const p = PRODUCTS_DATABASE.find(prod => prod.name.toLowerCase() === name.toLowerCase());
                    extraCustomProducts.push({
                        name: name,
                        hsn: p ? p.hsn : "",
                        gst: p ? p.gst : undefined,
                        price: price
                    });
                }
            }
            
            return [...productsWithCustomPrices, ...extraCustomProducts];
        }
        
        return allProducts;
    }

    function showProducts(filter = '') {
        const availableProducts = getAvailableProducts();
        const query = filter.toLowerCase().trim();

        productDropdown.innerHTML = '';

        // Resolve current buyer to check for custom prices
        const currentBuyerName = buyerInput.value.trim().replace(/\s+/g, ' ');
        const buyer = (typeof BUYERS_DATABASE !== 'undefined') 
            ? BUYERS_DATABASE.find(b => b.name.trim().toLowerCase() === currentBuyerName.toLowerCase()) 
            : null;

        const buyerHasCustomPrices = !!(buyer && buyer.custom_prices);
        let matches = availableProducts;

        if (buyerHasCustomPrices && !showAllFromCatalog) {
            // Get only the buyer's custom priced items
            const customPrices = buyer.custom_prices;
            matches = availableProducts.filter(p => {
                const matchedKey = Object.keys(customPrices).find(k => k.toLowerCase() === p.name.toLowerCase());
                return !!matchedKey;
            });
        }

        // Apply typing query filter if present
        if (query) {
            matches = matches.filter(p => p.name.toLowerCase().includes(query));
        }

        if (matches.length > 0) {
            matches.forEach(product => {
                // Find custom price or fallback
                let sellingPrice = product.price;
                if (buyer && buyer.custom_prices) {
                    const matchedKey = Object.keys(buyer.custom_prices).find(k => k.toLowerCase() === product.name.toLowerCase());
                    if (matchedKey) {
                        sellingPrice = buyer.custom_prices[matchedKey];
                    }
                }

                const item = document.createElement('div');
                item.className = 'autocomplete-item';
                const gstRate = product.gst !== undefined ? product.gst : (typeof HSN_GST_MAP !== 'undefined' ? HSN_GST_MAP[product.hsn] : 18);
                item.innerHTML = `
                    <strong>${product.name}</strong>
                    <span>HSN: ${product.hsn} (${gstRate}%) - ₹${sellingPrice.toFixed(2)}</span>
                `;
                item.addEventListener('click', () => {
                    itemDesc.value = product.name;
                    itemHsn.value = product.hsn;
                    itemRate.value = sellingPrice;

                    // Auto-set GST based on product.gst or fallback to HSN_GST_MAP
                    if (product.gst !== undefined) {
                        itemGst.value = product.gst;
                    } else if (typeof HSN_GST_MAP !== 'undefined' && product.hsn && HSN_GST_MAP[product.hsn] !== undefined) {
                        itemGst.value = HSN_GST_MAP[product.hsn];
                    }

                    productDropdown.style.display = 'none';
                    showAllFromCatalog = false; // Reset state upon selection

                    // Focus next field (Quantity)
                    itemQty.focus();
                });
                productDropdown.appendChild(item);
            });
        }

        // If showAllFromCatalog is false, and the buyer has custom prices, show the special button
        if (buyerHasCustomPrices && !showAllFromCatalog) {
            const showAllBtn = document.createElement('div');
            showAllBtn.className = 'autocomplete-item show-all-btn';
            showAllBtn.innerHTML = `🔍 Search entire database catalog...`;
            showAllBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent closing dropdown
                showAllFromCatalog = true;
                showProducts(itemDesc.value); // Re-render dropdown with all products!
                itemDesc.focus(); // Keep input focused
            });
            productDropdown.appendChild(showAllBtn);
        }

        if (matches.length > 0 || (buyerHasCustomPrices && !showAllFromCatalog)) {
            productDropdown.style.display = 'block';
        } else {
            productDropdown.style.display = 'none';
        }
    }

    itemDesc.addEventListener('input', () => {
        if (!itemDesc.value.trim()) {
            showAllFromCatalog = false;
        }
        showProducts(itemDesc.value);
    });

    itemDesc.addEventListener('focus', () => {
        if (!itemDesc.value) {
            showAllFromCatalog = false;
        }
        showProducts(itemDesc.value);
    });

    // Close product dropdown on click outside
    document.addEventListener('click', (e) => {
        if (!itemDesc.contains(e.target) && !productDropdown.contains(e.target)) {
            productDropdown.style.display = 'none';
            showAllFromCatalog = false;
        }
    });

    // --- ADD ITEM LOGIC ---
    addItemBtn.addEventListener('click', () => {
        let desc = itemDesc.value.trim();
        const hsn = itemHsn.value.trim();
        const qty = parseFloat(itemQty.value) || 0;
        const unit = itemUnit ? itemUnit.value : 'nos.';
        const rate = parseFloat(itemRate.value) || 0;
        const gst = parseFloat(itemGst.value) || 0;

        if (!desc || qty <= 0 || rate <= 0) {
            alert("Please enter valid item details (Description, Qty > 0, Rate > 0).");
            return;
        }

        const amount = qty * rate;

        // Lookup cost price from PRODUCTS_DATABASE to calculate profit later and normalize casing
        let cost_price = 0;
        if (typeof PRODUCTS_DATABASE !== 'undefined' && Array.isArray(PRODUCTS_DATABASE)) {
            const product = PRODUCTS_DATABASE.find(p => p.name.trim().toLowerCase() === desc.trim().toLowerCase());
            if (product) {
                cost_price = product.cost_price || 0;
                desc = product.name; // Normalize standard product name casing
            }
        }

        items.push({ desc, hsn, qty, unit, rate, gst, amount, cost_price });

        // Reset Inputs
        itemDesc.value = '';
        itemHsn.value = '';
        itemQty.value = 1;
        if (itemUnit) itemUnit.value = 'nos.';
        itemRate.value = '';
        itemDesc.focus();

        // Expose items globally for Supabase saving
        window.currentItems = items;

        markDirty(); // items changed = unsaved
        renderAddedList();
        generateBill();
    });

    // --- EXTERNAL LOAD ITEMS ---
    window.loadInvoiceItems = (newItems) => {
        if (!Array.isArray(newItems)) {
            console.error("Invalid items data loaded");
            return;
        }
        items = newItems;
        window.currentItems = items;
        renderAddedList();
        generateBill();
        console.log("Items loaded from database:", items);
    };

    // --- RESET ITEMS (called by startNewBill) ---
    window.resetBillItems = () => {
        items = [];
        window.currentItems = [];
        renderAddedList();
        generateBill();
    };

    // --- RENDER MINI LIST (EDITOR) ---
    function renderAddedList() {
        addedItemsList.innerHTML = '';
        items.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'added-item-row';
            div.innerHTML = `
                <span>${item.desc} (x${item.qty} ${item.unit || 'nos.'})</span>
                <span>
                    ₹${item.amount.toFixed(2)} 
                    <span class="btn-del" data-index="${index}">×</span>
                </span>
            `;
            addedItemsList.appendChild(div);
        });

        // Add event listeners for delete buttons
        document.querySelectorAll('.btn-del').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.index);
                items.splice(idx, 1);
                window.currentItems = items;
                markDirty();
                renderAddedList();
                generateBill();
            });
        });

        printBtn.disabled = items.length === 0;
    }

    // --- GENERATE / UPDATE PREVIEW ---
    invoiceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        generateBill();
    });

    // --- CORE GENERATION LOGIC ---
    function generateBill() {
        const bodyContainer = document.getElementById('pItemsBody');
        if (!bodyContainer) return;
        bodyContainer.innerHTML = '';

        let totalTaxable = 0;
        let totalCGST = 0;  // also used as totalIGST in IGST mode
        let totalSGST = 0;  // 0 in IGST mode

        // Tax Summary Map - Group by HSN
        const taxSummary = {};

        // 1. Render Main Items
        items.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `
                <div class="val-c">${index + 1}</div>
                <div class="desc">${item.desc}</div>
                <div class="val-c">${item.hsn}</div>
                <div class="val-c">${item.qty} ${item.unit || 'nos.'}</div>
                <div class="val-r">${item.rate.toFixed(2)}</div>
                <div class="val-r">${item.amount.toFixed(2)}</div>
            `;
            bodyContainer.appendChild(row);

            // Accumulate
            totalTaxable += item.amount;

            // Tax Calculation
            const taxAmt = item.amount * (item.gst / 100);
            if (igstMode) {
                totalCGST += taxAmt; // store full IGST in CGST slot
            } else {
                totalCGST += taxAmt / 2;
                totalSGST += taxAmt / 2;
            }

            // Group by GST rate for Tax Analysis table (multiple HSNs with same rate → 1 row)
            const gstKey = String(item.gst);
            if (!taxSummary[gstKey]) {
                taxSummary[gstKey] = {
                    gst: item.gst,
                    taxable: 0,
                    cgst: 0,
                    sgst: 0
                };
            }
            taxSummary[gstKey].taxable += item.amount;
            if (igstMode) {
                taxSummary[gstKey].cgst += taxAmt; // full IGST
            } else {
                taxSummary[gstKey].cgst += taxAmt / 2;
                taxSummary[gstKey].sgst += taxAmt / 2;
            }
        });

        // Courier charge
        const courierAmt = parseFloat(courierChargeInput ? courierChargeInput.value : 0) || 0;

        // 2. Update Footer Totals in Main Table
        const pTotalAmount  = document.getElementById('pTotalAmount');
        const pTotalCGST    = document.getElementById('pTotalCGST');
        const pTotalSGST    = document.getElementById('pTotalSGST');
        const pCgstLabel    = document.getElementById('pCgstLabel');
        const pSgstLabel    = document.getElementById('pSgstLabel');
        const sgstRow       = document.getElementById('sgstRow');
        const courierRow    = document.getElementById('courierRow');
        const pCourierCharge = document.getElementById('pCourierCharge');
        const pGrandTotal   = document.getElementById('pGrandTotal');
        const pAmountWords  = document.getElementById('pAmountWords');

        if (pTotalAmount) pTotalAmount.textContent = totalTaxable.toFixed(2);

        if (igstMode) {
            if (pCgstLabel) pCgstLabel.textContent = 'IGST';
            if (pTotalCGST) pTotalCGST.textContent = totalCGST.toFixed(2);
            if (sgstRow) sgstRow.style.display = 'none'; // hide SGST row
        } else {
            if (pCgstLabel) pCgstLabel.textContent = 'CGST';
            if (pSgstLabel) pSgstLabel.textContent = 'SGST';
            if (pTotalCGST) pTotalCGST.textContent = totalCGST.toFixed(2);
            if (pTotalSGST) pTotalSGST.textContent = totalSGST.toFixed(2);
            if (sgstRow) sgstRow.style.display = ''; // show SGST row
        }

        // Courier row
        if (courierRow) courierRow.style.display = courierAmt > 0 ? '' : 'none';
        if (pCourierCharge) pCourierCharge.textContent = courierAmt.toFixed(2);

        const grandTotal = totalTaxable + totalCGST + totalSGST + courierAmt;
        const roundedGrandTotal = Math.round(grandTotal);
        if (pGrandTotal) pGrandTotal.textContent = roundedGrandTotal.toFixed(2);
        if (pAmountWords) pAmountWords.textContent = numberToWords(roundedGrandTotal) + ' Only';

        // Enable Save Button
        const saveBillBtn = document.getElementById('saveBillBtn');
        if (saveBillBtn) {
            saveBillBtn.disabled = items.length === 0;
            if (!saveBillBtn.disabled && (saveBillBtn.textContent === '✅ Saved!' || saveBillBtn.textContent.includes('Error'))) {
                saveBillBtn.textContent = '💾 Save to DB';
            }
        }

        // 3. Render Tax Analysis Table (dynamic head/foot based on mode)
        const taxTableHead = document.getElementById('taxTableHead');
        const taxTableFoot = document.getElementById('taxTableFoot');
        const taxBody = document.getElementById('pTaxBody');
        if (!taxBody) return;
        taxBody.innerHTML = '';

        // Render table header
        if (taxTableHead) {
            if (igstMode) {
                taxTableHead.innerHTML = `
                    <tr>
                        <th rowspan="2">Tax %</th>
                        <th rowspan="2">Taxable Value</th>
                        <th colspan="2">Integrated Tax (IGST)</th>
                        <th rowspan="2">Total Tax Amount</th>
                    </tr>
                    <tr>
                        <th>%</th>
                        <th>Amount</th>
                    </tr>
                `;
            } else {
                taxTableHead.innerHTML = `
                    <tr>
                        <th rowspan="2">Tax %</th>
                        <th rowspan="2">Taxable Value</th>
                        <th colspan="2">Central Tax</th>
                        <th colspan="2">State Tax</th>
                        <th rowspan="2">Total Tax Amount</th>
                    </tr>
                    <tr>
                        <th>%</th>
                        <th>Amount</th>
                        <th>%</th>
                        <th>Amount</th>
                    </tr>
                `;
            }
        }

        let totalTaxVal = 0;
        let totalTaxableSummary = 0;
        let totalCgstSummary = 0;
        let totalSgstSummary = 0;

        const summaryEntries = Object.values(taxSummary);
        summaryEntries.forEach(sum => {
            const totalRowTax = sum.cgst + sum.sgst;
            totalTaxVal += totalRowTax;
            totalTaxableSummary += sum.taxable;
            totalCgstSummary += sum.cgst;
            totalSgstSummary += sum.sgst;

            const row = document.createElement('tr');
            if (igstMode) {
                row.innerHTML = `
                    <td>${sum.gst.toFixed(1)}%</td>
                    <td class="text-right">${sum.taxable.toFixed(2)}</td>
                    <td>${sum.gst.toFixed(1)}%</td>
                    <td class="text-right">${sum.cgst.toFixed(2)}</td>
                    <td class="text-right">${totalRowTax.toFixed(2)}</td>
                `;
            } else {
                const halfRate = sum.gst / 2;
                row.innerHTML = `
                    <td>${sum.gst.toFixed(1)}%</td>
                    <td class="text-right">${sum.taxable.toFixed(2)}</td>
                    <td>${halfRate.toFixed(1)}%</td>
                    <td class="text-right">${sum.cgst.toFixed(2)}</td>
                    <td>${halfRate.toFixed(1)}%</td>
                    <td class="text-right">${sum.sgst.toFixed(2)}</td>
                    <td class="text-right">${totalRowTax.toFixed(2)}</td>
                `;
            }
            taxBody.appendChild(row);
        });

        // Render table footer
        if (taxTableFoot) {
            if (igstMode) {
                taxTableFoot.innerHTML = `
                    <tr class="total-tax-row">
                        <td class="text-right">Total:</td>
                        <td class="text-right" id="pTaxableTotal">${totalTaxableSummary.toFixed(2)}</td>
                        <td></td>
                        <td class="text-right" id="pCgstTotal">${totalCgstSummary.toFixed(2)}</td>
                        <td class="text-right" id="pTaxAmountTotal">${totalTaxVal.toFixed(2)}</td>
                    </tr>
                `;
            } else {
                taxTableFoot.innerHTML = `
                    <tr class="total-tax-row">
                        <td class="text-right">Total:</td>
                        <td class="text-right" id="pTaxableTotal">${totalTaxableSummary.toFixed(2)}</td>
                        <td></td>
                        <td class="text-right" id="pCgstTotal">${totalCgstSummary.toFixed(2)}</td>
                        <td></td>
                        <td class="text-right" id="pSgstTotal">${totalSgstSummary.toFixed(2)}</td>
                        <td class="text-right" id="pTaxAmountTotal">${totalTaxVal.toFixed(2)}</td>
                    </tr>
                `;
            }
        }

        // Tax words
        const pTaxWords = document.getElementById('pTaxWords');
        if (pTaxWords) pTaxWords.textContent = numberToWords(totalTaxVal) + ' Only';
    }

    // --- PRINT (Phase 3: save-before-print gate) ---
    printBtn.addEventListener('click', () => {
        if (window.billIsDirty) {
            const proceed = confirm(
                '⚠️  Unsaved Changes Detected\n\n' +
                'The bill has been modified since the last save.\n' +
                'If you print now, the invoice number on paper may NOT match the database record — ' +
                'this can cause issues during GST filing.\n\n' +
                'Click  OK  to print anyway (not recommended).\n' +
                'Click  Cancel  to go back and hit "Save to DB" first.'
            );
            if (!proceed) return;
        }
        window.print();
    });

    // --- UTILS ---
    function formatDate(dateStr) {
        if (!dateStr) return '';
        const [y, m, d] = dateStr.split('-');
        return `${d}/${m}/${y}`;
    }

    function numberToWords(n) {
        if (n < 0) return "Negative";
        if (n === 0) return "Zero Rupees";

        const single = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
        const double = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
        const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

        function convertThreeDigits(num) {
            let str = "";
            if (num >= 100) {
                str += single[Math.floor(num / 100)] + " Hundred";
                num %= 100;
                if (num > 0) str += " and ";
            }
            if (num > 0) {
                if (num < 10) str += single[num];
                else if (num < 20) str += double[num - 10];
                else {
                    str += tens[Math.floor(num / 10)];
                    if (num % 10) str += " " + single[num % 10];
                }
            }
            return str;
        }

        function convert(num) {
            if (num === 0) return "";

            let str = "";

            // Crore
            if (num >= 10000000) {
                str += convert(Math.floor(num / 10000000)) + " Crore ";
                num %= 10000000;
            }

            // Lakh
            if (num >= 100000) {
                str += convertThreeDigits(Math.floor(num / 100000)) + " Lakh ";
                num %= 100000;
            }

            // Thousand
            if (num >= 1000) {
                str += convertThreeDigits(Math.floor(num / 1000)) + " Thousand ";
                num %= 1000;
            }

            // Hundreds/Tens/Units
            if (num > 0) {
                str += convertThreeDigits(num);
            }

            return str.trim();
        }

        const parts = n.toFixed(2).split('.');
        let integerPart = parseInt(parts[0]);
        let startPart = parseInt(parts[1]); // fractional part

        let result = "Rupees " + (integerPart === 0 ? "Zero" : convert(integerPart));

        if (startPart > 0) {
            result += " and " + convert(startPart) + " Paisa";
        }

        return result;
    }
});
