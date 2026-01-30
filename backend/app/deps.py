from __future__ import annotations

from functools import lru_cache

from .core.config import settings
from .services.camel_service import CamelAIService
from .services.mirofish_service import MiroFishService
from .services.neo4j_service import Neo4jService
from .services.multimodal_service import MultimodalService
from .services.openai_service import OpenAIService
from .services.zhipu_service import ZhipuService
from .store import DataStore


@lru_cache(maxsize=1)
def get_store() -> DataStore:
    # Store file is relative to backend working directory; keep simple.
    return DataStore.load_or_init(settings.data_file)


@lru_cache(maxsize=1)
def get_camel() -> CamelAIService:
    return CamelAIService()


@lru_cache(maxsize=1)
def get_mirofish() -> MiroFishService:
    return MiroFishService()


@lru_cache(maxsize=1)
def get_neo4j() -> Neo4jService:
    return Neo4jService()


@lru_cache(maxsize=1)
def get_multimodal() -> MultimodalService:
    return MultimodalService()


@lru_cache(maxsize=1)
def get_openai() -> OpenAIService:
    return OpenAIService()


@lru_cache(maxsize=1)
def get_zhipu() -> ZhipuService:
    return ZhipuService()

