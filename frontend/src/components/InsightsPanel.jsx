import { useEffect, useState } from 'react';
import { Icons } from '../icons/Icons.jsx';
import { getStats } from '../api.js';

const ENGINE_META = {
  'intent-engine': { label: 'Moteur Intentions', color: 'var(--accent)' },
  'rule-based': { label: 'Chatbot Rule-Based', color: 'var(--secondary)' },
  'fallback': { label: 'Chatbot Rule-Based', color: 'var(--secondary)' },
  'llm-groq': { label: 'IA générative (Groq)', color: 'var(--success)' },
};

const RANK_MEDALS = ['🥇', '🥈', '🥉'];

export default function InsightsPanel() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = () => getStats().then(setStats).catch(() => setError(true));
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  if (error) {
    return (
      <section className="insights insights--empty">
        <Icons.Alert size={28} />
        <p>Impossible de charger les statistiques. Vérifiez que le backend tourne bien.</p>
      </section>
    );
  }

  if (!stats) {
    return <section className="insights insights--empty"><p>Chargement des statistiques…</p></section>;
  }

  const total = stats.total_conversations || 0;
  const engineEntries = Object.entries(stats.engine_usage || {});

  return (
    <section className="insights" aria-label="Statistiques d'utilisation">
      <header className="insights__header">
        <h1>Statistiques</h1>
        <p>Activité en direct des deux chatbots IRIS.</p>
      </header>

      <div className="kpi-row">
        <KpiCard icon="Message" value={total} label="Conversations" />
        <KpiCard icon="Clock" value={`${stats.avg_response_time_ms} ms`} label="Temps de réponse moyen" />
        <KpiCard icon="Chatbot" value="3" label="Moteurs actifs" hint="Intentions + Rule-Based + LLM" />
      </div>

      <div className="insights__grid">
        <article className="panel">
          <h2><Icons.BarChart size={16} /> Répartition des moteurs</h2>
          {engineEntries.length === 0 ? (
            <p className="panel__empty">Aucune conversation pour le moment.</p>
          ) : (
            <div className="gauge-row">
              {engineEntries.map(([engine, count]) => {
                const meta = ENGINE_META[engine] || { label: engine, color: 'var(--text-muted)' };
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={engine} className="gauge">
                    <div
                      className="gauge__ring"
                      style={{ background: `conic-gradient(${meta.color} ${pct * 3.6}deg, var(--surface-hover) 0deg)` }}
                    >
                      <span className="gauge__value">{pct}%</span>
                    </div>
                    <span className="gauge__label">{meta.label}</span>
                    <span className="gauge__count">{count} messages</span>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="panel">
          <h2><Icons.Target size={16} /> Intentions les plus fréquentes</h2>
          {stats.top_intents.length === 0 ? (
            <p className="panel__empty">Aucune intention détectée pour le moment.</p>
          ) : (
            <ol className="rank-list">
              {stats.top_intents.map(([intent, count], i) => (
                <li key={intent} className="rank-list__item">
                  <span className="rank-list__medal">{RANK_MEDALS[i] || `#${i + 1}`}</span>
                  <span className="rank-list__name">{intent}</span>
                  <span className="rank-list__count">{count}</span>
                </li>
              ))}
            </ol>
          )}
        </article>
      </div>
    </section>
  );
}

function KpiCard({ icon, value, label, hint }) {
  const Icon = Icons[icon];
  return (
    <div className="kpi-card">
      <div className="kpi-card__icon"><Icon size={20} /></div>
      <div>
        <div className="kpi-card__value">{value}</div>
        <div className="kpi-card__label">{label}</div>
        {hint && <div className="kpi-card__hint">{hint}</div>}
      </div>
    </div>
  );
}
