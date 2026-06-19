import os

os.environ["TOKENIZERS_PARALLELISM"] = "false"

import tempfile
import requests
from fastapi import FastAPI, HTTPException
from network.schemas import CategorizationRequest, CategorizationResponse, LevelResult
from classifiers.text_classifier import classify_text
from classifiers.image_classifier import classify_image

app = FastAPI(title="AI Categorization Service")


def download_file(url: str) -> str:
    response = requests.get(url, timeout=30)
    if response.status_code != 200:
        raise HTTPException(status_code=400,
                            detail=f"Не удалось скачать файл по URL. HTTP статус: {response.status_code}")

    content_type = response.headers.get('content-type', '')
    if 'text/html' in content_type:
        raise HTTPException(status_code=400,
                            detail="По URL вернулся HTML вместо файла. Возможно, Pre-signed URL истёк.")

    if len(response.content) == 0:
        raise HTTPException(status_code=400, detail="Скачанный файл пустой")

    temp_file = tempfile.NamedTemporaryFile(delete=False)
    temp_file.write(response.content)
    temp_file.close()

    return temp_file.name


def extract_text_from_pdf(file_path: str) -> str:
    try:
        from PyPDF2 import PdfReader
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Не удалось извлечь текст из PDF: {str(e)}")


def extract_text_from_docx(file_path: str) -> str:
    try:
        from docx import Document
        doc = Document(file_path)
        return "\n".join([paragraph.text for paragraph in doc.paragraphs])
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Не удалось извлечь текст из DOCX: {str(e)}")


def extract_text_from_txt(file_path: str) -> str:
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            return f.read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Не удалось прочитать TXT: {str(e)}")


def extract_content(file_path: str, mime_type: str) -> tuple:
    if mime_type.startswith("image/"):
        return ("image", file_path)
    elif mime_type == "application/pdf":
        return ("text", extract_text_from_pdf(file_path))
    elif mime_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        return ("text", extract_text_from_docx(file_path))
    elif mime_type == "text/plain":
        return ("text", extract_text_from_txt(file_path))
    else:
        raise HTTPException(status_code=400, detail=f"Неподдерживаемый MIME-тип: {mime_type}")


def classify_content(content_type: str, content, candidate_labels: list) -> dict:
    if content_type == "image":
        return classify_image(content, candidate_labels)
    else:
        return classify_text(content, candidate_labels)


@app.post("/categorize", response_model=CategorizationResponse)
async def categorize_file(request: CategorizationRequest):
    file_path = download_file(request.fileUrl)

    try:
        content_type, content = extract_content(file_path, request.mimeType)

        results = []
        current_parent = "root"

        for level in range(1, request.depth + 1):
            tags = request.tagsByLevel.get(current_parent, [])

            if not tags:
                break

            result = classify_content(content_type, content, tags)

            chosen_tag = result["predicted_label"]
            confidence = result["confidence"]

            results.append(LevelResult(level=level, tag=chosen_tag, confidence=confidence))

            current_parent = chosen_tag

        if not results:
            raise HTTPException(status_code=400, detail="Не удалось классифицировать файл: нет тегов для анализа")

        return CategorizationResponse(categories=results)

    finally:
        if os.path.exists(file_path):
            os.unlink(file_path)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)