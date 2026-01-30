from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "AI 法务系统后端"
    cors_allow_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
    data_file: str = "backend_data.json"

    # Optional: external LLM / Camel AI config (best effort)
    llm_provider: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None

    # OpenAI (multimodal + KG extraction)
    openai_api_key: str | None = None
    openai_base_url: str | None = None
    openai_vision_model: str = "gpt-4o-mini"
    openai_text_model: str = "gpt-4o-mini"
    openai_audio_model: str = "whisper-1"

    # Zhipu (GLM-4 text; optional vision model if you set it)
    zhipu_api_key: str | None = None
    zhipu_base_url: str = "https://open.bigmodel.cn/api/paas/v4"
    # 智谱支持的模型: glm-4-plus, glm-4-flash, glm-4-long, glm-4, glm-4-0520
    zhipu_text_model: str = "glm-4-flash"
    # If you have a Zhipu vision model, set it (e.g. glm-4v, glm-4v-plus). Otherwise images will degrade to placeholder.
    zhipu_vision_model: str | None = "glm-4v-flash"

    # Neo4j (optional; if not set, KG upsert will be skipped)
    neo4j_uri: str | None = None
    neo4j_user: str | None = None
    neo4j_password: str | None = None
    neo4j_database: str | None = None

    # JWT Authentication
    jwt_secret_key: str = "ai-legal-system-secret-key-change-in-production-2026"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 7

    # MySQL Database
    mysql_host: str = "localhost"
    mysql_port: int = 3306
    mysql_user: str = "root"
    mysql_password: str = ""
    mysql_database: str = "ai_legal_system"

    @property
    def mysql_url(self) -> str:
        """构建 MySQL 连接 URL"""
        return f"mysql+pymysql://{self.mysql_user}:{self.mysql_password}@{self.mysql_host}:{self.mysql_port}/{self.mysql_database}?charset=utf8mb4"


settings = Settings()

