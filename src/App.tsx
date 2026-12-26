import { useEffect, useState, type ReactNode } from 'react';
import { loadHomeNumbers, type HomeNumbers } from './homeNumbers';

const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

function Logo() {
  return (
    <svg className="logo" viewBox="28 28 382 130" role="img" aria-label="RST Marketing">
      <path d="M34 43H118a29 29 0 0 1 0 59H62a19 19 0 0 0-19 19V157M104 102L140 144H252a21 21 0 0 0 0-42H190a29 29 0 0 1 0-59H325V157" fill="none" stroke="currentColor" strokeWidth="26" />
      <path d="M362 30H406L392 56H346Z" fill="#19b9e4" />
    </svg>
  );
}

function Tile({ area, href, title, art, children }: { area: string; href: string; title: string; art: string; children: ReactNode }) {
  const pops = area === 'gst';
  return (
    <a className={`tile ${area}`} href={href}>
      <h2>{title}</h2>
      {children}
      <span className="clip"><img src={`/art/${art}.webp`} alt="" /></span>
      {pops && <img className="top" src={`/art/${art}-top.webp`} alt="" />}
    </a>
  );
}

// The number keeps its space while loading, so nothing jumps.
function Amount({ value }: { value?: string }) {
  return <strong className={value ? 'num' : 'num wait'}>{value || '\u00a0'}</strong>;
}

export default function App() {
  const [data, setData] = useState<HomeNumbers | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let last = 0;
    const refresh = () => {
      if (document.visibilityState === 'hidden' || Date.now() - last < 3000) return;
      last = Date.now();
      const today = new Date();
      setNow(today);
      loadHomeNumbers(today).then(
        (d) => { setData(d); setFailed(false); },
        () => setFailed(true),
      );
    };
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const month = now.toLocaleDateString('en-IN', { month: 'long' });
  const show = !failed || data;

  return (
    <div className="home">
      <header>
        <h1><Logo /></h1>
        <time className="short">{now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</time>
        <time className="long">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</time>
      </header>
      {failed && <p className="offline" role="status">Numbers could not load. Check your internet.</p>}
      <main>
        <a className="tile bill" href="/legacy/index.html">
          <h2>New<br />bill</h2>
          <p>{data ? `Next number is ${data.next}` : '\u00a0'}</p>
          <span className="clip"><img src="/art/bill.webp" alt="" /></span>
          <img className="top" src="/art/bill-top.webp" alt="" />
          <span className="start">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Start
          </span>
        </a>
        <Tile area="pay" href="/legacy/payments.html" title="Payments" art="pay">
          {show && <><Amount value={data ? rupees(data.toCollect) : undefined} /><p>to collect</p></>}
        </Tile>
        <Tile area="bills" href="/legacy/load-bills.html" title="Bills" art="bills">
          {show && <><Amount value={data ? String(data.monthBills) : undefined} /><p>this month</p></>}
        </Tile>
        <Tile area="stock" href="/legacy/stock.html" title="Stock" art="stock"><p>Coming soon</p></Tile>
        <Tile area="sales" href="/legacy/analytics.html" title="Sales" art="sales">
          {show && <><Amount value={data ? rupees(data.monthSales) : undefined} /><p>in {month}</p></>}
        </Tile>
        <Tile area="gst" href="/legacy/gst-filings.html" title="GST filing" art="gst">
          <p>{month}{data ? `, ${data.gstBills} ${data.gstBills === 1 ? 'bill' : 'bills'}` : ''}</p>
        </Tile>
      </main>
    </div>
  );
}
