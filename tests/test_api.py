from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.ai_service import AIServiceUnavailable


# Initialize the API test client
client = TestClient(app)


# Define controlled contract evidence
EVIDENCE = {
    "source": "movia_a19x.pdf",
    "page": 105,
    "text": "The heater must switch off above 5 degrees.",
    "score": 10.0
}


# Verify application health
def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


# Verify successful contract question processing
@patch("backend.main.generate_content")
@patch("backend.main.retrieve")
def test_ask_success(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]

    mock_generate.return_value = {
        "text": "The temperature limit is 5 degrees.",
        "model": "test-model"
    }

    response = client.post(
        "/ask",
        json={"question": "What is the temperature limit?"}
    )

    data = response.json()

    assert response.status_code == 200
    assert data["status"] == "success"
    assert data["model"] == "test-model"
    assert data["sources"][0]["page"] == 105


# Verify question validation
def test_empty_question():
    response = client.post(
        "/ask",
        json={"question": ""}
    )

    assert response.status_code == 422


# Verify operator report validation
def test_empty_report():
    response = client.post(
        "/analyze",
        json={"report": ""}
    )

    assert response.status_code == 422


# Verify graceful degradation for contract questions
@patch("backend.main.generate_content")
@patch("backend.main.retrieve")
def test_ask_ai_unavailable(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]
    mock_generate.side_effect = AIServiceUnavailable()

    response = client.post(
        "/ask",
        json={"question": "Heater requirements"}
    )

    data = response.json()

    assert response.status_code == 200
    assert data["status"] == "degraded"
    assert data["model"] is None
    assert data["evidence"][0]["page"] == 105


# Verify graceful degradation for compliance analysis
@patch("backend.main.analyze_report")
@patch("backend.main.retrieve")
def test_analyze_ai_unavailable(mock_retrieve, mock_analyze):
    mock_retrieve.return_value = [EVIDENCE]
    mock_analyze.side_effect = AIServiceUnavailable()

    response = client.post(
        "/analyze",
        json={"report": "Heater active at 9 degrees"}
    )

    data = response.json()

    assert response.status_code == 200
    assert data["status"] == "degraded"
    assert data["assessment"] is None
    assert data["human_review_required"] is True
    assert data["evidence"][0]["page"] == 105


# Verify successful compliance analysis response
@patch("backend.main.analyze_report")
def test_analyze_success(mock_analyze):
    mock_analyze.return_value = {
        "model": "test-model",
        "assessment": {
            "summary": "Test assessment",
            "findings": []
        }
    }

    response = client.post(
        "/analyze",
        json={"report": "Test operator report"}
    )

    data = response.json()

    assert response.status_code == 200
    assert data["status"] == "success"
    assert data["model"] == "test-model"
    assert data["human_review_required"] is True
