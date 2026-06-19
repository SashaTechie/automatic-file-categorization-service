from transformers import pipeline

text_classifier = pipeline(
    task="zero-shot-classification",
    model="cointegrated/rubert-tiny-bilingual-nli",
    device=-1
)


def classify_text(text: str, candidate_labels: list[str]) -> dict:
    truncated_text = text[:2000]

    result = text_classifier(
        truncated_text,
        candidate_labels=candidate_labels,
        hypothesis_template="Этот текст относится к категории {}."
    )

    return {
        "predicted_label": result["labels"][0],
        "confidence": round(result["scores"][0], 4),
        "all_scores": {
            label: round(score, 4)
            for label, score in zip(result["labels"], result["scores"])
        }
    }