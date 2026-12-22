import os
import time
import logging
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import errors


# Load environment configuration
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

logger = logging.getLogger(__name__)

API_KEY = os.environ["GEMINI_API_KEY"]

PRIMARY_MODEL = "gemini-3.5-flash-lite"
FALLBACK_MODEL = "gemini-3.1-flash-lite"

MODELS = [PRIMARY_MODEL, FALLBACK_MODEL]

MAX_ATTEMPTS = 2
RETRYABLE_CODES = {429, 500, 502, 503, 504}

client = genai.Client(api_key=API_KEY)


# Custom exception for unavailable AI services
class AIServiceUnavailable(Exception):
    pass


# Generate content with retry and model fallback
def generate_content(prompt: str, config=None) -> dict:

    for model in MODELS:

        for attempt in range(MAX_ATTEMPTS):

            try:
                logger.info("Requesting model: %s", model)

                response = client.models.generate_content(
                    model=model,
                    contents=prompt,
                    config=config
                )

                if not response.text:
                    logger.warning("Empty response from %s", model)
                    break

                return {
                    "text": response.text,
                    "model": model
                }

            except errors.APIError as exc:

                code = exc.code

                logger.warning(
                    "Model %s failed: HTTP %s, attempt %s",
                    model,
                    code,
                    attempt + 1
                )

                # Skip unavailable or unsupported models
                if code == 404:
                    break

                # Do not retry permanent configuration errors
                if code not in RETRYABLE_CODES:
                    raise

                # Wait before retrying temporary failures
                if attempt < MAX_ATTEMPTS - 1:
                    time.sleep(2 ** attempt)

        logger.warning("Switching from model: %s", model)

    # All configured models failed
    raise AIServiceUnavailable(
        "All configured AI models are temporarily unavailable."
    )
