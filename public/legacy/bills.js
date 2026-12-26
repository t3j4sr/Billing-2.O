/* Bills screen. Loading, "mark as paid" and "merge" still run through the functions in load-bills.html. */
(() => {
    const { root, wide, esc, num, rs, whole, date, day, month, iso, name, plural, icon } = UI, $ = s => root.querySelector(s);
    let bills = [], left = new Map(), view = 'all', chosen = null, ready = false;
    const when = b => b.invoice_date || b.created_at || '';
    const things = b => (Array.isArray(b.items) ? b.items : []).map(i => i.desc || i.description || i.name || i.item_name || '').filter(Boolean);

    root.innerHTML = `<header class="hd"><a class="bk" href="/" aria-label="Home">${icon('back')}<span>Home</span></a><div class="hd-t"><h1>Bills</h1><p id="bSub">&nbsp;</p></div><a class="b1 only-l" href="/legacy/index.html">${icon('plus')}New bill</a><img src="/art/bills.webp" alt=""></header>
        <div class="cols"><main class="bd"><label class="find">${icon('find')}<input type="search" id="bFind" placeholder="Customer or bill number" aria-label="Customer or bill number" autocomplete="off" enterkeyhint="search"></label>
        <div class="seg" id="bSeg"><button type="button" data-v="all" aria-pressed="true">All bills</button><button type="button" data-v="who" aria-pressed="false">By customer</button></div><div id="bList"><p class="msg">Loading bills</p></div></main>
        <aside class="view" id="bView" aria-label="Chosen bill"></aside></div>`;

    const billRow = (b, plain) => {
        const due = left.get(b.id) || 0, total = num(b.total);
        const tag = due <= .01 ? '<span class="tag">Paid</span>' : `<button type="button" class="tag" data-pay="${esc(b.id)}" aria-label="Mark bill ${b.bill_number} as paid">${due < total - .01 ? rs(due) + ' due' : 'Unpaid'}</button>`;
        return `<li data-n="${b.bill_number}"${chosen === b.bill_number && wide.matches ? ' class="sel"' : ''}><div><a class="go" href="${UI.bill(b.bill_number)}">${plain ? 'Bill ' + b.bill_number : esc(name(b.buyer_name))}</a><small>${plain ? day(when(b)) + (things(b).length ? ', ' + esc(things(b).slice(0, 3).join(', ')) + (things(b).length > 3 ? ` and ${things(b).length - 3} more` : '') : '') : `No. ${b.bill_number}, ${day(when(b))}`}</small></div><div class="am">${rs(total)}<br>${tag}</div></li>`;
    };
    function draw() {
        if (!ready) return;
        const q = $('#bFind').value.trim().toLowerCase(), now = iso().slice(0, 7), list = $('#bList');
        $('#bSub').textContent = `${bills.filter(b => when(b).startsWith(now)).length} this month`;
        const hits = bills.filter(b => !q || name(b.buyer_name).toLowerCase().includes(q) || String(b.bill_number).includes(q));
        if (!hits.length) { list.innerHTML = `<p class="msg">${q ? 'No bill matches that.' : 'No bills yet.'}</p>`; return; }
        if (view === 'who') {
            const by = new Map(); hits.forEach(b => { const k = name(b.buyer_name); by.set(k, [...(by.get(k) || []), b]); });
            list.innerHTML = '<ul class="ls">' + [...by].sort((a, b) => a[0].localeCompare(b[0])).map(([k, l]) => `<li><div><button type="button" class="go" data-who="${esc(k)}">${esc(k)}</button><small>${plural(l.length, 'bill')}, latest ${day(l.map(when).sort().pop())}</small></div><div class="am arw">${whole(l.reduce((s, b) => s + num(b.total), 0))}${icon('next')}</div></li>`).join('') + '</ul>';
            return;
        }
        const months = new Map(); hits.forEach(b => { const k = date(when(b)) ? when(b).slice(0, 7) : ''; months.set(k, [...(months.get(k) || []), b]); });
        list.innerHTML = [...months].sort((a, b) => b[0].localeCompare(a[0])).map(([k, l]) => `<h2 class="mon">${k ? month(k) : 'No date'}<span>${whole(l.reduce((s, b) => s + num(b.total), 0))}</span></h2><ul class="ls">${l.map(b => billRow(b)).join('')}</ul>`).join('');
    }

    /* The chosen bill beside the list, on a laptop */
    function show(n) {
        chosen = n; const v = $('#bView');
        if (!wide.matches) return;
        v.innerHTML = n == null ? '' : `<div><button type="button" class="b1" id="bPrint">${icon('print')}Print</button><a class="b2" href="${UI.bill(n)}">${icon('edit')}Open</a></div><iframe title="Bill ${n}" src="${UI.bill(n)}&view=1"></iframe>`;
        if (n != null) $('#bPrint').onclick = () => { const d = $('#bView iframe').contentDocument, b = d && d.getElementById('nbPrint'); if (b) b.click(); };
        root.querySelectorAll('#bList li[data-n]').forEach(li => li.classList.toggle('sel', +li.dataset.n === n));
    }

    function paySheet(b) {
        const due = left.get(b.id);
        const s = UI.sheet(`Bill ${b.bill_number} paid?`, `<form class="fm"><p>${esc(name(b.buyer_name))}<br>This records ${rs(due)} as received.</p><label><span>Date received</span><input type="date" value="${iso()}" required></label><button class="b1">Mark as paid</button></form>`);
        s.body.querySelector('form').onsubmit = async e => {
            e.preventDefault(); const go = e.target.querySelector('.b1'); go.disabled = true; go.textContent = 'Saving';
            openQPModal({ stopPropagation() { } }, b.bill_number, name(b.buyer_name), due);
            document.getElementById('qpDate').value = e.target.querySelector('input').value;
            await confirmMarkPaid();
            if (/Saved/.test(document.getElementById('qpConfirmBtn').textContent)) { UI.back(); UI.toast(`Bill ${b.bill_number} marked as paid`); } else { go.disabled = false; go.textContent = 'Mark as paid'; }
        };
    }
    function whoSheet(who) {
        const l = bills.filter(b => name(b.buyer_name) === who), due = l.reduce((t, b) => t + left.get(b.id), 0);
        const s = UI.sheet(who, `<dl class="nums"><div><dt>${plural(l.length, 'bill')}</dt><dd>${whole(l.reduce((t, b) => t + num(b.total), 0))}</dd></div><div><dt>Not paid yet</dt><dd>${whole(due)}</dd></div></dl><ul class="ls">${l.map(b => billRow(b, true)).join('')}</ul><button type="button" class="lnk">Same customer under another name?</button>`, true);
        s.body.onclick = e => {
            const p = e.target.closest('[data-pay]'); if (p) { const b = bills.find(x => String(x.id) === p.dataset.pay); return UI.back(() => paySheet(b)); }
            if (e.target.closest('.lnk')) return mergeForm(s, who, l.length);
            const li = e.target.closest('li[data-n]'); if (li && wide.matches) { e.preventDefault(); const n = +li.dataset.n; UI.back(() => show(n)); }
        };
    }
    function mergeForm(s, who, count) {
        const others = Object.keys(groupedBills).filter(n => n !== who).sort((a, b) => a.localeCompare(b));
        const paid = allPayments.some(p => name(p.buyer_name).toLowerCase() === who.toLowerCase());
        s.title('Move bills to another name');
        s.body.innerHTML = `<form class="fm"><p>${count === 1 ? 'The bill' : `All ${count} bills`} of ${esc(who)} will move to the name you choose. This cannot be undone.</p>${paid ? `<p class="err">Payments already recorded for ${esc(who)} will stay under the old name.</p>` : ''}<label><span>Correct name</span><select required><option value="">Choose a customer</option>${others.map(o => `<option>${esc(o)}</option>`).join('')}</select></label><button class="b1">Move bills</button></form>`;
        s.body.querySelector('form').onsubmit = async e => {
            e.preventDefault(); const go = e.target.querySelector('.b1'), to = e.target.querySelector('select').value; go.disabled = true;
            currentOpenBuyer = who; openMergeModal(); document.getElementById('mergeTargetInput').value = to;
            await confirmMerge(); currentOpenBuyer = null;
            if (/Done/.test(document.getElementById('mergeConfirmBtn').textContent)) { UI.back(); UI.toast(`Bills moved to ${to}`); } else go.disabled = false;
        };
    }

    $('#bFind').addEventListener('input', draw);
    $('#bSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; view = b.dataset.v; $('#bSeg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
    $('#bList').onclick = e => {
        const pay = e.target.closest('[data-pay]'), who = e.target.closest('[data-who]'), li = e.target.closest('li');
        if (pay) return paySheet(bills.find(b => String(b.id) === pay.dataset.pay));
        if (who || (li && li.querySelector('[data-who]'))) return whoSheet((who || li.querySelector('[data-who]')).dataset.who);
        if (li && li.dataset.n && wide.matches && !e.ctrlKey && !e.metaKey) { e.preventDefault(); show(+li.dataset.n); }
    };
    wide.addEventListener('change', () => { draw(); if (wide.matches && bills[0]) show(chosen || bills[0].bill_number); });

    /* load-bills.html calls these by name once the bills have loaded */
    window.renderStats = () => { };
    window.showError = text => { console.error(text); $('#bList').innerHTML = UI.failed(); };
    window.renderBuyerGrid = async () => {
        bills = allBills.slice().sort((a, b) => (b.bill_number || 0) - (a.bill_number || 0));
        let every = bills;
        try { // older amounts without items also use up payments, so read those too
            const r = await window.getSupabaseClient().from('bills').select('id, bill_number, buyer_name, total, invoice_date, created_at');
            if (r.data) every = r.data;
        } catch (_) { }
        left = UI.owed(every, allPayments); ready = true; draw();
        if (wide.matches && chosen == null && bills[0]) show(bills[0].bill_number);
    };
})();
