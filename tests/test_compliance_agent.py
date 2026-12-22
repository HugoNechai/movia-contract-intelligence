import json
from unittest.mock import patch

from backend.compliance_agent import analyze_report


# Define controlled contract evidence
EVIDENCE = {
    "source": "movia_a19x.pdf",
    "page": 105,
    "text": "The heater must switch off above 5 degrees.",
    "score": 10.0
}


# Create a simulated structured AI assessment
def mock_assessment(
    quote=EVIDENCE["text"],
    page=105,
    source="movia_a19x.pdf"
):
    return {
        "model": "test-model",
        "text": json.dumps({
            "summary": "Potential contract violation.",
            "findings": [
                {
                    "requirement": "Heater temperature limit",
                    "observation": "Heater active at 9 degrees",
                    "status": "potential_violation",
                    "explanation": "Temperature exceeds the limit.",
                    "source": source,
                    "page": page,
                    "evidence_quote": quote,
                    "recommendation": "Inspect the heater."
                }
            ]
        })
    }


# Verify that a valid evidence quote is accepted
@patch("backend.compliance_agent.generate_content")
@patch("backend.compliance_agent.retrieve")
def test_valid_evidence(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]
    mock_generate.return_value = mock_assessment()

    result = analyze_report("Heater active at 9 degrees")

    finding = result["assessment"]["findings"][0]

    assert finding["status"] == "potential_violation"
    assert result["model"] == "test-model"


# Verify that fabricated quotes are rejected
@patch("backend.compliance_agent.generate_content")
@patch("backend.compliance_agent.retrieve")
def test_fabricated_quote(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]
    mock_generate.return_value = mock_assessment(
        quote="This requirement does not exist."
    )

    result = analyze_report("Test report")

    finding = result["assessment"]["findings"][0]

    assert finding["status"] == "insufficient_evidence"


# Verify that incorrect page references are rejected
@patch("backend.compliance_agent.generate_content")
@patch("backend.compliance_agent.retrieve")
def test_invalid_page(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]
    mock_generate.return_value = mock_assessment(page=999)

    result = analyze_report("Test report")

    finding = result["assessment"]["findings"][0]

    assert finding["status"] == "insufficient_evidence"


# Verify that incorrect document references are rejected
@patch("backend.compliance_agent.generate_content")
@patch("backend.compliance_agent.retrieve")
def test_invalid_source(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]
    mock_generate.return_value = mock_assessment(
        source="unknown.pdf"
    )

    result = analyze_report("Test report")

    finding = result["assessment"]["findings"][0]

    assert finding["status"] == "insufficient_evidence"


# Verify that empty evidence quotes are rejected
@patch("backend.compliance_agent.generate_content")
@patch("backend.compliance_agent.retrieve")
def test_empty_quote(mock_retrieve, mock_generate):
    mock_retrieve.return_value = [EVIDENCE]
    mock_generate.return_value = mock_assessment(quote="")

    result = analyze_report("Test report")

    finding = result["assessment"]["findings"][0]

    assert finding["status"] == "insufficient_evidence"


# Verify that AI is not called without contract evidence
@patch("backend.compliance_agent.generate_content")
@patch("backend.compliance_agent.retrieve")
def test_no_evidence(mock_retrieve, mock_generate):
    mock_retrieve.return_value = []

    result = analyze_report("Unknown requirement")

    assert result["model"] is None
    assert result["assessment"]["findings"] == []

    mock_generate.assert_not_called()
