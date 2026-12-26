/* GST filing screen. Loading and the printed sheets still come from gst-filings.html. */
(() => {
    const { root, wide, esc, num, rs, whole, day, month, iso, plural, icon } = UI, $ = s => root.querySelector(s), old = id => document.getElementById(id);
    let key = /^\d{4}-\d\d$/.test(new URLSearchParams(location.search).get('m') || '') ? new URLSearchParams(location.search).get('m') : iso().slice(0, 7), kind = 'gst', ready = false;

    root.innerHTML = `<header class="hd"><a class="bk" href="/" aria-label="Home">${icon('back')}<span>Home</span></a><div class="hd-t"><h1>GST filing</h1><p id="gSub">&nbsp;</p></div><button type="button" class="b1 only-l" data-share></button><img src="/art/gst.webp" alt=""></header>
        <main class="bd bar" style="overflow-y:auto"><div class="gsthd"><div class="mpick"><button type="button" id="gPrev" aria-label="Earlier month">${icon('back')}</button><button type="button" id="gPick"><span></span>${icon('down')}</button><button type="button" id="gNext" aria-label="Later month">${icon('next')}</button></div>
        <dl class="nums" id="gNums"></dl><div class="seg" id="gSeg"><button type="button" data-v="gst" aria-pressed="true">GST bills</button><button type="button" data-v="nongst" aria-pressed="false">Non-GST bills</button></div></div><div id="gList"><p class="msg">Loading bills</p></div></main>
        <div class="foot only-s"><button type="button" class="b1" data-share></button></div>`;

    const inMonth = k => getBillsForMonth(+k.slice(0, 4), +k.slice(5));
    const hasGst = b => !!(b.buyer_gstin && b.buyer_gstin.trim());
    const shift = (k, d) => { const x = new Date(+k.slice(0, 4), k.slice(5) - 1 + d, 1); return iso(x).slice(0, 7); };
    const sums = b => (Array.isArray(b.items) ? b.items : []).reduce((t, i) => { const a = num(i.amount); t.taxable += a; t.tax += a * num(i.gst) / 100; return t; }, { taxable: 0, tax: 0 });

    function draw() {
        if (!ready) return;
        const all = inMonth(key), split = { gst: all.filter(hasGst), nongst: all.filter(b => !hasGst(b)) }, list = split[kind], label = month(key);
        // the sheets that get printed, filled by the page's own code
        old('filingMonthLabel').textContent = label; old('gstPrintTitle').textContent = `GST Sales Register — ${label}`; old('nongstPrintTitle').textContent = `Non-GST Sales Register — ${label}`;
        renderFilingTable(split.gst, 'gstTableBody', 'gstTableFoot'); renderFilingTable(split.nongst, 'nongstTableBody', 'nongstTableFoot');

        $('#gSub').textContent = `${plural(all.length, 'bill')}, ${whole(all.reduce((s, b) => s + num(b.total), 0))}`;
        $('#gPick span').textContent = label; $('#gNext').disabled = key >= iso().slice(0, 7) && !allBills.some(b => (b.invoice_date || '').slice(0, 7) > key);
        const t = list.reduce((a, b) => { const s = sums(b); a.x += s.taxable; a.t += s.tax; a.g += num(b.total); return a; }, { x: 0, t: 0, g: 0 });
        $('#gNums').innerHTML = [['Taxable', t.x], ['GST', t.t], ['Total', t.g]].map(([k, v]) => `<div><dt>${k}</dt><dd>${rs(v)}</dd></div>`).join('');
        $('#gSeg').querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === kind); b.textContent = `${b.dataset.v === 'gst' ? 'GST' : 'Non-GST'} bills (${split[b.dataset.v].length})`; });
        root.querySelectorAll('[data-share]').forEach(b => { b.disabled = !list.length; b.innerHTML = `${icon(RSTPdf.isPhone() ? 'share' : 'print')}${RSTPdf.isPhone() ? 'Share' : 'Print'} ${kind === 'gst' ? 'GST' : 'non-GST'} sheet`; });
        $('#gList').innerHTML = list.length ? `<ul class="ls">${list.slice().reverse().map(b => { const s = sums(b), n = esc(b.buyer_name || 'Unknown Buyer'); return `<li><div>${b.bill_number > 0 ? `<a class="go" href="${UI.bill(b.bill_number)}">${n}</a>` : `<b class="go">${n}</b>`}<small>No. ${b.bill_number}, ${day(b.invoice_date)}, taxable ${rs(s.taxable)}</small></div><div class="am">${rs(b.total)}<small>GST ${rs(s.tax)}</small></div></li>`; }).join('')}</ul>` : `<p class="msg">No ${kind === 'gst' ? 'GST' : 'non-GST'} bills in ${label}.</p>`;
    }
    function go(k) { key = k; history.replaceState(history.state, '', '?m=' + k); draw(); }

    function pick() {
        let y = +key.slice(0, 4); const s = UI.sheet('Choose a month', '');
        const fill = () => {
            s.body.innerHTML = `<div class="yr"><button type="button" data-y="-1" aria-label="Earlier year">${icon('back')}</button>${y}<button type="button" data-y="1" aria-label="Later year">${icon('next')}</button></div><div class="mgrid">${Array.from({ length: 12 }, (_, i) => { const k = `${y}-${String(i + 1).padStart(2, '0')}`, l = inMonth(k); return `<button type="button" data-k="${k}" aria-pressed="${k === key}" ${l.length ? '' : 'disabled'}>${MONTHS[i]}<small>${l.length ? plural(l.length, 'bill') : 'None'}</small></button>`; }).join('')}</div>`;
        };
        fill();
        s.body.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.y) { y += +b.dataset.y; fill(); s.body.querySelector(`[data-y="${b.dataset.y}"]`).focus(); } else UI.back(() => go(b.dataset.k)); };
    }
    $('#gPick').onclick = () => ready && pick();
    $('#gPrev').onclick = () => go(shift(key, -1)); $('#gNext').onclick = () => go(shift(key, 1));
    $('#gSeg').onclick = e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.v; draw(); } };
    root.addEventListener('click', e => { if (e.target.closest('[data-share]')) printSheet(kind); });

    /* gst-filings.html calls this by name once the bills have loaded */
    window.renderMonthGrid = () => { ready = true; draw(); };
    const loading = old('loadingMsg'); new MutationObserver(() => { if (loading.querySelector('.error')) $('#gList').innerHTML = UI.failed(); }).observe(loading, { childList: true, subtree: true });
})();
