import os

os.environ["TOKENIZERS_PARALLELISM"] = "false"

from transformers import pipeline
from PIL import Image

image_classifier = pipeline(
    task="zero-shot-image-classification",
    model="BAAI/AltCLIP-m9",
    device=-1
)


def classify_image(image_path: str, candidate_labels: list[str]) -> dict:
    image = Image.open(image_path).convert("RGB")

    result = image_classifier(
        image,
        candidate_labels=candidate_labels
    )

    return {
        "predicted_label": result[0]["label"],
        "confidence": round(result[0]["score"], 4),
        "all_scores": {item["label"]: round(item["score"], 4) for item in result}
    }