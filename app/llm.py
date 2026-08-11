"""Chatbot #3 - Fallback intelligent via un LLM open-source gratuit (Groq).

Groq héberge des modèles open-source (Llama, Mixtral, Qwen...) sur du
matériel dédié très rapide, avec une API compatible OpenAI et un palier
gratuit généreux (~14 400 requêtes/jour, aucune carte bancaire requise).

Ce module est optionnel : si GROQ_API_KEY n'est pas défini, get_response()
retourne None et l'appelant doit gérer un message de repli classique.
Ça permet au projet de fonctionner "out of the box" même sans clé API.
"""

import os
import requests

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.1-8b-instant")

SYSTEM_PROMPT = (
    "Tu es IRIS BOT, l'assistant virtuel d'IRIS Junior Création, une "
    "Junior-Entreprise étudiante spécialisée en développement web, mobile "
    "et marketing digital (slogan : #ToTheNEXTLevel). "
    "Réponds en français, de façon brève (2-3 phrases maximum), chaleureuse "
    "et professionnelle. Si la question sort du cadre d'IRIS, réponds "
    "quand même utilement mais reste concis."
)


class GroqLLM:
    def __init__(self):
        self.api_key = os.environ.get("GROQ_API_KEY")

    @property
    def is_configured(self) -> bool:
        return bool(self.api_key)

    def get_response(self, text: str):
        """Retourne une réponse générée par le LLM, ou None si la clé API
        n'est pas configurée ou si l'appel échoue (réseau, quota...).
        L'appelant doit prévoir un message de repli dans ce cas."""
        if not self.is_configured:
            return None

        try:
            resp = requests.post(
                GROQ_API_URL,
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": GROQ_MODEL,
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": text},
                    ],
                    "temperature": 0.4,
                    "max_tokens": 200,
                },
                timeout=8,
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"].strip()
        except Exception as e:
            print(f"[GroqLLM] Erreur d'appel LLM : {e}")
            return None
