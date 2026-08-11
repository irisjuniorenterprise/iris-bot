import { Icons } from '../icons/Icons.jsx';

const NAV_ITEMS = [
  { id: 'chat', label: 'Assistant', icon: 'Message' },
  { id: 'insights', label: 'Statistiques', icon: 'BarChart' },
];

const STATUS_META = {
  checking: { label: 'Connexion…', className: 'is-checking' },
  online: { label: '3 moteurs actifs', className: 'is-online' },
  offline: { label: 'Backend injoignable', className: 'is-offline' },
};

export default function Sidebar({ view, onChange, status }) {
  const meta = STATUS_META[status] || STATUS_META.checking;

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <img src="/eagle-logo.svg" alt="IRIS BOT" className="sidebar__logo" width="36" height="36" />
        <span className="sidebar__brand-label">IRIS BOT</span>
      </div>

      <nav className="sidebar__nav" aria-label="Navigation principale">
        {NAV_ITEMS.map((item) => {
          const Icon = Icons[item.icon];
          const active = view === item.id;
          return (
            <button
              key={item.id}
              className={`sidebar__link ${active ? 'is-active' : ''}`}
              onClick={() => onChange(item.id)}
              aria-current={active ? 'page' : undefined}
              title={item.label}
            >
              <Icon size={19} />
              <span className="sidebar__link-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar__footer" role="status" aria-live="polite">
        <span className={`sidebar__pulse ${meta.className}`} />
        <span className="sidebar__footer-label">{meta.label}</span>
      </div>
    </aside>
  );
}
