# 🤖 IRIS BOT

> Assistant virtuel d'IRIS Junior Création — 100% gratuit à faire tourner et à déployer : aucun modèle payant, aucun hébergement payant obligatoire.

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036?style=for-the-badge&logo=groq&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![License: MIT](https://img.shields.io/badge/Licence-MIT-yellow.svg?style=for-the-badge)

---

## 📋 Table des Matières

- [À Propos](#-à-propos)
- [Architecture](#-architecture--3-niveaux-tous-gratuits)
- [Pourquoi Groq et pas un vrai NLP](#-pourquoi-groq-et-pas-un-vrai-nlp-spacy)
- [Lancer en local](#1-lancer-en-local)
- [Déploiement](#2-déploiement--100-gratuit)
- [Ajouter une réponse sans coder](#-ajouter-une-nouvelle-réponse-sans-coder)
- [Structure du projet](#-structure-du-projet)
- [Licence](#-licence)
- [Contact](#-contact)

---

## 🚀 À Propos

**IRIS BOT** est l'assistant virtuel officiel d'**IRIS Junior Création**, conçu pour répondre automatiquement aux questions courantes des visiteurs (prestations, fonctionnement, contact, etc.) via une interface de chat moderne.

Le projet a été pensé pour être **entièrement gratuit à faire tourner et à déployer**, sans dépendre d'un modèle payant ni d'un hébergement facturé, tout en restant capable de générer de vraies réponses intelligentes grâce à un LLM open-source en dernier recours.

---

## 🧠 Architecture — 3 niveaux, tous gratuits

```
Message
  → 1) Moteur d'intentions (mots-clés, data/intents.json)
  → 2) Rule-Based (mots-clés + regex)         — si rien reconnu
  → 3) LLM open-source via Groq (Llama 3.1)   — si toujours rien reconnu
```

1. **Moteur d'intentions** (`app/intents.py`) — matching par mots-clés, configuration éditable dans `data/intents.json` sans toucher au code.
2. **Chatbot Rule-Based** (`app/chatbot.py`) — mots-clés + regex, filet de sécurité rapide.
3. **LLM Groq** (`app/llm.py`) — dernier recours : un modèle open-source (Llama 3.1 8B par défaut) génère une vraie réponse pour les questions que les deux premiers niveaux ne reconnaissent pas. **Facultatif** : sans clé API, le chatbot fonctionne quand même sur les niveaux 1 et 2.

Le frontend affiche, sous chaque réponse, quel niveau a répondu.

---

## 🤔 Pourquoi Groq et pas un vrai NLP (spaCy) ?

Un LLM comprend le sens et génère du texte — ce qu'un NLP classique (spaCy) ne fait pas, il ne fait qu'analyser la structure grammaticale.

Groq héberge des LLM open-source (Llama, Mixtral, Qwen) gratuitement, sans carte bancaire, avec un débit très rapide. C'est donc à la fois plus intelligent et plus simple à déployer que spaCy (pas de modèle à télécharger, image Docker légère).

---

## 🛠 Technologies Utilisées

| Composant | Technologie |
|---|---|
| Backend / API | [FastAPI](https://fastapi.tiangolo.com/) (Python) |
| Frontend | [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) |
| LLM fallback | [Groq](https://groq.com/) (Llama 3.1) |
| Conteneurisation | [Docker](https://www.docker.com/) |
| Déploiement backend | [Render.com](https://render.com/) |
| Déploiement frontend | [Vercel](https://vercel.com/) |

---

## 1. Lancer en local

### Backend (FastAPI)

```bash
cd IRIS-BOT
python -m venv venv
source venv/bin/activate        # Windows : venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

**Clé Groq (gratuite, facultative mais recommandée)** :

1. Créer un compte sur [console.groq.com](https://console.groq.com) (aucune carte bancaire).
2. Générer une clé sur [console.groq.com/keys](https://console.groq.com/keys).
3. Copier `.env.example` en `.env` et coller la clé :
   ```
   GROQ_API_KEY=gsk_votre_cle_ici
   ```

```bash
uvicorn app.main:app --reload --port 8000
```

- API : http://localhost:8000
- Documentation : http://localhost:8000/docs
- `GET /` indique `"llm_configured": true/false` pour vérifier que la clé est bien prise en compte.

### Frontend (React / Vite)

```bash
cd IRIS-BOT/frontend
npm install
npm run dev
```

Interface sur http://localhost:5173, connectée via `frontend/.env` :

```
VITE_API_URL=http://localhost:8000
```

---

## 2. Déploiement — 100% gratuit

### Backend → Render.com (recommandé)

1. Pousser le projet sur GitHub.
2. Render.com → **New → Web Service** → connecter le repo.
3. Runtime : **Docker** (détecte automatiquement le `Dockerfile`).
4. Dans **Environment**, ajouter la variable :
   ```
   GROQ_API_KEY = gsk_votre_cle_ici
   ```
5. Déployer. URL générée : `https://iris-bot-xxxx.onrender.com`.

> ⚠️ Le plan gratuit de Render met le service en veille après 15 min d'inactivité (le premier appel après veille prend ~30s). Sans surcoût, mais à savoir pour la démo.

### Frontend → Vercel

1. Pousser `frontend/` sur GitHub (même repo ou repo séparé).
2. Vercel → **New Project** → **Root Directory** = `frontend`.
3. Variable d'environnement : `VITE_API_URL = <url-render-du-backend>`.
4. Déployer → `https://votre-projet.vercel.app`.

CORS déjà configuré dans `app/main.py` pour `*.vercel.app` et `*.hf.space`.

### Récapitulatif des coûts

| Composant | Service | Coût |
|---|---|---|
| Backend (API) | Render.com (Docker, free tier) | 0 € |
| Frontend | Vercel (Hobby) | 0 € |
| LLM fallback | Groq (Llama 3.1, free tier) | 0 € |
| Moteur d'intentions + Rule-Based | Local, aucune API externe | 0 € |

---

## ✏️ Ajouter une nouvelle réponse (sans coder)

Ouvrir `data/intents.json` et ajouter un bloc :

```json
{
  "name": "nouvelle_intention",
  "patterns": ["mot-clé 1", "mot-clé 2"],
  "responses": ["Réponse du chatbot."]
}
```

Redémarrer le serveur pour que le changement soit pris en compte.

---

## 📁 Structure du projet

```
IRIS-BOT/
├── app/
│   ├── main.py               # API FastAPI, orchestre les 3 niveaux
│   ├── chatbot.py             # Niveau 2 - Rule-Based (mots-clés/regex)
│   ├── intents.py             # Niveau 1 - Intentions (mots-clés, JSON)
│   ├── llm.py                 # Niveau 3 - LLM Groq (fallback intelligent)
│   ├── dashboard.py           # Analytics
│   └── models.py               # Schémas Pydantic
├── data/
│   └── intents.json           # Config des intentions (éditable sans coder)
├── frontend/
│   ├── public/                 # Logos, favicons, image Open Graph
│   └── src/
│       ├── icons/Icons.jsx             # Icônes IRIS (charte graphique)
│       ├── hooks/useBackendStatus.js
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   ├── AmbientBackdrop.jsx
│       │   ├── ChatConsole.jsx
│       │   ├── InsightsPanel.jsx
│       │   └── ErrorBoundary.jsx
│       ├── theme.css                   # Variables de la charte IRIS
│       └── App.css
├── .env.example
├── Dockerfile
└── requirements.txt
```

---

## 🤝 Contribution

Nous suivons le **GitHub Flow** :

1. Forkez le projet.
2. Créez votre branche de fonctionnalité (`git checkout -b feature/AmazingFeature`).
3. Committez vos modifications (`git commit -m 'Add some AmazingFeature'`).
4. Pushez sur la branche (`git push origin feature/AmazingFeature`).
5. Ouvrez une **Pull Request**.

---

## 📄 Licence

Distribué sous la licence **MIT**. Voir `LICENSE` pour plus d'informations.

---

## ✉️ Contact

**IRIS Junior Création** — Écosystème des Junior Entreprises Tunisie

Lien du projet : [https://github.com/votre-pseudo/IRIS-BOT](https://github.com/votre-pseudo/IRIS-BOT)