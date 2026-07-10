import { FileText, FolderOpen, FileSpreadsheet, CreditCard, TrendingUp } from 'lucide-react';

interface Module {
  id: string;
  label: string;
  desc: string;
  icon: React.ReactNode;
  muted?: boolean;
  href: string;
}

const modules: Module[] = [
  {
    id: 'generate-bill',
    label: 'Generate Bill',
    desc: 'Create GST invoices instantly',
    icon: <FileText size={20} />,
    href: '/legacy/index.html',
  },
  {
    id: 'load-bills',
    label: 'Load Bills',
    desc: 'Browse and manage saved bills',
    icon: <FolderOpen size={20} />,
    muted: true,
    href: '/legacy/load-bills.html',
  },
  {
    id: 'gst-filings',
    label: 'GST Filings',
    desc: 'Monthly sales register',
    icon: <FileSpreadsheet size={20} />,
    href: '/legacy/gst-filings.html',
  },
  {
    id: 'payments',
    label: 'Payments',
    desc: 'Track and record collections',
    icon: <CreditCard size={20} />,
    muted: true,
    href: '/legacy/payments.html',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    desc: 'View total sales, profit, and margins',
    icon: <TrendingUp size={20} />,
    href: '/legacy/analytics.html',
  },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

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
      <nav className="top-nav">
        <div className="top-nav-brand">
          <svg className="brand-logo" viewBox="20 40 220 90" xmlns="http://www.w3.org/2000/svg">
              {/* R vertical stem and top loop (P shape) */}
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
          <span className="brand-name">RST Marketing</span>
        </div>
        <div className="top-nav-actions">
          <button className="top-nav-btn">Product List</button>
          <button className="top-nav-btn">Price List</button>
          <button className="top-nav-btn">Card</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div className="hero">
        <p className="hero-eyebrow">{getGreeting()} · {getDate()}</p>
        <h1 className="hero-title">What would you like to do today?</h1>
      </div>

      {/* ── Module Grid ── */}
      <div className="module-grid">
        {modules.map((mod) => (
          <a
            key={mod.id}
            id={mod.id}
            href={mod.href}
            className={`module-card ${mod.muted ? 'muted' : ''}`}
          >
            <div className="card-header-row">
              <span className="card-icon">{mod.icon}</span>
              <span className="card-label">{mod.label}</span>
            </div>
            <div className="card-desc">{mod.desc}</div>
            <span className="card-arrow">→</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default App;
