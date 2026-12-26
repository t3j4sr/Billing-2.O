/* Sales screen. It only reads bills. Profit uses the cost prices in catalog.js, the same way as before. */
(() => {
    const { root, esc, num, rs, whole, month, iso, name, plural, icon } = UI, $ = s => root.querySelector(s);
    const now = iso().slice(0, 7); let rows = [], key = now, span = 'month', more = false;
    root.innerHTML = `<header class="hd"><a class="bk" href="/" aria-label="Home">${icon('back')}<span>Home</span></a><div class="hd-t"><h1 id="sSum">Sales</h1><p id="sSub">&nbsp;</p></div><img src="/art/sales.webp" alt=""></header>
        <div class="cols"><main class="bd" id="sMain"><p class="msg">Loading sales</p></main><section class="bd" id="sSide"></section></div>`;

    const costs = new Map(); (typeof PRODUCTS_DATABASE !== 'undefined' ? PRODUCTS_DATABASE : []).forEach(p => { const k = p.name.trim().toLowerCase(); if (!costs.has(k)) costs.set(k, p); });
    function read(b) {
        const items = (Array.isArray(b.items) ? b.items : []).map(i => {
            const typed = (i.desc || i.description || i.name || '').trim(), known = costs.get(typed.toLowerCase()), qty = num(i.qty || i.quantity), rate = num(i.rate || i.price);
            const cost = known ? num(known.cost_price) : num(i.cost_price);
            return { name: known ? known.name : typed || 'Unknown item', qty, sales: qty * rate, profit: qty * (rate - cost), cost };
        });
        return { who: (b.buyer_name || 'Unknown Buyer').trim(), key: (b.invoice_date || b.created_at || '').slice(0, 7), total: num(b.total), items, profit: items.reduce((s, i) => s + i.profit, 0) };
    }
    const sum = (l, k) => l.reduce((s, r) => s + r[k], 0), pct = (p, t) => (t > 0 ? p / t * 100 : 0).toFixed(1) + '%';
    const group = (l, k) => { const m = new Map(); l.forEach(r => m.set(r[k], [...(m.get(r[k]) || []), r])); return m; };
    const ranks = (l, go) => { const top = Math.max(...l.map(x => x.v), 1); return `<ul class="rank">${l.map(x => `<li><div>${go ? `<button type="button" class="go" data-who="${esc(x.n)}">${esc(x.n)}</button>` : `<span>${esc(x.n)}</span>`}<b>${whole(x.v)}</b></div>${x.s ? `<small class="hint">${x.s}</small>` : ''}<i style="--w:${Math.max(2, x.v / top * 100).toFixed(1)}%"></i></li>`).join('')}</ul>`; };

    function draw(scroll) {
        const by = group(rows, 'key'), first = [...by.keys()].filter(Boolean).sort()[0] || now, keys = [];
        for (let d = new Date(+now.slice(0, 4), now.slice(5) - 1, 1); keys.length < 6 || iso(d).slice(0, 7) >= first; d.setMonth(d.getMonth() - 1)) { keys.unshift(iso(d).slice(0, 7)); if (keys.length > 60) break; }
        const mine = by.get(key) || [], short = month(key).split(' ')[0], tot = k => sum(by.get(k) || [], 'total'), top = Math.max(...keys.map(tot), 1);
        $('#sSum').textContent = whole(sum(mine, 'total')); $('#sSub').textContent = `sales in ${key.slice(0, 4) === now.slice(0, 4) ? short : month(key)}`;
        const chart = $('.chart'), at = chart ? chart.scrollLeft : 0, stats = (l, label) => `<h2 class="mon">${label}</h2><dl class="nums"><div><dt>Sales</dt><dd>${whole(sum(l, 'total'))}</dd></div><div><dt>Profit</dt><dd>${whole(sum(l, 'profit'))}</dd></div><div><dt>Margin</dt><dd>${pct(sum(l, 'profit'), sum(l, 'total'))}</dd></div><div><dt>Bills</dt><dd>${l.length}</dd></div></dl>`;
        $('#sMain').innerHTML = `<div class="chart" role="group" aria-label="Sales by month">${keys.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === key}" aria-label="${month(k)}, ${whole(tot(k))}"><i style="height:${(tot(k) / top * 82).toFixed(1)}%${scroll ? '' : ';animation:none'}"></i>${month(k).slice(0, 3)}${k.endsWith('-01') ? " '" + k.slice(2, 4) : ''}</button>`).join('')}</div>${stats(mine, month(key))}${stats(rows, 'All time')}${rows.some(r => r.items.some(i => !i.cost && i.sales)) ? '<p class="hint">Items with no cost price count as full profit.</p>' : ''}`;
        $('.chart').scrollLeft = scroll ? 1e6 : at;
        const l = span === 'month' ? mine : rows, buyers = [...group(l, 'who')].map(([n, r]) => ({ n, v: sum(r, 'total') })).sort((a, b) => b.v - a.v);
        const items = [...group(l.flatMap(r => r.items), 'name')].map(([n, r]) => ({ n, v: sum(r, 'sales'), s: `${+sum(r, 'qty').toFixed(2)} sold` })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
        $('#sSide').innerHTML = `<div class="seg" style="margin-top:0"><button type="button" data-s="month" aria-pressed="${span === 'month'}">${short}</button><button type="button" data-s="all" aria-pressed="${span === 'all'}">All time</button></div>` + (l.length ? `<h2 class="mon">Top customers</h2>${ranks(more ? buyers : buyers.slice(0, 5), true)}${buyers.length > 5 ? `<button type="button" class="lnk" data-more>${more ? 'Show fewer' : `Show all ${buyers.length}`}</button>` : ''}<h2 class="mon">Best sellers</h2>${ranks(items.slice(0, 10))}` : `<p class="msg">No sales in ${month(key)}.</p>`);
    }
    function buyer(who) {
        const l = rows.filter(r => r.who === who), items = [...group(l.flatMap(r => r.items), 'name')].map(([n, r]) => ({ n, q: sum(r, 'qty'), v: sum(r, 'sales'), p: sum(r, 'profit') })).sort((a, b) => b.v - a.v);
        UI.sheet(who, `<dl class="nums"><div><dt>Sales</dt><dd>${whole(sum(l, 'total'))}</dd></div><div><dt>Profit</dt><dd>${whole(sum(l, 'profit'))}</dd></div><div><dt>Margin</dt><dd>${pct(sum(l, 'profit'), sum(l, 'total'))}</dd></div></dl><p class="hint">All time, ${plural(l.length, 'bill')}</p><ul class="ls">${items.map(i => `<li><div><b class="go">${esc(i.n)}</b><small>${+i.q.toFixed(2)} sold</small></div><div class="am">${rs(i.v)}<small>Profit ${rs(i.p)}, ${pct(i.p, i.v)}</small></div></li>`).join('')}</ul>`, true);
    }
    root.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.k) { key = d.k; span = 'month'; draw(); root.querySelector(`[data-k="${key}"]`).focus({ preventScroll: true }); } else if (d.s) { span = d.s; draw(); } else if ('more' in d) { more = !more; draw(); } else if (d.who) buyer(d.who);
    });
    /* analytics.html calls this by name once the bills have loaded */
    window.renderAnalytics = bills => { rows = bills.map(read); if (rows.length) draw(true); else $('#sMain').innerHTML = '<p class="msg">No sales yet.</p>'; };
    const loading = document.getElementById('loadingMsg'); new MutationObserver(() => { if (loading.querySelector('.error')) $('#sMain').innerHTML = UI.failed(); }).observe(loading, { childList: true, subtree: true });
})();
