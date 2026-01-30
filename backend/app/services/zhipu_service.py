from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any

import httpx

from ..core.config import settings


@dataclass
class ZhipuService:
    """
    智谱 OpenAI-compat 调用（chat/completions）。
    文档显示：GLM-4.7 为文本模型；若要图像理解请配置 zhipu_vision_model（glm-4v 系列）。
    """

    def enabled(self) -> bool:
        return bool(settings.zhipu_api_key)

    def _headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {settings.zhipu_api_key}",
            "Content-Type": "application/json",
        }

    def _post(self, path: str, payload: dict[str, Any]) -> dict[str, Any]:
        url = settings.zhipu_base_url.rstrip("/") + path
        with httpx.Client(timeout=60) as client:
            resp = client.post(url, headers=self._headers(), json=payload)
            resp.raise_for_status()
            return resp.json()

    def chat_text(self, prompt: str, model: str | None = None) -> str:
        data = self._post(
            "/chat/completions",
            {
                "model": model or settings.zhipu_text_model,
                "messages": [
                    {"role": "system", "content": "你是企业法务助手，请用简洁中文回答。"},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.2,
            },
        )
        return (data.get("choices", [{}])[0].get("message", {}) or {}).get("content", "") or ""

    def extract_knowledge_graph(self, text: str) -> dict[str, Any]:
        """
        让 GLM-4.7 输出严格 JSON：{nodes:[{id,label,properties}], edges:[{source,target,type,properties}]}
        说明：智谱端不一定支持 response_format/json_schema，因此使用“仅输出 JSON”的强约束提示。
        """
        prompt = (
            "请从以下文本抽取知识图谱，严格只输出 JSON（不要 Markdown、不要解释）。\n"
            "JSON 格式："
            "{\"nodes\":[{\"id\":\"...\",\"label\":\"Company|Person|Contract|Case|Amount|Date|Clause|Document|Entity\","
            "\"properties\":{}}],"
            "\"edges\":[{\"source\":\"...\",\"target\":\"...\",\"type\":\"MENTIONS|OWES|SIGNED|RELATED_TO|HAS_AMOUNT|HAS_DATE|HAS_CLAUSE\","
            "\"properties\":{}}]}。\n"
            "要求：id 必须唯一字符串；properties 至少包含 name（如适用）。\n\n"
            f"文本：\n{text[:12000]}"
        )

        content = self.chat_text(prompt, model=settings.zhipu_text_model).strip()
        # 容错：去掉可能的代码块包裹
        if content.startswith("```"):
            content = content.strip("`").strip()
        try:
            return json.loads(content)
        except Exception:
            # 最小兜底
            return {"nodes": [], "edges": []}

