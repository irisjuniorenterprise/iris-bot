"""main.py - Chef d'orchestre du chatbot IRIS BOT.

Stratégie de décision (fallback en cascade), 100% gratuite :
  1. Moteur d'intentions (intents.py)  -> mots-clés définis dans intents.json
  2. Moteur Rule-Based (chatbot.py)    -> filet de sécurité mots-clés/regex
  3. LLM open-source via Groq (llm.py) -> fallback intelligent (si configuré)
"""

import time
from datetime import datetime

from dotenv import load_dotenv
load_dotenv()  # charge .env AVANT d'instancier GroqLLM (lit GROQ_API_KEY)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models import Message, MessageResponse, DashboardStats
from app.chatbot import RuleBasedChatbot
from app.intents import IntentEngine
from app.dashboard import ChatAnalytics
from app.llm import GroqLLM

app = FastAPI(title="IRIS BOT API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    # Domaines de prévisualisation/production : Vercel (*.vercel.app) et
    # Hugging Face Spaces (*.hf.space). allow_origins ne supporte pas les
    # wildcards, il faut passer par une regex.
    allow_origin_regex=r"https://.*\.vercel\.app|https://.*\.hf\.space",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instanciation UNIQUE de chaque moteur, au démarrage du serveur.
rule_chatbot = RuleBasedChatbot()                   # Filet de sécurité - mots-clés/regex
intent_engine = IntentEngine("data/intents.json")   # Intentions - mots-clés (JSON)
llm = GroqLLM()                                     # Fallback intelligent - LLM gratuit (Groq)
analytics = ChatAnalytics("data/conversations.json")


@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "IRIS BOT API",
        "version": "1.0.0",
        "llm_configured": llm.is_configured,
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/chat/message", response_model=MessageResponse)
async def send_message(message: Message):
    start = time.perf_counter()
    text = message.text

    # 1) Moteur d'intentions : matching par mots-clés sur data/intents.json
    intent = intent_engine.get_intent(text) or "unknown"
    engine = "intent-engine"
    service = None

    if intent == "weather":
        response = "Quelle ville souhaitez-vous consulter ? (démo météo)"
        service = "weather-demo"
    elif intent != "unknown":
        response = intent_engine.get_response(intent)
    else:
        # 2) Filet de sécurité : mots-clés exacts + regex
        response, engine_used = rule_chatbot.get_response(text)
        engine = "rule-based" if engine_used != "unknown" else "fallback"
        intent = engine_used

        # 3) Toujours inconnu -> on tente le LLM (s'il est configuré)
        if engine == "fallback":
            llm_response = llm.get_response(text)
            if llm_response:
                response = llm_response
                engine = "llm-groq"
                intent = "llm-generated"

    duration_ms = (time.perf_counter() - start) * 1000
    analytics.log_conversation(text, response, intent, engine, service, duration_ms)

    return MessageResponse(
        response=response,
        intent=intent,
        engine=engine,
        service=service,
        timestamp=datetime.now(),
    )


@app.get("/admin/stats", response_model=DashboardStats)
def get_stats():
    return analytics.get_stats()
