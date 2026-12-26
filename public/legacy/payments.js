/* Payments screen. Loading, totals, saving, deleting and the statement still run through the functions in payments.html. */
(() => {
    const { root, wide, esc, num, rs, whole, date, day, iso, name, plural, icon } = UI, $ = s => root.querySelector(s), old = id => document.getElementById(id);
    let parties = [], left = new Map(), filter = 'due', sort = 'most', open = null, onTop = false, ready = false;
    const when = b => b.invoice_date || b.created_at || '', DAY = 864e5;
    const wanted = new URLSearchParams(location.search).get('party');

    root.innerHTML = `<header class="hd"><a class="bk" href="/" aria-label="Home">${icon('back')}<span>Home</span></a><div class="hd-t"><h1 id="pSum">Payments</h1><p id="pSub">&nbsp;</p></div><button type="button" class="b1 only-l" data-got>${icon('rupee')}Got payment</button><img src="/art/pay.webp" alt=""></header>
        <div class="cols"><main class="bd bar"><label class="find">${icon('find')}<input type="search" id="pFind" placeholder="Customer name" aria-label="Customer name" autocomplete="off" enterkeyhint="search"></label>
        <div class="seg" id="pSeg"><button type="button" data-v="due" aria-pressed="true">To collect</button><button type="button" data-v="clear" aria-pressed="false">Cleared</button><button type="button" data-v="all" aria-pressed="false">All</button></div>
        <div class="sort"><span id="pCount" aria-live="polite"></span><label>Sort<select id="pSort"><option value="most">Highest first</option><option value="old">Oldest unpaid</option><option value="new">Newest bill</option><option value="az">Name, A to Z</option></select></label></div><div id="pList"><p class="msg">Loading payments</p></div></main>
        <section class="pane" id="pPane" aria-label="Customer account"></section></div><div class="foot only-s"><button type="button" class="b1" data-got>${icon('rupee')}Got payment</button></div>`;
    const pane = $('#pPane');

    function work() {
        const seen = new Set(); allBills = allBills.filter(b => !seen.has(b.id) && seen.add(b.id)); // a live update can repeat a bill
        left = UI.owed(allBills, allPayments);
        parties = Object.values(buildBuyerData()).map(p => {
            const due = p.bills.filter(b => left.get(b.id) > .01 && b.bill_number > 0 && date(when(b))).map(when).sort()[0];
            return { ...p, age: due ? Math.max(0, Math.round((date(iso()) - date(due)) / DAY)) : null };
        });
    }
    const owes = p => p.totalPending > .01;
    const age = p => p.age == null ? '' : p.age === 0 ? 'oldest unpaid bill is from today' : `oldest unpaid bill ${plural(p.age, 'day')}`;
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const ORDER = { most: (a, b) => b.totalPending - a.totalPending || a.name.localeCompare(b.name), old: (a, b) => (b.age ?? -1) - (a.age ?? -1), new: (a, b) => (b.latestBillDate || '').localeCompare(a.latestBillDate || ''), az: (a, b) => a.name.localeCompare(b.name) };

    function draw() {
        work(); ready = true;
        const due = parties.filter(owes), q = $('#pFind').value.trim().toLowerCase();
        $('#pSum').textContent = whole(due.reduce((s, p) => s + p.totalPending, 0));
        $('#pSub').textContent = due.length ? `to collect from ${plural(due.length, 'customer')}` : 'Nothing to collect';
        const list = parties.filter(p => (filter === 'all' || owes(p) === (filter === 'due')) && p.name.toLowerCase().includes(q)).sort(ORDER[sort]);
        $('#pCount').textContent = plural(list.length, 'customer');
        const total = k => whole(parties.reduce((s, p) => s + p[k], 0));
        $('#pList').innerHTML = (filter === 'all' && !q ? `<dl class="nums"><div><dt>Billed</dt><dd>${total('totalBilled')}</dd></div><div><dt>Received</dt><dd>${total('totalReceived')}</dd></div></dl>` : '') +
            (list.length ? `<ul class="ls">${list.map(p => `<li${p.name === open && wide.matches ? ' class="sel"' : ''}><div><button type="button" class="go" data-p="${esc(p.name)}">${esc(p.name)}</button><small>${owes(p) ? cap(age(p)) || plural(p.bills.length, 'bill') : `${plural(p.bills.length, 'bill')}, all paid`}</small></div><div class="am arw">${owes(p) ? rs(p.totalPending) : '<span class="tag">Cleared</span>'}${icon('next')}</div></li>`).join('')}</ul>`
                : `<p class="msg">${q ? 'No customer matches that.' : filter === 'due' ? 'Everyone has paid.' : 'Nothing here yet.'}</p>`);
        if (open && !parties.some(p => p.name === open)) open = null;
        if (wide.matches && !open && list[0]) open = list[0].name;
        account();
    }

    /* One customer's account */
    const get = n => parties.find(p => p.name === n);
    function entries(p) { // same order and running balance as the printed statement
        const l = [...p.bills.map(b => ({ bill: b, at: when(b), n: num(b.total) })), ...p.payments.map(x => ({ pay: x, at: x.date_received || '', n: -num(x.amount_received) }))]
            .sort((a, b) => a.at === b.at ? (a.bill ? -1 : 1) : a.at.localeCompare(b.at));
        let bal = 0; l.forEach(e => { bal += e.n; e.bal = bal < .01 ? 0 : bal; });
        return l;
    }
    function account() {
        const p = open && get(open);
        root.querySelectorAll('#pList li').forEach(li => li.classList.toggle('sel', wide.matches && li.querySelector('.go').dataset.p === open));
        if (!p) { pane.innerHTML = ''; return; }
        const l = entries(p), at = pane.scrollTop;
        pane.innerHTML = `<header class="hd"><button type="button" class="bk" data-back>${icon('back')}<span>Payments</span></button><h1>${esc(p.name)}</h1><p>${owes(p) ? `Owes ${rs(p.totalPending)}${p.age == null ? '' : ', ' + age(p)}` : 'Nothing to pay'}</p></header>
            <div class="foot"><button type="button" class="b2" data-st>${icon(RSTPdf.isPhone() ? 'share' : 'print')}Statement</button><button type="button" class="b1" data-pay>${icon('rupee')}Got payment</button></div>
            <div class="bd bar"><ul class="ls">${l.map((e, i) => `<li><div><button type="button" class="go" data-e="${i}">${e.pay ? 'Payment' + (e.pay.notes ? ', ' + esc(e.pay.notes) : '') : e.bill.bill_number < 0 ? 'Earlier balance' : 'Bill ' + e.bill.bill_number}</button><small>${e.bill && e.bill.bill_number < 0 ? 'No bill number' : day(e.at)}</small></div><div class="am${e.pay ? ' in' : ''}">${rs(e.n)}<small>Balance ${rs(e.bal)}</small></div></li>`).reverse().join('')}</ul><button type="button" class="lnk" data-add>Add an old bill or balance</button></div>`;
        pane.scrollTop = at;
        pane.onclick = ev => {
            const b = ev.target.closest('button'); if (!b) return;
            if ('back' in b.dataset) UI.back(); else if ('st' in b.dataset) statement(p.name); else if ('pay' in b.dataset) payForm(p.name); else if ('add' in b.dataset) oldBill(p.name); else if (b.dataset.e) entry(p, l[+b.dataset.e]);
        };
    }
    const shut = () => { pane.classList.remove('open'); onTop = false; if (!wide.matches) open = null; };
    function openParty(n) {
        open = n; account(); pane.scrollTop = 0;
        if (wide.matches) return;
        pane.classList.add('open'); onTop = true; UI.push(shut, '?party=' + encodeURIComponent(n)); pane.querySelector('[data-back]').focus({ preventScroll: true });
    }
    function statement(n) { printStatement(n); if (RSTPdf.isPhone()) { doPrintStatement(); closeStatement(); } }

    function entry(p, e) {
        const b = e.bill, manual = b && b.bill_number < 0, title = b ? (manual ? 'Earlier balance' : `Bill ${b.bill_number}`) : `Payment of ${rs(-e.n)}`;
        const s = UI.sheet(title, `<div class="fm"><p>${esc(p.name)}${manual ? '' : '<br>' + day(e.at)}${b ? '<br>' + rs(e.n) + (left.get(b.id) > .01 ? `, ${rs(left.get(b.id))} not paid` : ', paid') : e.pay.notes ? '<br>' + esc(e.pay.notes) : ''}</p>${b && !manual ? '<button type="button" class="b1" data-open>Open bill</button>' : ''}<button type="button" class="lnk del" data-del>${b ? (manual ? 'Delete this balance' : 'Delete this bill') : 'Delete this payment'}</button></div>`);
        s.body.onclick = async ev => {
            if (ev.target.closest('[data-open]')) return UI.back(() => { location.href = UI.bill(b.bill_number); });
            const d = ev.target.closest('[data-del]'); if (!d) return;
            const count = () => allBills.length + allPayments.length, was = count(); d.disabled = true;
            if (b) await deleteBill(b.id, b.bill_number, p.name); else await deletePayment(e.pay.id, p.name); // both ask first
            d.disabled = false; if (count() < was) { UI.back(); UI.toast('Deleted'); }
        };
    }

    /* Recording money received */
    function pick() {
        const s = UI.sheet('Who paid?', `<label class="find">${icon('find')}<input type="search" placeholder="Customer name" aria-label="Customer name" autocomplete="off"></label><ul class="ls"></ul>`, true), box = s.body.querySelector('input');
        const fill = () => { s.body.querySelector('ul').innerHTML = parties.filter(p => p.name.toLowerCase().includes(box.value.trim().toLowerCase())).sort(ORDER.most).map(p => `<li><div><button type="button" class="go" data-p="${esc(p.name)}">${esc(p.name)}</button></div><div class="am">${owes(p) ? rs(p.totalPending) : ''}</div></li>`).join('') || '<li>No customer matches that.</li>'; };
        fill(); box.oninput = fill;
        s.body.onclick = e => { const b = e.target.closest('[data-p]'); if (b) payForm(b.dataset.p, s); };
    }
    function payForm(who, s) {
        const p = get(who), html = `<form class="fm" novalidate><div class="owe"><p>${esc(who)}<br>${owes(p) ? 'Owes ' + rs(p.totalPending) : 'Owes nothing now'}</p>${owes(p) ? '<button type="button" data-full>Full amount</button>' : ''}</div>
            <label><span>Amount received (₹)</span><input type="number" inputmode="decimal" step="0.01" min="0" name="amount" autocomplete="off"></label><label><span>Date received</span><input type="date" name="on" value="${iso()}"></label>
            <div class="chips">${['UPI', 'NEFT', 'Cash', 'Cheque'].map(m => `<button type="button" aria-pressed="false">${m}</button>`).join('')}</div><label><span>Note (if needed)</span><input name="note" autocomplete="off"></label><p class="err" role="alert" hidden></p><button class="b1">Save payment</button></form>`;
        if (s) { s.title('Got payment'); s.body.innerHTML = html; s.body.onclick = null; } else s = UI.sheet('Got payment', html, true);
        const f = s.body.querySelector('form'), amount = f.elements.amount, note = f.elements.note, chips = [...f.querySelectorAll('.chips button')];
        amount.focus(); f.addEventListener('input', () => { f.querySelector('.err').hidden = true; });
        const full = f.querySelector('[data-full]'); if (full) full.onclick = () => { f.querySelector('.err').hidden = true; amount.value = Math.round(p.totalPending * 100) / 100; };
        const mark = () => chips.forEach(c => c.setAttribute('aria-pressed', c.textContent === note.value));
        chips.forEach(c => { c.onclick = () => { note.value = note.value === c.textContent ? '' : c.textContent; mark(); }; }); note.oninput = mark;
        f.onsubmit = async e => {
            e.preventDefault(); const err = f.querySelector('.err'), go = f.querySelector('.b1'), bad = !(num(amount.value) > 0) ? ['Enter the amount received.', amount] : !f.elements.on.value ? ['Choose the date.', f.elements.on] : null;
            err.hidden = !bad; if (bad) { err.textContent = bad[0]; bad[1].focus(); return; }
            go.disabled = true; go.textContent = 'Saving';
            openModal({ stopPropagation() { } }, who, p.totalPending);
            old('modalAmount').value = amount.value; old('modalDate').value = f.elements.on.value; old('modalNotes').value = note.value;
            await savePayment();
            if (/Saved/.test(old('btnSavePayment').textContent)) { UI.back(); UI.toast(`${rs(amount.value)} from ${who} saved`); } else { closeModal(); go.disabled = false; go.textContent = 'Save payment'; }
        };
    }
    function oldBill(who) {
        const s = UI.sheet('Add an old bill', `<form class="fm" novalidate><p>${esc(who)}</p><label class="chk"><input type="checkbox" name="adhoc">Just a balance, no bill number</label><label data-b><span>Bill number</span><input type="number" inputmode="numeric" name="n" min="1" step="1" autocomplete="off"></label><label data-b><span>Bill date</span><input type="date" name="on" value="${iso()}"></label><label><span>Amount (₹)</span><input type="number" inputmode="decimal" name="amount" step="0.01" autocomplete="off"></label><p class="err" role="alert" hidden></p><button class="b1">Save</button></form>`, true);
        const f = s.body.querySelector('form'), el = f.elements;
        el.adhoc.onchange = () => f.querySelectorAll('[data-b]').forEach(x => { x.hidden = el.adhoc.checked; });
        f.onsubmit = async e => {
            e.preventDefault(); const err = f.querySelector('.err'), go = f.querySelector('.b1'), bad = !el.adhoc.checked && !(parseInt(el.n.value) > 0) ? ['Enter the bill number.', el.n] : !el.adhoc.checked && !el.on.value ? ['Choose the bill date.', el.on] : !(num(el.amount.value) > 0) ? ['Enter the amount.', el.amount] : null;
            err.hidden = !bad; if (bad) { err.textContent = bad[0]; bad[1].focus(); return; }
            go.disabled = true; go.textContent = 'Saving';
            const row = document.createElement('div'), btn = document.createElement('button'); row.className = 'buyer-accordion'; row.dataset.buyer = who; row.append(btn);
            openAddBillModal({ stopPropagation() { } }, btn);
            old('addBillAdhocCheckbox').checked = el.adhoc.checked; old('addBillNumber').value = el.n.value; old('addBillDate').value = el.on.value; old('addBillAmount').value = el.amount.value;
            await saveManualBill();
            if (/Saved/.test(old('btnSaveManualBill').textContent)) { UI.back(); UI.toast('Added'); } else { closeAddBillModal(); go.disabled = false; go.textContent = 'Save'; }
        };
    }

    root.addEventListener('click', e => { if (e.target.closest('[data-got]') && ready) pick(); });
    $('#pFind').addEventListener('input', () => ready && draw());
    $('#pSort').onchange = e => { sort = e.target.value; if (ready) draw(); };
    $('#pSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.v; $('#pSeg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (ready) draw(); };
    $('#pList').onclick = e => { const b = e.target.closest('[data-p]'); if (b) openParty(b.dataset.p); };
    wide.addEventListener('change', () => { if (onTop) UI.back(); if (ready) draw(); });

    /* payments.html calls renderAll() by name after every load, save and live update */
    let first = true;
    window.renderAll = () => {
        const back = first && wanted && !wide.matches; first = false;
        if (wanted && back) open = wanted;
        draw();
        if (back && open) { pane.classList.add('open'); onTop = true; UI.reopened(shut); }
    };
    const loading = old('loadingMsg'), check = () => { if (/Error/.test(loading.textContent) && !ready) $('#pList').innerHTML = UI.failed(); };
    new MutationObserver(check).observe(loading, { childList: true, subtree: true });
    if (allBills.length || loading.style.display === 'none') renderAll(); else check();
})();
