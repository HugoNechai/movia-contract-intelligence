from backend.retriever import retrieve, tokenize


# Verify Danish compound word processing
def test_danish_tokenization():
    tokens = tokenize("miljødokumentation")

    assert "miljø" in tokens
    assert "dokumentation" in tokens


# Verify environmental documentation retrieval
def test_environmental_documentation():
    results = retrieve(
        "Movia anmodede skriftligt om "
        "miljødokumentation for 45 dage siden",
        top_k=8
    )

    pages = [result["page"] for result in results]

    assert 102 in pages


# Verify bus heating requirements retrieval
def test_bus_heating_requirements():
    results = retrieve(
        "Brændstofdrevet fyr i en nulemissionsbus "
        "ved en udetemperatur på 9 °C",
        top_k=8
    )

    pages = [result["page"] for result in results]

    assert 105 in pages


# Verify empty query handling
def test_empty_query():
    assert retrieve("") == []


# Verify retrieval result limit
def test_top_k_limit():
    results = retrieve("miljøkrav", top_k=3)

    assert 0 < len(results) <= 3


# Verify retrieval result structure
def test_result_structure():
    results = retrieve("miljøkrav")

    assert results

    for result in results:
        assert "source" in result
        assert "page" in result
        assert "text" in result
        assert "score" in result
        assert result["score"] > 0
