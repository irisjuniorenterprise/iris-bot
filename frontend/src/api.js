const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function sendMessage(text) {
  const res = await fetch(`${API_URL}/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Erreur API (${res.status})`);
  return res.json();
}

export async function getStats() {
  const res = await fetch(`${API_URL}/admin/stats`);
  if (!res.ok) throw new Error(`Erreur API (${res.status})`);
  return res.json();
}

export async function pingHealth() {
  const res = await fetch(`${API_URL}/health`);
  if (!res.ok) throw new Error(`Erreur API (${res.status})`);
  return res.json();
}

export { API_URL };
