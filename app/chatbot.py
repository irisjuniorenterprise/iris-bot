"""Chatbot #1 - Moteur Rule-Based.

Répond selon des règles exactes (mots-clés) puis des règles regex.
Sert aussi de filet de sécurité (fallback) quand le moteur NLP/Intents
ne reconnaît aucune intention.
"""

import re
from typing import Tuple, Dict


class RuleBasedChatbot:
    def __init__(self):
        # Règles exactes : testées en premier (rapides), les plus
        # spécifiques doivent être placées avant les plus génériques.
        self.rules: Dict[str, str] = {
            "bonjour": "Bonjour ! Je suis l'assistant IRIS. Comment puis-je vous aider ?",
            "salut": "Salut ! Ravi de vous rencontrer. Que puis-je faire pour vous ?",
            "merci beaucoup": "Avec grand plaisir !",
            "merci": "Avec plaisir !",
            "au revoir": "Au revoir ! Passez une excellente journée.",
            "aide": "Je peux vous renseigner sur : nos services, nos tarifs, le recrutement, ou vous mettre en contact avec l'équipe IRIS.",
        }

        # Règles regex : testées en second (plus coûteuses en calcul).
        self.regex_rules: Dict[str, str] = {
            r"\b(equipe|qui\s+êtes[- ]vous|c'est\s+quoi\s+iris)\b":
                "IRIS Junior Création est une Junior-Entreprise étudiante : nous réalisons des projets "
                "web, mobile et marketing pour nos clients, encadrés par des étudiants.",
            r"\b(horaire|ouvert|disponib)\w*\b":
                "Notre équipe est disponible du lundi au vendredi. Contactez-nous via le formulaire du site pour un rendez-vous.",
        }

    def get_response(self, message: str) -> Tuple[str, str]:
        message_lower = message.lower()

        for keyword, response in self.rules.items():
            if keyword in message_lower:
                return response, "rule-based"

        for pattern, response in self.regex_rules.items():
            if re.search(pattern, message_lower):
                return response, "rule-based"

        return "Je n'ai pas bien compris. Pouvez-vous reformuler ?", "unknown"
