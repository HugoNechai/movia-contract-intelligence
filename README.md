# Movia Contract Intelligence

An independent AI-assisted prototype for analyzing operator
reports against public transport contract requirements.

Built using Movia's historical A19X tender documentation
(199 pages).

## Features

- Contract-based operator report analysis.
- Classification of potential violations, compliant findings,
  and insufficient evidence.
- Contract Q&A with document references.
- Evidence quotation verification and direct PDF page links.
- Analysis history and dashboard statistics.
- Backend diagnostics and AI model fallback.
- Danish and English interface.

## Architecture

React / TypeScript → FastAPI → BM25 Retrieval → Gemini AI

Contract documents are processed locally. Relevant contract
pages and user input are sent to Gemini for analysis.
Analysis history is stored in the browser.

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, i18next
- Backend: Python, FastAPI, Pydantic
- Retrieval: BM25, Danish stemming, PyPDF
- AI: Google Gemini
- Testing: Pytest

## Local Setup

Create a Python virtual environment and install dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Configure the API key:

```bash
cp .env.example .env
```

Add your Gemini API key to `.env`.

Start the backend:

```bash
uvicorn backend.main:app --reload
```

In a separate terminal, start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

## Testing

Backend:

```bash
python -m pytest
```

Frontend production build:

```bash
cd frontend
npm run build
```

## Limitations

- Based on historical contract documentation, not necessarily
  current contractual requirements.
- AI-generated assessments may contain inaccuracies.
- Retrieved sources and verified quotations do not guarantee
  correct legal interpretation.
- All findings require human review.
- Use public or synthetic data only. AI requests are processed
  by an external provider.

## Disclaimer

This is an independent demonstration prototype.
It is not affiliated with or endorsed by Movia.

## Author

Yehor Nechai
