/* Screen for making a bill. The bill itself (numbers, GST, totals, saving) is still worked out by
   script.js, supabase-integration.js and supabase-service.js. This file only shows it and presses their buttons. */
document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const phone = window.RSTPdf && RSTPdf.isPhone();
    const fire = (id, value) => { const el = $(id); if (value !== undefined) el.value = value; el.dispatchEvent(new Event('input')); };
    const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML.replace(/"/g, '&quot;'); };
    const money = n => '₹' + (+n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const num = id => parseFloat($(id).textContent) || 0;
    const items = () => window.currentItems || [];
    let busy = false, loading = false, waiting = null, lastCount = 0, undo = null, toastTimer;

    /* ---- What is on the page ---- */
    function draw() {
        const list = items(), name = $('buyerName').value.trim();
        const saved = !!window.billSavedId, clean = saved && !window.billIsDirty;
        $('nbBuyerName').textContent = name || 'No customer yet';
        $('nbBuyerSub').textContent = $('buyerAddress').value.replace(/\s*\n\s*/g, ' ').trim();
        $('nbBuyerPick').textContent = name ? 'Change' : 'Choose';
        $('nbBuyerEdit').hidden = !name;

        const n = $('billNumber').value, d = $('invoiceDate').value;
        const day = d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'no date';
        $('nbTitle').textContent = saved || loading ? `Bill ${n || ''}` : 'New bill';
        document.title = $('nbTitle').textContent;
        $('nbSub').textContent = loading ? 'Opening' : saved ? `${clean ? 'Saved' : 'Changes not saved'}, ${day}` : n ? `Number ${n}, ${day}` : 'Getting the next number';
        const igst = $('igstModeBtn').title.includes('ON'), courier = parseFloat($('courierCharge').value) || 0;
        $('igstModeBtn').setAttribute('aria-checked', igst);
        $('nbMoreSub').textContent = [igst && 'IGST', courier && `Courier ${money(courier)}`, $('dcNo').value && `DC ${$('dcNo').value}`, $('refNo').value && `Ref ${$('refNo').value}`].filter(Boolean).join(', ') || 'Date, DC, ref, IGST, courier';

        $('nbSums').innerHTML = !list.length ? '' : [['Taxable', num('pTotalAmount')], ...(igst ? [['IGST', num('pTotalCGST')]] : [['CGST', num('pTotalCGST')], ['SGST', num('pTotalSGST')]]), ...(courier ? [['Courier', courier]] : [])]
            .map(([k, v]) => `<div><dt>${k}</dt><dd>${money(v)}</dd></div>`).join('');
        $('nbTotal').textContent = '₹' + num('pGrandTotal').toLocaleString('en-IN');

        const save = $('nbSave');
        save.disabled = busy || loading || !list.length || (!phone && clean);
        save.textContent = busy ? 'Saving' : phone ? (clean ? 'Print or share' : 'Save and share') : clean ? 'Saved' : 'Save';
        $('nbPrint').hidden = phone || !list.length;
        $('nbNext').hidden = !clean || busy;
    }

    function drawItems() {
        const list = items(), MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>', PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
            BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
        $('nbItems').innerHTML = list.map((it, i) => `<li data-i="${i}" class="${i >= lastCount && !loading ? 'new' : ''}"><div><b>${esc(it.desc)}</b><small>₹${Number.isInteger(+it.rate) ? +it.rate : (+it.rate).toFixed(2)}, GST ${esc(it.gst)}%</small></div>
            <div class="nb-step"><button type="button" data-d="-1" aria-label="${it.qty <= 1 ? 'Remove' : 'One less'} ${esc(it.desc)}">${it.qty <= 1 ? BIN : MINUS}</button><input type="number" inputmode="decimal" value="${esc(it.qty)}" aria-label="Quantity of ${esc(it.desc)}, ${esc(it.unit || 'nos.')}"><button type="button" data-d="1" aria-label="One more ${esc(it.desc)}">${PLUS}</button></div>
            <div class="nb-amt">${money(it.amount)}</div></li>`).join('');
        lastCount = list.length;
        draw(); fitPrint();
    }

    // On a laptop, a bill too long for one A4 page prints slightly smaller. Bills that fit print exactly as before.
    let fitTimer, fitRun = 0, fitted = Promise.resolve();
    function fitPrint() {
        if (phone) return;
        clearTimeout(fitTimer);
        const run = ++fitRun;
        if (!items().length) { $('nbFit').textContent = ''; return; }
        fitted = new Promise(done => { fitTimer = setTimeout(async () => {
            try { const k = await RSTPdf.billScale(); if (run === fitRun) $('nbFit').textContent = k < 1 ? `@media print { .paper { zoom: ${(k - .005).toFixed(3)}; } }` : ''; } catch (e) { console.error(e); }
            done();
        }, 250); });
    }

    // script.js rebuilds its own list whenever the items change
    new MutationObserver(drawItems).observe($('addedItemsList'), { childList: true });
    new MutationObserver(draw).observe($('pGrandTotal'), { childList: true, characterData: true, subtree: true });
    new MutationObserver(draw).observe($('igstModeBtn'), { attributes: true, attributeFilter: ['title'] });
    ['input', 'change'].forEach(t => $('invoiceForm').addEventListener(t, () => setTimeout(draw)));

    function changeItems(list) { window.loadInvoiceItems(list); window.billIsDirty = true; draw(); }
    function toast(text, onUndo) {
        clearTimeout(toastTimer); undo = onUndo || null;
        const t = $('nbToast'); t.firstElementChild.textContent = text; t.lastElementChild.hidden = !onUndo; t.hidden = false;
        toastTimer = setTimeout(() => { t.hidden = true; }, 5000);
    }
    $('nbToast').lastElementChild.onclick = () => { $('nbToast').hidden = true; if (undo) undo(); };
    function setQty(i, qty) {
        const list = items().slice(), it = list[i];
        if (!it) return;
        if (!(qty > 0)) {
            list.splice(i, 1); changeItems(list);
            return toast('Item removed', () => { const l = items().slice(); l.splice(i, 0, it); changeItems(l); });
        }
        list[i] = { ...it, qty, amount: qty * it.rate };
        changeItems(list);
    }
    $('nbItems').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const i = +b.closest('li').dataset.i, step = +b.dataset.d, q = +items()[i].qty;
        setQty(i, step < 0 && q <= 1 ? 0 : Math.round((q + step) * 1000) / 1000);
        const again = $('nbItems').querySelector(`li[data-i="${i}"] button[data-d="${step}"]`); if (again) again.focus({ preventScroll: true });
    });
    $('nbItems').addEventListener('change', e => { const v = parseFloat(e.target.value), i = +e.target.closest('li').dataset.i; if (v > 0) setQty(i, v); else drawItems(); });
    $('nbItems').addEventListener('focusin', e => { if (e.target.select) e.target.select(); });

    /* ---- Sheets. The phone's back swipe closes them. ---- */
    let sheet = null, opener = null;
    function openSheet(id) {
        opener = document.activeElement; sheet = $(id); sheet.hidden = false;
        document.body.style.overflow = 'hidden'; history.pushState({ sheet: id }, '');
    }
    function hideSheet() {
        if (!sheet) return;
        sheet.hidden = true; sheet = null; document.body.style.overflow = '';
        if (document.activeElement) document.activeElement.blur();
        if (!phone && opener) opener.focus();
        draw();
    }
    function closeSheet() { if (sheet) { hideSheet(); if (history.state && history.state.sheet) history.back(); } }
    window.addEventListener('popstate', hideSheet);
    document.querySelectorAll('.nb-close').forEach(b => b.addEventListener('click', closeSheet));
    document.querySelectorAll('.nb-sheet').forEach(s => s.addEventListener('mousedown', e => { if (e.target === s) closeSheet(); }));
    document.addEventListener('keydown', e => {
        if (!sheet) return;
        if (e.key === 'Escape') closeSheet();
        if (e.key === 'Tab') {
            const f = [...sheet.querySelectorAll('button,input,select,textarea')].filter(x => x.offsetParent), first = f[0], last = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    /* ---- Customer ---- */
    const all = typeof BUYERS_DATABASE !== 'undefined' ? BUYERS_DATABASE : [];
    function drawBuyers(picking) {
        const q = picking ? $('buyerName').value.toLowerCase().trim() : '';
        const exact = all.some(b => b.name.toLowerCase() === q);
        const hits = !picking || exact ? [] : q ? [...all.filter(b => b.name.toLowerCase().startsWith(q)), ...all.filter(b => !b.name.toLowerCase().startsWith(q) && b.name.toLowerCase().includes(q))]
            : [...all].sort((a, b) => a.name.localeCompare(b.name));
        $('nbBuyerList').innerHTML = '';
        hits.forEach(b => {
            const el = document.createElement('button'); el.type = 'button';
            el.innerHTML = `<strong>${esc(b.name)}</strong><span>${esc(b.address.replace(/\s*\n\s*/g, ' ').trim())}</span>`;
            el.onclick = () => { fire('buyerName', b.name); fire('buyerAddress', b.address); fire('buyerGst', b.gst || ''); closeSheet(); };
            $('nbBuyerList').append(el);
        });
        if (picking && q && !exact) {
            const el = document.createElement('button'); el.type = 'button'; el.className = 'nb-new';
            el.textContent = `Use "${$('buyerName').value.trim()}" as a new customer`;
            el.onclick = () => { fire('buyerAddress', ''); fire('buyerGst', ''); drawBuyers(false); $('buyerAddress').focus(); };
            $('nbBuyerList').prepend(el);
        }
        $('nbBuyerFields').hidden = picking && !exact;
    }
    $('buyerName').addEventListener('input', () => { if (sheet) drawBuyers(true); });
    $('nbBuyerPick').onclick = () => {
        openSheet('nbBuyerSheet'); drawBuyers(true);
        if ($('buyerName').value) { // show everyone, but keep the current name until another is chosen
            const now = $('buyerName').value; $('buyerName').select();
            const q = $('nbBuyerList'); if (!q.children.length) { $('buyerName').value = ''; drawBuyers(true); $('buyerName').value = now; $('nbBuyerFields').hidden = true; }
        }
        $('buyerName').focus();
    };
    $('nbBuyerEdit').onclick = () => { openSheet('nbBuyerSheet'); drawBuyers(false); };
    $('invoiceForm').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (e.target.id === 'itemDesc' || e.target.id === 'buyerName') return; if (sheet && sheet.id === 'nbItemSheet') $('nbItemAdd').click(); else e.target.blur(); } });

    /* ---- Add item: script.js fills the list, prices and GST ---- */
    $('nbAdd').onclick = () => {
        openSheet('nbItemSheet'); $('nbItemErr').hidden = true;
        $('itemDesc').focus(); setTimeout(() => fire('itemDesc')); // after this tap, which would otherwise close the list
    };
    // "Search entire catalog" goes back to the short list when the box is empty, so give it a space to hold on to
    $('productAutocomplete').addEventListener('click', e => { if (e.target.closest('.show-all-btn') && !$('itemDesc').value) $('itemDesc').value = ' '; }, true);
    $('nbItemAdd').onclick = e => {
        const missing = !$('itemDesc').value.trim() ? ['Choose or type an item.', 'itemDesc'] : !(+$('itemQty').value > 0) ? ['Enter a quantity above 0.', 'itemQty'] : !(+$('itemRate').value > 0) ? ['Enter a rate above 0.', 'itemRate'] : null;
        $('nbItemErr').hidden = !missing;
        if (missing) { $('nbItemErr').textContent = missing[0]; $(missing[1]).focus(); return; }
        e.stopPropagation(); $('productAutocomplete').style.display = 'none';
        $('addItemBtn').click(); $('productAutocomplete').style.display = 'none';
        closeSheet();
    };

    /* ---- Save, print, share ---- */
    const fileName = () => `RST-${$('billNumber').value}${$('buyerName').value.trim() ? '-' + RSTPdf.cleanName($('buyerName').value) : ''}.pdf`;
    function share(title) {
        RSTPdf.open({ name: fileName(), title, onePage: true, next: window.billSavedId && !window.billIsDirty ? { label: 'Next bill', run: nextBill } : null });
    }
    // supabase-integration.js calls markBillClean(id) after a save that worked
    const clean = window.markBillClean;
    window.markBillClean = id => { clean(id); if (waiting && id) { const done = waiting; waiting = null; done(true); } setTimeout(draw); };
    new MutationObserver(() => { if (waiting && /error|save to db/i.test($('saveBillBtn').textContent)) { const done = waiting; waiting = null; done(false); } }).observe($('saveBillBtn'), { childList: true, characterData: true, subtree: true });

    async function save() {
        if (!$('buyerName').value.trim()) { $('nbBuyerPick').click(); return false; }
        busy = true; draw();
        const ok = await new Promise(done => { waiting = done; $('saveBillBtn').disabled = false; $('saveBillBtn').click(); });
        busy = false; draw();
        return ok;
    }
    $('nbSave').onclick = async () => {
        if (phone && window.billSavedId && !window.billIsDirty) return share(`Bill ${$('billNumber').value}`);
        if (await save()) { if (phone) share(`Bill ${$('billNumber').value} saved`); else toast('Bill saved'); }
    };
    $('nbPrint').onclick = async () => { await Promise.race([fitted, new Promise(r => setTimeout(r, 3000))]); $('printBtn').click(); };

    async function nextBill() {
        lastCount = 0; $('nbNote').hidden = true;
        await window.startNewBill();
        if (window.billIsDirty) return;
        ['buyerName', 'buyerAddress', 'buyerGst', 'dcNo', 'refNo', 'refDate', 'courierCharge'].forEach(id => fire(id)); // clears the old bill off the paper too
        window.billIsDirty = false; checkNumber(); draw(); scrollTo(0, 0);
    }
    $('nbNext').onclick = nextBill;

    function note(text) { $('nbNote').textContent = text; $('nbNote').hidden = !text; }
    function checkNumber() { // the number loader gives 1 when it cannot reach the database
        if ($('billNumber').value === '1') note('The next bill number could not load. Check your internet and open this page again before saving.');
    }

    /* ---- Opening a saved bill ---- */
    const fill = window.populateBillForm;
    window.populateBillForm = bill => {
        const say = window.alert; window.alert = () => { };
        try { fill(bill); } finally { window.alert = say; }
        loading = false; window.billIsDirty = false; // nothing has been changed yet
        const shown = num('pGrandTotal'), was = parseFloat(bill.total) || 0;
        if (Math.abs(shown - was) > 1) note(`This bill was saved with a total of ${money(was)}, but now adds up to ${money(shown)}. Courier and IGST are not stored with a bill, so set them again in Bill details before you send it.`);
        lastCount = items().length; drawItems();
    };

    const wanted = new URLSearchParams(location.search).get('loadBill');
    if (new URLSearchParams(location.search).has('view')) { // only the paper, shown beside the list on the Bills page
        document.body.classList.add('nb-view');
        const size = () => document.documentElement.style.setProperty('--fit', Math.min(1, (innerWidth - 16) / 794)); size(); addEventListener('resize', size);
    }
    loading = !!wanted;
    if (wanted && /load-bills|payments|gst-filings|analytics/.test(document.referrer)) {
        $('nbBack').lastElementChild.textContent = 'Back';
        $('nbBack').onclick = e => { e.preventDefault(); history.back(); };
    }
    $('nbBack').addEventListener('click', e => { if (window.billIsDirty && items().length && !confirm('This bill is not saved. Leave it?')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    let tries = 0;
    const settle = setInterval(() => {
        if (window.supabaseIntegrationInitialized && !loading) { clearInterval(settle); if (!wanted) checkNumber(); draw(); }
        else if (++tries > 60) { clearInterval(settle); if (loading) { loading = false; note('This bill could not be opened. Go back and try again.'); } draw(); }
    }, 200);
    if (phone) setTimeout(() => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = 'vendor/jspdf.umd.min.js'; document.head.append(l); }, 1500);
    drawItems();
});
