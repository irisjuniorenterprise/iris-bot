"""Schémas Pydantic - validation des données entrantes/sortantes de l'API."""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class Message(BaseModel):
    """Message envoyé par l'utilisateur."""
    text: str = Field(..., min_length=1, max_length=1000,
                       examples=["Bonjour, quels sont vos services ?"])


class MessageResponse(BaseModel):
    """Réponse renvoyée par le chatbot."""
    response: str
    intent: str
    engine: str  # "intent-engine" | "rule-based" | "fallback" | "llm-groq"
    service: Optional[str] = None
    timestamp: datetime


class Intent(BaseModel):
    name: str = Field(..., examples=["greeting"])
    patterns: List[str] = Field(..., examples=[["bonjour", "salut"]])
    responses: List[str] = Field(..., examples=[["Bonjour ! Comment puis-je vous aider ?"]])


class DashboardStats(BaseModel):
    total_conversations: int
    intents_distribution: dict
    engine_usage: dict
    top_intents: List[list]
    avg_response_time_ms: float
