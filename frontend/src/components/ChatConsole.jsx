import { useEffect, useRef, useState } from 'react';
import { Icons } from '../icons/Icons.jsx';
import { sendMessage } from '../api.js';

const ENGINE_LABEL = {
  'intent-engine': { label: 'Moteur Intentions', icon: 'Target' },
  'rule-based': { label: 'Chatbot Rule-Based', icon: 'Code' },
  'fallback': { label: 'Chatbot Rule-Based', icon: 'Code' },
  'llm-groq': { label: 'IA générative (Groq)', icon: 'Innovation' },
};

const TOPICS = [
  { icon: 'Target', label: 'Nos services', desc: 'Web, mobile, marketing', text: 'Quels sont vos services ?' },
  { icon: 'BarChart', label: 'Nos tarifs', desc: 'Estimation de budget', text: 'Combien coûte un projet ?' },
  { icon: 'UserCircle', label: 'Recrutement', desc: 'Rejoindre l’équipe', text: 'Comment rejoindre IRIS ?' },
  { icon: 'Message', label: 'Nous contacter', desc: 'Une question, un projet', text: 'Comment vous contacter ?' },
];

const timeLabel = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export default function ChatConsole() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const endRef = useRef(null);
  const threadRef = useRef(null);
  const started = messages.length > 0;

  useEffect(() => {
    if (!showScrollBtn) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleScroll = () => {
    const el = threadRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 120);
  };

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollBtn(false);
  };

  const submit = async (text) => {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: clean, time: timeLabel() }]);
    setInput('');
    setLoading(true);

    try {
      const data = await sendMessage(clean);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: data.response, engine: data.engine, intent: data.intent, time: timeLabel() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: "Impossible de contacter le serveur du chatbot. Réessayez dans un instant.", engine: null, isError: true, time: timeLabel() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    submit(input);
  };

  return (
    <section className="console" aria-label="Assistant conversationnel">
      {!started ? (
        <div className="console__hero">
          <img src="/eagle-logo-inverse.svg" alt="" className="console__hero-logo" width="64" height="64" />
          <h1>Bonjour, je suis IRIS BOT.</h1>
          <p>Posez votre question librement, ou choisissez un sujet pour démarrer.</p>

          <div className="topic-grid">
            {TOPICS.map((t) => {
              const Icon = Icons[t.icon];
              return (
                <button key={t.label} className="topic-card" onClick={() => submit(t.text)}>
                  <span className="topic-card__icon"><Icon size={18} /></span>
                  <span className="topic-card__label">{t.label}</span>
                  <span className="topic-card__desc">{t.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="console__thread-wrap">
          <div className="console__thread" ref={threadRef} onScroll={handleScroll}>
            {messages.map((m, i) => (
              <MessageBubble key={i} message={m} />
            ))}
            {loading && <TypingBubble />}
            <div ref={endRef} />
          </div>

          {showScrollBtn && (
            <button className="scroll-fab" onClick={scrollToBottom} aria-label="Aller au dernier message">
              <Icons.ChevronDown size={18} />
            </button>
          )}
        </div>
      )}

      <form className="console__composer" onSubmit={handleSend}>
        <input
          className="console__input"
          type="text"
          placeholder="Écrivez votre message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          maxLength={1000}
          aria-label="Votre message"
        />
        <button className="console__send" type="submit" disabled={loading || !input.trim()} aria-label="Envoyer le message">
          <Icons.Send size={18} />
        </button>
      </form>
    </section>
  );
}

function MessageBubble({ message }) {
  const isUser = message.sender === 'user';
  const engineInfo = message.engine ? ENGINE_LABEL[message.engine] : null;
  const EngineIcon = engineInfo ? Icons[engineInfo.icon] : null;

  return (
    <div className={`bubble-row ${isUser ? 'bubble-row--user' : 'bubble-row--bot'}`}>
      {!isUser && (
        <div className="bubble-avatar">
          <Icons.Chatbot size={16} />
        </div>
      )}
      <div>
        <div className={`bubble ${isUser ? 'bubble--user' : 'bubble--bot'} ${message.isError ? 'bubble--error' : ''}`}>
          {message.text}
        </div>
        <div className="bubble-meta">
          {engineInfo && (
            <span className="bubble-tag">
              <EngineIcon size={11} />
              {engineInfo.label}
            </span>
          )}
          {message.time && <span className="bubble-time">{message.time}</span>}
        </div>
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="bubble-row bubble-row--bot" aria-live="polite" aria-label="IRIS BOT est en train d'écrire">
      <div className="bubble-avatar is-thinking">
        <Icons.Chatbot size={16} />
      </div>
      <div className="bubble bubble--bot bubble--typing">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    </div>
  );
}
