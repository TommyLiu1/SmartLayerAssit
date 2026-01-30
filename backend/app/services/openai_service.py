from __future__ import annotations

import base64
import json
from dataclasses import dataclass
from io import BytesIO
from typing import Any

from ..core.config import settings


@dataclass
class OpenAIService:
    """
    OpenAI 适配层：
    - 图片：Vision 模型 -> 描述/关键信息抽取
    - 音频：Whisper -> 转写
    - 文本：用于知识图谱抽取（输出 nodes/edges JSON）
    """

    def enabled(self) -> bool:
        return bool(settings.openai_api_key)

    def _client(self):
        # Lazy import to keep backend runnable without openai installed.
        from openai import OpenAI  # type: ignore

        return OpenAI(api_key=settings.openai_api_key, base_url=settings.openai_base_url)

    def image_to_text(self, image_bytes: bytes, filename: str | None = None) -> str:
        client = self._client()
        b64 = base64.b64encode(image_bytes).decode("ascii")
        data_url = f"data:image/png;base64,{b64}"

        resp = client.chat.completions.create(
            model=settings.openai_vision_model,
            messages=[
                {
                    "role": "system",
                    "content": "你是企业法务助理。请从图片中提取对法务有用的关键信息，输出为简洁中文要点。",
                },
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": f"请分析该图片（文件名：{filename or 'unknown'}）。"},
                        {"type": "image_url", "image_url": {"url": data_url}},
                    ],
                },
            ],
            temperature=0.2,
        )
        return (resp.choices[0].message.content or "").strip()

    def audio_to_text(self, audio_bytes: bytes, filename: str | None = None, mime: str | None = None) -> str:
        client = self._client()
        bio = BytesIO(audio_bytes)
        bio.name = filename or "audio.webm"  # some libs use .name for content-type sniffing

        # openai-python supports file-like objects
        resp = client.audio.transcriptions.create(
            model=settings.openai_audio_model,
            file=bio,
        )
        # resp.text in many versions
        text = getattr(resp, "text", None)
        return (text or "").strip()

    def extract_knowledge_graph(self, text: str) -> dict[str, Any]:
        """
        用 OpenAI 输出严格 JSON：{nodes:[{id,label,properties}], edges:[{source,target,type,properties}]}
        """
        client = self._client()

        schema = {
            "name": "KnowledgeGraph",
            "schema": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "nodes": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "additionalProperties": False,
                            "properties": {
                                "id": {"type": "string"},
                                "label": {"type": "string"},
                                "properties": {"type": "object", "additionalProperties": True},
                            },
                            "required": ["id", "label", "properties"],
                        },
                    },
                    "edges": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "additionalProperties": False,
                            "properties": {
                                "source": {"type": "string"},
                                "target": {"type": "string"},
                                "type": {"type": "string"},
                                "properties": {"type": "object", "additionalProperties": True},
                            },
                            "required": ["source", "target", "type", "properties"],
                        },
                    },
                },
                "required": ["nodes", "edges"],
            },
        }

        # Best-effort: use response_format if supported by the model; otherwise fall back to plain JSON prompt.
        try:
            resp = client.chat.completions.create(
                model=settings.openai_text_model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "你是知识图谱抽取引擎。请从输入文本中抽取实体与关系，输出 JSON。"
                            "实体尽量包含：Company/Person/Contract/Case/Amount/Date/Clause 等。"
                            "id 必须是唯一字符串（可用 uuid 风格）。"
                        ),
                    },
                    {"role": "user", "content": text[:12000]},
                ],
                response_format={"type": "json_schema", "json_schema": schema},
                temperature=0.0,
            )
            content = resp.choices[0].message.content or "{}"
            return json.loads(content)
        except Exception:
            # fallback: ask for raw JSON
            resp = client.chat.completions.create(
                model=settings.openai_text_model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "请严格输出 JSON，且只输出 JSON，不要输出解释性文字。"
                            "格式：{\"nodes\":[{\"id\":\"...\",\"label\":\"...\",\"properties\":{}}],"
                            "\"edges\":[{\"source\":\"...\",\"target\":\"...\",\"type\":\"...\",\"properties\":{}}]}。"
                        ),
                    },
                    {"role": "user", "content": text[:12000]},
                ],
                temperature=0.0,
            )
            content = (resp.choices[0].message.content or "").strip()
            return json.loads(content or "{}")

    def chat_text(self, prompt: str) -> str:
        client = self._client()
        resp = client.chat.completions.create(
            model=settings.openai_text_model,
            messages=[
                {"role": "system", "content": "你是企业法务助手，请用简洁中文回答。"},
                {"role": "user", "content": prompt},
            ],
            temperature=0.2,
        )
        return (resp.choices[0].message.content or "").strip()
