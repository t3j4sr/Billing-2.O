/* Makes a PDF from the page's own print layout and opens the phone share menu.
   Used on phones only. On a laptop, printing still goes through window.print().
   This file never reads from or writes to the database. */
(function () {
    const MM = 96 / 25.4, PT = 72 / 96;
    const HERE = (document.currentScript && document.currentScript.src) || location.href;

    const isPhone = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const cleanName = s => String(s || '').normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

    let libPromise;
    function loadLib() {
        if (window.jspdf) return Promise.resolve();
        return libPromise = libPromise || new Promise((ok, no) => {
            const s = document.createElement('script');
            s.src = new URL('vendor/jspdf.umd.min.js', HERE).href;
            s.onload = ok;
            s.onerror = () => { libPromise = null; no(new Error('The PDF maker did not load. Check your internet and try again.')); };
            document.head.append(s);
        });
    }

    /* 1. Copy the page as it is right now */
    function capture(doc, css) {
        const body = doc.body.cloneNode(true);
        body.querySelectorAll('script,iframe,noscript,.rps,[data-no-print]').forEach(n => n.remove());
        const head = [...doc.head.querySelectorAll('style:not([data-no-print]),link[rel=stylesheet]')].concat([...doc.body.querySelectorAll('style')]).map(n => n.outerHTML).join('\n');
        const attrs = el => [...el.attributes].filter(a => /^(class|lang|id)$/.test(a.name)).map(a => ` ${a.name}="${a.value}"`).join('');
        return `<!DOCTYPE html><html${attrs(doc.documentElement)}><head><meta charset="utf-8"><base href="${document.baseURI}">${head}` +
            `<style>html{-webkit-text-size-adjust:100%;text-size-adjust:100%}html,body{background:#fff!important}*{animation:none!important;transition:none!important}${css || ''}</style></head><body${attrs(doc.body)}>${body.innerHTML}</body></html>`;
    }

    /* 2. Lay it out at paper size using the page's own print rules */
    function usePrintRules(list) {
        for (const rule of list) {
            if (rule.media) {
                const m = rule.media.mediaText;
                if (/^print$/i.test(m)) rule.media.mediaText = 'all';
                else if (/^(only )?screen\b/i.test(m)) rule.media.mediaText = 'not all';
            }
            try { if (rule.cssRules) usePrintRules(rule.cssRules); } catch (_) { }
        }
    }
    async function layout(html, frame, o) {
        const m = o.margin;
        frame.style.cssText += `;width:${o.w - m * 2}mm;height:${o.h - m * 2}mm;border:0;background:#fff`;
        await new Promise(done => {
            const t = setTimeout(done, 8000);
            frame.onload = () => { clearTimeout(t); done(); };
            frame.srcdoc = html;
        });
        const d = frame.contentDocument;
        for (const s of d.styleSheets) { try { usePrintRules(s.cssRules); } catch (_) { /* fonts from another site */ } }
        void d.body.offsetHeight;
        if (d.fonts) await Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 3000))]);
        if (o.onePage) fitPage(d, frame, o);
        return d;
    }

    /* A bill must stay on one page. If it is too long, lay it out on a bigger sheet and shrink that to A4. */
    function fitPage(d, frame, o) {
        const paper = d.querySelector('.paper'), w = o.w, h = o.h;
        for (let k = 1; paper && k > .35; k -= .02) {
            o.scale = k; o.w = w / k; o.h = h / k;
            frame.style.width = o.w + 'mm'; frame.style.height = o.h + 'mm';
            if (paper.scrollHeight <= paper.clientHeight + 1) break;
        }
        return o.scale;
    }
    /* The same size, worked out ahead for laptop printing */
    async function billScale() {
        const frame = document.createElement('iframe'); frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1;
        frame.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden'; frame.className = 'rps-m';
        document.body.append(frame);
        try { const o = { ...PAPER, onePage: true }; await layout(capture(document), frame, o); return o.scale; } finally { frame.remove(); }
    }

    /* 3. Read every line, box and word off the layout */
    const CP1252 = /[\x20-\x7e\xa0-\xff\u20ac\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u017d\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u017e\u0178]/;
    const rgb = c => { // see-through colours become the shade they make on white paper
        const m = (c || '').match(/[\d.]+/g); if (!m) return null;
        const a = m.length < 4 ? 1 : +m[3];
        return a > 0 ? m.slice(0, 3).map(v => Math.round(v * a + 255 * (1 - a))) : null;
    };

    function read(d) {
        const win = d.defaultView, ops = [], blocks = [], heads = [];
        const cx = d.createElement('canvas').getContext('2d');
        const asc = {};
        const sideNames = ['Top', 'Right', 'Bottom', 'Left'];
        const visit = el => {
            const cs = win.getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') return;
            const r = el.getBoundingClientRect();
            const exact = (cs.printColorAdjust || cs.webkitPrintColorAdjust) === 'exact';
            const bg = exact && rgb(cs.backgroundColor);
            if (bg && r.width && el !== d.body) ops.push({ k: 'box', x: r.left, y: r.top, w: r.width, h: r.height, c: bg });
            const collapsed = /^table-cell$/.test(cs.display) && cs.borderCollapse === 'collapse';
            sideNames.forEach((s, i) => {
                const bw = parseFloat(cs[`border${s}Width`]), st = cs[`border${s}Style`], c = rgb(cs[`border${s}Color`]);
                if (!bw || st === 'none' || st === 'hidden' || !c || (cs.display === 'table' && cs.borderCollapse === 'collapse')) return;
                const o = collapsed ? bw / 2 : 0;
                const b = i === 0 ? [r.left - o, r.top - o, r.width + 2 * o, bw] : i === 2 ? [r.left - o, r.bottom - bw + o, r.width + 2 * o, bw]
                    : i === 1 ? [r.right - bw + o, r.top - o, bw, r.height + 2 * o] : [r.left - o, r.top - o, bw, r.height + 2 * o];
                ops.push({ k: 'box', x: b[0], y: b[1], w: b[2], h: b[3], c });
            });
            if (cs.display === 'table-row' || cs.breakInside === 'avoid' || cs.pageBreakInside === 'avoid' || el.classList.contains('item-row')) blocks.push([r.top, r.bottom]);
            if (cs.display === 'table-header-group') { const t = el.closest('table').getBoundingClientRect(); heads.push({ from: ops.length, top: r.top, h: r.height, end: t.bottom }); }
            const head = heads[heads.length - 1];
            for (const n of el.childNodes) {
                if (n.nodeType === 1) visit(n);
                else if (n.nodeType === 3 && n.data.trim()) words(n, cs, el);
            }
            if (cs.display === 'table-header-group') head.to = ops.length;
        };
        const words = (node, cs, el) => {
            const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 600, italic = cs.fontStyle === 'italic';
            const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            if (!asc[font]) { cx.font = font; const t = cx.measureText('Hg'); asc[font] = t.fontBoundingBoxAscent / (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent); }
            const serif = /times|georgia/i.test(cs.fontFamily.split(',')[0]), mono = /mono|courier|consol/i.test(cs.fontFamily.split(',')[0]);
            const color = rgb(cs.color) || [0, 0, 0];
            const rng = d.createRange();
            let under = false;
            for (let p = el; p && !under; p = p.parentElement) { under = /underline/.test(win.getComputedStyle(p).textDecorationLine); if (win.getComputedStyle(p).display !== 'inline') break; }
            const put = (a, b) => {
                rng.setStart(node, a); rng.setEnd(node, b);
                const rects = [...rng.getClientRects()].filter(q => q.width > 0);
                if (!rects.length) return;
                const spread = rects.some(q => Math.abs(q.top - rects[0].top) > 2);
                if (spread && b - a > 1) { for (let i = a; i < b; i++) put(i, i + 1); return; }
                const q = rects[0];
                let s = node.data.slice(a, b);
                if (cs.textTransform === 'uppercase') s = s.toUpperCase();
                // Safari rounds word boxes to whole pixels, so measure the word itself and centre it in its box
                const sp = parseFloat(cs.letterSpacing) || 0;
                cx.font = font; let w = cx.measureText(s).width + sp * s.length;
                if (Math.abs(w - q.width) > 2.1) w = q.width;
                ops.push({ k: 'text', s, x: q.left + (q.width - w) / 2, y: q.top + q.height * asc[font], top: q.top, w, h: q.height, size, bold, italic, serif, mono, color, font, sp, native: !CP1252.test(s[0]) });
                blocks.push([q.top, q.bottom]);
            };
            const re = /\S+/g; let m;
            while ((m = re.exec(node.data))) {
                let a = m.index; const end = a + m[0].length;
                while (a < end) {
                    const ok = CP1252.test(node.data[a]); let b = a + 1;
                    while (b < end && CP1252.test(node.data[b]) === ok) b++;
                    put(a, b); a = b;
                }
            }
            if (under) {
                rng.selectNodeContents(node);
                for (const q of rng.getClientRects()) if (q.width > 1) ops.push({ k: 'box', x: q.left, y: q.top + q.height * asc[font] + size * .1, w: q.width, h: Math.max(.7, size * .05), c: color });
            }
        };
        visit(d.body);
        return { ops, blocks, heads };
    }

    /* 4. Split into pages without cutting through a row */
    function paginate(page, H, cont) {
        const bottom = page.ops.reduce((m, o) => Math.max(m, o.k === 'text' ? o.top + o.h : o.y + o.h), 0);
        const pages = []; let y = 0;
        while (y < bottom - 1 && pages.length < 60) {
            const head = pages.length ? page.heads.find(h => h.top + h.h <= y + 1 && h.end > y + 2) : null;
            const lead = pages.length ? cont : 0;
            const room = H - lead - (head ? head.h : 0);
            let cut = bottom <= y + room + 1.5 ? bottom + 2 : y + room - cont;
            if (cut < bottom) {
                for (let again = true; again;) {
                    again = false;
                    for (const [a, b] of page.blocks) if (a < cut - .5 && b > cut + .5 && a > y + 1) { cut = a; again = true; }
                }
            }
            pages.push({ from: y, to: cut, head, lead });
            y = cut;
        }
        return pages;
    }

    /* 5. Write the PDF */
    async function toBase64(url) {
        const u = new Uint8Array(await (await fetch(url)).arrayBuffer()); let s = '';
        for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
        return btoa(s);
    }
    async function write(d, o) {
        const PT = 72 / 96 * (o.scale || 1);
        const page = read(d), m = o.margin * MM, H = (o.h - o.margin * 2) * MM;
        const pages = paginate(page, H, o.margin ? 0 : 10 * MM);
        const pdf = new window.jspdf.jsPDF({ unit: 'pt', format: [o.w * MM * PT, o.h * MM * PT], orientation: o.w > o.h ? 'landscape' : 'portrait', compress: true });
        pdf.setProperties({ title: o.name.replace(/\.pdf$/, ''), author: 'RST Marketing', creator: 'RST Marketing' });
        if (page.ops.some(t => t.k === 'text' && !t.serif && !t.mono)) {
            for (const [n, st] of [['Regular', 'normal'], ['Bold', 'bold']]) {
                pdf.addFileToVFS(`Outfit-${n}.ttf`, await toBase64(new URL(`vendor/Outfit-${n}.ttf`, HERE)));
                pdf.addFont(`Outfit-${n}.ttf`, 'Outfit', st);
            }
        }
        const picture = t => { // symbols the PDF fonts lack are drawn with the phone's own font
            const c = document.createElement('canvas'), k = 6; c.width = Math.ceil((t.w + 4) * k); c.height = Math.ceil(t.h * 1.3 * k);
            const x = c.getContext('2d'); x.scale(k, k); x.font = t.font; x.fillStyle = `rgb(${t.color})`; x.textBaseline = 'alphabetic'; x.fillText(t.s, 2, t.y - t.top + t.h * .15);
            return c.toDataURL('image/png');
        };
        const draw = (list, dy, lo, hi) => {
            for (const p of list) {
                if (p.k === 'box') {
                    const a = Math.max(p.y, lo), b = Math.min(p.y + p.h, hi);
                    if (b - a < .05) continue;
                    pdf.setFillColor(...p.c); pdf.rect((p.x + m) * PT, (a + dy) * PT, p.w * PT, (b - a) * PT, 'F');
                } else if (p.top + p.h / 2 >= lo && p.top + p.h / 2 < hi) {
                    if (p.native) { pdf.addImage(picture(p), 'PNG', (p.x - 2 + m) * PT, (p.top - p.h * .15 + dy) * PT, Math.ceil((p.w + 4) * 6) / 6 * PT, Math.ceil(p.h * 1.3 * 6) / 6 * PT); continue; }
                    pdf.setFont(p.serif ? 'times' : p.mono ? 'courier' : 'Outfit', p.serif && p.italic ? (p.bold ? 'bolditalic' : 'italic') : p.bold ? 'bold' : 'normal');
                    pdf.setFontSize(p.size * PT); pdf.setTextColor(...p.color);
                    // match the exact width on screen, so the gaps between words stay the same
                    const gap = (p.w * PT - pdf.getStringUnitWidth(p.s, { doKerning: false }) * p.size * PT) / p.s.length;
                    pdf.text(p.s, (p.x + m) * PT, (p.y + dy) * PT, { charSpace: Math.abs(gap) < p.size * .2 ? gap : p.sp * PT, baseline: 'alphabetic' });
                }
            }
        };
        pages.forEach((g, i) => {
            if (i) pdf.addPage([o.w * MM * PT, o.h * MM * PT], o.w > o.h ? 'landscape' : 'portrait');
            let top = m + g.lead;
            if (g.head) { draw(page.ops.slice(g.head.from, g.head.to), top - g.head.top, g.head.top - 2, g.head.top + g.head.h + 2); top += g.head.h; }
            draw(page.ops, top - g.from, i ? g.from : -99, g.to);
        });
        return { blob: pdf.output('blob'), pages: pages.length };
    }

    const PAPER = { w: 210, h: 297, margin: 0 };

    /* The sheet that slides up with the finished PDF */
    const CSS = `.rps{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;justify-content:flex-end;font-family:'Anek Latin',system-ui,sans-serif;color:#071f5c;-webkit-tap-highlight-color:transparent}
.rps *{box-sizing:border-box}.rps [hidden]{display:none!important}.rps-bg{position:absolute;inset:0;background:rgba(4,16,56,.6);opacity:0;transition:opacity .2s}
.rps-c{position:relative;background:#fff;border-radius:26px 26px 0 0;padding:18px 20px calc(18px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);max-height:94dvh;display:flex;flex-direction:column;gap:14px;width:100%;max-width:560px;margin:0 auto}
.rps.on .rps-bg{opacity:1}.rps.on .rps-c{transform:none}
.rps h2{margin:0!important;font:700 26px/1.1 'Anek Latin',system-ui,sans-serif!important;color:inherit!important;letter-spacing:-.01em!important}
.rps p{margin:4px 0 0;font-size:16px;line-height:1.35;color:#4a5b86;overflow-wrap:anywhere}
.rps-v{position:relative;background:#dbe5f2;border-radius:16px;overflow:hidden;flex:0 1 auto;min-height:120px}
.rps-v iframe{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;box-shadow:0 2px 10px rgba(7,31,92,.18)}
.rps button,.rps a{appearance:none;border:0;box-shadow:none!important;margin:0!important;min-height:56px;border-radius:17px;font:600 18px/1.2 'Anek Latin',system-ui,sans-serif;display:flex;align-items:center;justify-content:center;gap:9px;padding:0 16px;cursor:pointer;text-decoration:none;width:100%;touch-action:manipulation}
.rps button:active,.rps a:active{transform:scale(.98)}.rps button:focus-visible,.rps a:focus-visible{outline:3px solid #19b9e4;outline-offset:2px}
.rps button *,.rps a *{color:inherit!important}.rps-go{background:#0a2f86;color:#fff!important}.rps-go[disabled]{opacity:.55}.rps-alt{background:#e9f0fa;color:#0a2f86!important}.rps-row{display:flex;gap:10px}
.rps svg{width:22px;height:22px;flex:none}
@media (prefers-color-scheme:dark){.rps{color:#fff}.rps-c{background:#0b1f56}.rps p{color:#b9c9ee}.rps-v{background:#04143f}.rps-go{background:#2c63f0}.rps-alt{background:#1a3274;color:#fff!important}}
@media (prefers-reduced-motion:reduce){.rps-c,.rps-bg{transition:none}}`;
    const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';

    /* open({name, title, note, w, h, margin, next:{label, run}, source}) */
    function open(opts) {
        const o = Object.assign({}, PAPER, opts), html = capture(o.source || document, o.css);
        if (!document.getElementById('rps-css')) { const s = document.createElement('style'); s.id = 'rps-css'; s.dataset.noPrint = ''; s.textContent = CSS; document.head.append(s); }
        document.querySelectorAll('.rps').forEach(n => n.remove());
        const el = document.createElement('div'); el.className = 'rps'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.title || 'Your PDF');
        el.innerHTML = `<div class="rps-bg"></div><div class="rps-c"><div><h2></h2><p class="rps-n" aria-live="polite">Making the PDF</p></div><div class="rps-v"><iframe title="Preview" tabindex="-1"></iframe></div>
            <button class="rps-go" type="button" disabled>${SHARE}<span>Print, WhatsApp or save</span></button>
            <div class="rps-row"><a class="rps-alt rps-open" target="_blank" rel="noopener" hidden>Open PDF</a><button class="rps-alt rps-next" type="button" hidden></button><button class="rps-alt rps-x" type="button">Close</button></div></div>`;
        const $ = s => el.querySelector(s), frame = $('iframe'), view = $('.rps-v'), go = $('.rps-go'), note = $('.rps-n'), link = $('.rps-open');
        $('h2').textContent = o.title || 'Send or print';
        const back = document.activeElement, scroll = document.body.style.overflow;
        let url, closed = false;
        const onKey = e => { if (e.key === 'Escape') close(); };
        const close = () => { if (closed) return; closed = true; el.classList.remove('on'); document.removeEventListener('keydown', onKey); document.body.style.overflow = scroll; setTimeout(() => { el.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 60000); }, 280); if (back && back.focus) back.focus({ preventScroll: true }); };
        document.addEventListener('keydown', onKey);
        $('.rps-bg').onclick = $('.rps-x').onclick = close;
        if (o.next) { const n = $('.rps-next'); n.hidden = false; n.textContent = o.next.label; n.onclick = () => { close(); o.next.run(); }; }
        document.body.append(el); document.body.style.overflow = 'hidden';
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));

        const fit = () => {
            const wide = o.w * MM, tall = o.h * MM, k = Math.min((view.clientWidth || 350) / wide, Math.max(200, innerHeight * .5) / tall);
            view.style.height = tall * k + 'px'; frame.style.transform = `scale(${k})`;
            frame.style.left = (view.clientWidth - wide * k) / 2 + o.margin * MM * k + 'px'; frame.style.top = o.margin * MM * k + 'px';
        };
        const run = (async () => {
            const [d] = await Promise.all([(fit(), layout(html, frame, o).then(d => { fit(); return d; })), loadLib()]);
            const { blob, pages } = await write(d, o);
            const file = new File([blob], o.name, { type: 'application/pdf' });
            url = URL.createObjectURL(file);
            note.textContent = o.name + (pages > 1 ? `, ${pages} pages` : '');
            link.href = url; link.hidden = false; go.disabled = false;
            const can = !!(navigator.canShare && navigator.canShare({ files: [file] }));
            if (!can) { go.replaceWith(link); link.className = 'rps-go rps-open'; link.textContent = 'Open PDF to print or save'; }
            go.onclick = async () => {
                try { await navigator.share({ files: [file] }); }
                catch (e) { if (e.name !== 'AbortError') note.textContent = 'The share menu did not open. Tap Open PDF instead.'; }
            };
            return { file, pages, can };
        })();
        run.catch(e => { console.error(e); note.textContent = e.message || 'The PDF could not be made. Close this and try again.'; });
        return run;
    }

    window.RSTPdf = { isPhone, open, cleanName, billScale };
})();
