"""Chatbot #2 - Analyse NLP avec spaCy.

Va au-delà du mot-clé exact : tokenisation, lemmatisation, POS tagging
et reconnaissance d'entités nommées (NER), pour comprendre le sens
d'une phrase même formulée différemment.
"""

import spacy


class NLPAnalyzer:
    def __init__(self, model: str = "fr_core_news_sm"):
        # Chargé UNE SEULE FOIS au démarrage du serveur (opération lente).
        self.nlp = spacy.load(model)

    def analyze(self, text: str) -> dict:
        doc = self.nlp(text)

        tokens = [token.text for token in doc]
        lemmas = [token.lemma_ for token in doc]
        pos_tags = [(token.text, token.pos_) for token in doc]

        entities = [
            {"text": ent.text, "label": ent.label_}
            for ent in doc.ents
        ]

        keywords = [
            token.lemma_.lower() for token in doc
            if token.pos_ in ("NOUN", "VERB", "ADJ") and not token.is_stop
        ]

        return {
            "tokens": tokens,
            "lemmas": lemmas,
            "pos_tags": pos_tags,
            "entities": entities,
            "keywords": keywords,
        }

    def extract_city(self, text: str):
        doc = self.nlp(text)
        for ent in doc.ents:
            if ent.label_ == "LOC" or ent.label_ == "GPE":
                return ent.text
        return None

    def lemmatized_text(self, text: str) -> str:
        """Version 'nettoyée' du message : lemmes des mots porteurs de sens.
        Utilisée par l'IntentEngine pour matcher au-delà des mots-clés exacts.
        """
        doc = self.nlp(text)
        return " ".join(
            token.lemma_.lower() for token in doc
            if not token.is_stop and not token.is_punct
        )
