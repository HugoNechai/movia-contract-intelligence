import re
import snowballstemmer

from rank_bm25 import BM25Okapi
from backend.document_loader import load_documents


# Initialize Danish language normalization
stemmer = snowballstemmer.stemmer("danish")

STOP_WORDS = {
    "og", "i", "at", "en", "et", "den", "det",
    "de", "der", "som", "for", "til", "af",
    "med", "på", "er", "var", "har", "om",
    "fra", "ved", "siden"
}


# Expand common transport contract terminology
COMPOUND_WORDS = {
    "miljødokumentation": ["miljø", "dokumentation"],
    "miljøkrav": ["miljø", "krav"],
    "miljøpåvirkning": ["miljø", "påvirkning"],
    "nulemissionsbusser": ["nulemission", "busser"],
    "nulemissionsbus": ["nulemission", "bus"],
    "kabineopvarmning": ["kabine", "opvarmning"]
}


# Normalize Danish text for keyword retrieval
def tokenize(text):
    words = re.findall(r"\w+", text.lower())
    tokens = []

    for word in words:
        if word in STOP_WORDS:
            continue

        tokens.append(word)
        tokens.extend(COMPOUND_WORDS.get(word, []))

    return stemmer.stemWords(tokens)


# Load contract pages and build the search index
documents = load_documents()

corpus = [
    tokenize(document["text"])
    for document in documents
]

index = BM25Okapi(corpus)


# Retrieve the most relevant contract pages
def retrieve(query, top_k=5):
    query_tokens = tokenize(query)

    if not query_tokens:
        return []

    scores = index.get_scores(query_tokens)

    ranked_indices = sorted(
        range(len(scores)),
        key=lambda i: scores[i],
        reverse=True
    )

    return [
        {
            **documents[i],
            "score": float(scores[i])
        }
        for i in ranked_indices[:top_k]
        if scores[i] > 0
    ]


# Test contract retrieval
if __name__ == "__main__":
    results = retrieve("Krav til busser og miljø")

    for result in results:
        print(f"\nPage: {result['page']}")
        print(f"Score: {result['score']:.2f}")
        print(result["text"][:500])