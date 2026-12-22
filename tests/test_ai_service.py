from types import SimpleNamespace
from unittest.mock import patch

import pytest
from google.genai import errors

from backend.ai_service import (
    generate_content,
    AIServiceUnavailable,
    PRIMARY_MODEL,
    FALLBACK_MODEL
)


# Create simulated Gemini responses and errors
def mock_response():
    return SimpleNamespace(text="Test AI response")


def mock_error(code=503):
    return errors.APIError(
        code,
        {
            "error": {
                "code": code,
                "message": "Simulated API error"
            }
        }
    )


# Verify successful primary model response
@patch("backend.ai_service.client.models.generate_content")
def test_primary_model_success(mock_generate):
    mock_generate.return_value = mock_response()

    result = generate_content("Test prompt")

    assert result["model"] == PRIMARY_MODEL
    assert result["text"] == "Test AI response"
    assert mock_generate.call_count == 1


# Verify automatic retry after a temporary error
@patch("backend.ai_service.time.sleep")
@patch("backend.ai_service.client.models.generate_content")
def test_automatic_retry(mock_generate, mock_sleep):
    mock_generate.side_effect = [
        mock_error(),
        mock_response()
    ]

    result = generate_content("Test prompt")

    assert result["model"] == PRIMARY_MODEL
    assert mock_generate.call_count == 2
    mock_sleep.assert_called_once()


# Verify automatic fallback to the secondary model
@patch("backend.ai_service.time.sleep")
@patch("backend.ai_service.client.models.generate_content")
def test_model_fallback(mock_generate, mock_sleep):
    mock_generate.side_effect = [
        mock_error(),
        mock_error(),
        mock_response()
    ]

    result = generate_content("Test prompt")

    assert result["model"] == FALLBACK_MODEL
    assert mock_generate.call_count == 3

    models = [
        call.kwargs["model"]
        for call in mock_generate.call_args_list
    ]

    assert models == [
        PRIMARY_MODEL,
        PRIMARY_MODEL,
        FALLBACK_MODEL
    ]


# Verify complete AI service unavailability
@patch("backend.ai_service.time.sleep")
@patch("backend.ai_service.client.models.generate_content")
def test_all_models_unavailable(mock_generate, mock_sleep):
    mock_generate.side_effect = mock_error()

    with pytest.raises(AIServiceUnavailable):
        generate_content("Test prompt")

    assert mock_generate.call_count == 4


# Verify permanent errors are not retried
@patch("backend.ai_service.time.sleep")
@patch("backend.ai_service.client.models.generate_content")
def test_permanent_error(mock_generate, mock_sleep):
    mock_generate.side_effect = mock_error(401)

    with pytest.raises(errors.APIError):
        generate_content("Test prompt")

    assert mock_generate.call_count == 1
    mock_sleep.assert_not_called()


# Verify fallback after an empty AI response
@patch("backend.ai_service.client.models.generate_content")
def test_empty_response(mock_generate):
    mock_generate.side_effect = [
        SimpleNamespace(text=None),
        mock_response()
    ]

    result = generate_content("Test prompt")

    assert result["model"] == FALLBACK_MODEL
    assert mock_generate.call_count == 2
