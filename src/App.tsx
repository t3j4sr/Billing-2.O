import { FileText, FolderOpen, FileSpreadsheet, CreditCard, TrendingUp, Boxes } from 'lucide-react';

interface Module {
  id: string;
  label: string;
  desc: string;
  icon: React.ReactNode;
  href: string;
}

const modules: Module[] = [
  {
    id: 'generate-bill',
    label: 'Generate Bill',
    desc: 'Create GST invoices instantly with automatic tax computation',
    icon: <FileText size={20} strokeWidth={2} />,
    href: '/legacy/index.html',
  },
  {
    id: 'load-bills',
    label: 'Load Bills',
    desc: 'Browse, edit, and print previous customer invoices',
    icon: <FolderOpen size={20} strokeWidth={2} />,
    href: '/legacy/load-bills.html',
  },
  {
    id: 'gst-filings',
    label: 'GST Filings',
    desc: 'Monthly sales register, HSN breakdowns, and tax summaries',
    icon: <FileSpreadsheet size={20} strokeWidth={2} />,
    href: '/legacy/gst-filings.html',
  },
  {
    id: 'payments',
    label: 'Payments',
    desc: 'Track outstanding balances and record customer collections',
    icon: <CreditCard size={20} strokeWidth={2} />,
    href: '/legacy/payments.html',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    desc: 'Inspect sales trends, gross margins, and top buyers',
    icon: <TrendingUp size={20} strokeWidth={2} />,
    href: '/legacy/analytics.html',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    desc: 'Manage and sync live stock levels across all catalog items',
    icon: <Boxes size={20} strokeWidth={2} />,
    href: '/legacy/inventory.html',
  },
];

function getDate() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function App() {
  return (
    <div className="home-shell">
      {/* ── Top Nav ── */}
      <header className="top-nav">
        <div className="top-nav-brand">
          <svg className="brand-logo" viewBox="20 40 220 90" xmlns="http://www.w3.org/2000/svg" aria-label="RST Logo">
              {/* R vertical stem and top loop */}
              <path d="M 40,115 V 55 H 80 C 95,55 95,85 80,85 H 40"
                    fill="none"
                    stroke="#0033B3"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeLinejoin="round" />
              {/* R leg, S wave, and T top bar */}
              <path d="M 55,85 C 55,100 60,115 80,115 H 115 C 132,115 132,85 115,85 H 105 C 88,85 88,55 105,55 H 175"
                    fill="none"
                    stroke="#0033B3"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeLinejoin="round" />
              {/* T Vertical Stem */}
              <path d="M 175,55 V 115"
                    fill="none"
                    stroke="#0033B3"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeLinejoin="round" />
              {/* T top-right accent slash */}
              <polygon points="195,70 215,55 235,55 215,70"
                       fill="#00B5E2" />
          </svg>
          <span className="brand-name">Marketing</span>
        </div>
      </header>

      {/* ── Hero ── */}
      <main>
        <section className="hero">
          <p className="hero-date">{getDate()}</p>
          <h1 className="hero-title">What would you like to do today?</h1>
        </section>

        {/* ── Module Grid ── */}
        <section className="module-grid" aria-label="Portal Navigation Modules">
          {modules.map((mod) => (
            <a
              key={mod.id}
              id={mod.id}
              href={mod.href}
              className="module-card"
            >
              <div className="card-header-row">
                <span className="card-icon">{mod.icon}</span>
                <h2 className="card-label">{mod.label}</h2>
              </div>
              <p className="card-desc">{mod.desc}</p>
              <div className="card-footer">
                <span className="card-arrow" aria-hidden="true">→</span>
              </div>
            </a>
          ))}
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="home-footer">
        <span className="footer-copy">RST Marketing · Billing Portal</span>
        <span className="footer-copy">Clean & fast accounting</span>
      </footer>
    </div>
  );
}

export default App;
