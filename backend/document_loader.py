from pathlib import Path
from pypdf import PdfReader


# Configure the documents directory
DOCUMENTS_DIR = Path(__file__).resolve().parents[1] / "documents"


# Extract text and metadata from PDF documents
def load_documents():
    documents = []

    for file in sorted(DOCUMENTS_DIR.glob("*.pdf")):
        reader = PdfReader(file)

        for page_number, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""

            if text.strip():
                documents.append({
                    "source": file.name,
                    "page": page_number,
                    "text": text.strip()
                })

    return documents


# Test document extraction
if __name__ == "__main__":
    documents = load_documents()

    print(f"Extracted pages: {len(documents)}")

    if documents:
        print(documents[0])