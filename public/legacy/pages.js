/* Shared pieces for Bills, Payments, GST filing and Sales: money and date text, sheets, back swipe.
   Nothing in this file reads or writes the database. */
window.UI = (() => {
    const root = document.getElementById('rst'), layers = [];
    const wide = matchMedia('(min-width: 900px)');
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const num = v => parseFloat(v) || 0;
    const rs = n => { n = Math.round(num(n) * 100) / 100; return (n < 0 ? '−' : '') + '₹' + Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
    const whole = n => '₹' + Math.round(num(n)).toLocaleString('en-IN');
    const date = d => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
    const day = d => { const x = date(d); return x ? x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(x.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }) : 'No date'; };
    const month = key => new Date(+key.slice(0, 4), key.slice(5, 7) - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    const iso = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    const name = s => (s || 'Unknown Buyer').replace(/\s+/g, ' ').trim();
    const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const ICON = {
        back: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', find: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', rupee: '<path d="M7 4h10M7 8.5h10M7 4h3a4.5 4.5 0 010 9H7l7 7"/>',
        share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>', print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M6 9l6 6 6-6"/>',
    };
    const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

    /* Anything opened on top of the page closes with the phone's back swipe */
    function push(close, url) {
        layers.push({ close, focus: document.activeElement });
        document.body.style.overflow = 'hidden';
        history.pushState({ ui: layers.length }, '', url || location.href);
    }
    function pop() {
        const l = layers.pop(); if (!l) return;
        l.close(); if (!layers.length) document.body.style.overflow = '';
        if (l.focus && l.focus.isConnected) l.focus.focus({ preventScroll: true });
    }
    let after = null;
    addEventListener('popstate', e => {
        const depth = (e.state && e.state.ui) || 0;
        while (layers.length > depth) pop();
        if (after) { const f = after; after = null; f(); }
    });
    const back = then => { if (layers.length) { after = then || null; history.back(); } else if (then) then(); };
    const reopened = close => { layers.push({ close, focus: null }); document.body.style.overflow = 'hidden'; }; // already in the phone's history

    function sheet(title, html, full) {
        const el = document.createElement('div'); el.className = 'sh' + (full ? ' full' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
        el.innerHTML = `<div class="sh-c"><div class="sh-h"><h2>${esc(title)}</h2><button type="button">Close</button></div><div class="sh-b">${html}</div></div>`;
        el.querySelector('.sh-h button').onclick = () => back();
        el.addEventListener('mousedown', e => { if (e.target === el) back(); });
        el.addEventListener('keydown', e => {
            if (e.key !== 'Tab') return;
            const f = [...el.querySelectorAll('button,input,select,a')].filter(x => x.offsetParent && !x.disabled), a = f[0], z = f[f.length - 1];
            if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
        });
        root.querySelectorAll('.toast').forEach(t => t.remove());
        push(() => el.remove()); root.append(el); el.querySelector('.sh-h button').focus({ preventScroll: true });
        return { el, body: el.querySelector('.sh-b'), title: t => { el.querySelector('h2').textContent = t; } };
    }
    addEventListener('keydown', e => { if (e.key === 'Escape' && layers.length && !document.querySelector('.rps')) back(); });

    function toast(text) {
        root.querySelectorAll('.toast').forEach(t => t.remove());
        const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text; root.append(t); setTimeout(() => t.remove(), 4000);
    }
    const failed = text => `<div class="msg">${esc(text || 'This could not load. Check your internet and try again.')}<button type="button" onclick="location.reload()">Try again</button></div>`;
    const bill = n => '/legacy/index.html?loadBill=' + n;

    /* What is still owed on each bill. A payment noted "Bill #12" goes to that bill; other payments clear the oldest bills first. */
    function owed(bills, payments) {
        const left = new Map(), parties = {};
        const key = s => name(s).toLowerCase(), when = b => b.bill_number < 0 ? '' : b.invoice_date || b.created_at || '';
        bills.forEach(b => { left.set(b.id, num(b.total)); (parties[key(b.buyer_name)] = parties[key(b.buyer_name)] || { bills: [], spare: 0 }).bills.push(b); });
        payments.forEach(p => {
            const who = parties[key(p.buyer_name)]; if (!who) return;
            const m = /Bill\s*#\s*(\d+)/i.exec(p.notes || ''), b = m && who.bills.find(x => x.bill_number === +m[1]);
            const amount = num(p.amount_received);
            if (b) { const use = Math.min(left.get(b.id), amount); left.set(b.id, left.get(b.id) - use); who.spare += amount - use; } else who.spare += amount;
        });
        Object.values(parties).forEach(w => w.bills.sort((a, b) => when(a).localeCompare(when(b)) || a.bill_number - b.bill_number).forEach(b => {
            const use = Math.min(left.get(b.id), Math.max(0, w.spare)); w.spare -= use; left.set(b.id, Math.round((left.get(b.id) - use) * 100) / 100);
        }));
        return left;
    }
    return { root, wide, esc, num, rs, whole, date, day, month, iso, name, plural, icon, push, back, reopened, sheet, toast, failed, bill, owed, depth: () => layers.length };
})();
