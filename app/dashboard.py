"""Analytics - suivi des conversations pour le dashboard admin."""

import time
from collections import defaultdict
from datetime import datetime
import json
import os


class ChatAnalytics:
    def __init__(self, storage_file: str = "data/conversations.json"):
        self.storage_file = storage_file
        self.conversations = []
        self.response_times_ms = []
        self.load_conversations()

    def load_conversations(self):
        try:
            with open(self.storage_file, "r", encoding="utf-8") as f:
                self.conversations = json.load(f)
        except FileNotFoundError:
            self.conversations = []

    def log_conversation(self, message, response, intent, engine, service=None, duration_ms=0.0):
        entry = {
            "timestamp": datetime.now().isoformat(),
            "message": message,
            "response": response,
            "intent": intent,
            "engine": engine,
            "service": service,
            "duration_ms": round(duration_ms, 2),
        }
        self.conversations.append(entry)
        self.response_times_ms.append(duration_ms)

        os.makedirs(os.path.dirname(self.storage_file), exist_ok=True)
        with open(self.storage_file, "w", encoding="utf-8") as f:
            json.dump(self.conversations, f, ensure_ascii=False, indent=2)

    def get_stats(self) -> dict:
        total = len(self.conversations)
        if total == 0:
            return {
                "total_conversations": 0,
                "intents_distribution": {},
                "engine_usage": {},
                "top_intents": [],
                "avg_response_time_ms": 0.0,
            }

        intents_count = defaultdict(int)
        engine_count = defaultdict(int)
        for conv in self.conversations:
            intents_count[conv["intent"]] += 1
            engine_count[conv["engine"]] += 1

        top_intents = sorted(intents_count.items(), key=lambda x: x[1], reverse=True)[:5]
        avg_time = sum(self.response_times_ms) / len(self.response_times_ms) if self.response_times_ms else 0.0

        return {
            "total_conversations": total,
            "intents_distribution": dict(intents_count),
            "engine_usage": dict(engine_count),
            "top_intents": [list(t) for t in top_intents],
            "avg_response_time_ms": round(avg_time, 2),
        }
