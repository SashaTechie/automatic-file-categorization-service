from pydantic import BaseModel, Field
from typing import Dict, List, Optional

class CategorizationRequest(BaseModel):
    fileUrl: str = Field(..., description="Pre-signed URL для скачивания файла")
    mimeType: str = Field(..., description="MIME-тип файла")
    depth: int = Field(..., ge=1, le=5, description="Глубина категоризации (1-5)")
    tagsByLevel: Dict[str, List[str]] = Field(..., description="Теги по уровням. Ключ 'root' = 1 уровень, далее ключи = теги предыдущего уровня")

class LevelResult(BaseModel):
    level: int
    tag: str
    confidence: float = Field(..., ge=0.0, le=1.0)

class CategorizationResponse(BaseModel):
    categories: List[LevelResult]