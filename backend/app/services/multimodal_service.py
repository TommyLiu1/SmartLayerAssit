from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional

from fastapi import UploadFile

# Note: Do NOT import from deps at module level to avoid circular import
from ..core.config import settings
from ..core.logging import logger


@dataclass
class MultimodalService:
    """
    多模态解析适配层：
    - 真实实现：可接入多模态大模型（图像理解/ASR/文档OCR/表格提取）
    - 当前实现：尽最大努力从文本类文件读取，其余类型生成占位描述，保证端到端可联调
    """

    max_text_chars: int = 20000

    async def extract_text(self, content: Optional[str], files: List[UploadFile]) -> str:
        logger.debug(f"开始多模态提取，文件数量: {len(files)}")
        # Import inside function to avoid circular import
        from ..deps import get_openai, get_zhipu
        
        parts: List[str] = []
        if content and content.strip():
            parts.append(content.strip())

        zhipu = get_zhipu()
        openai = get_openai()

        for f in files or []:
            filename = f.filename or "unknown"
            mime = f.content_type or "application/octet-stream"

            if mime.startswith("text/") or filename.lower().endswith(".txt"):
                raw = await f.read()
                try:
                    text = raw.decode("utf-8", errors="ignore")
                except Exception:
                    text = str(raw[:2000])
                parts.append(f"【文本文件】{filename}\n{text}")
                continue

            if mime.startswith("image/"):
                raw = await f.read()
                # GLM-4.7 本身不支持视觉；如果你配置了智谱视觉模型，可在这里扩展。
                if zhipu.enabled() and settings.zhipu_vision_model:
                    parts.append(f"【图片】{filename}（{mime}）\n（已配置智谱视觉模型，但当前未实现 vision 调用，按需可补齐）")
                elif openai.enabled():
                    try:
                        txt = await _to_thread(openai.image_to_text, raw, filename)
                        parts.append(f"【图片】{filename}（{mime}）\n{txt}")
                    except Exception:
                        parts.append(f"【图片】{filename}（{mime}）\n（视觉解析失败，已降级）")
                else:
                    parts.append(f"【图片】{filename}（{mime}）\n（未配置视觉模型 Key，已降级）")
                continue

            if mime.startswith("audio/"):
                raw = await f.read()
                # 目前使用 OpenAI Whisper 做转写；若你们有智谱/自建 ASR，可在此替换
                if openai.enabled():
                    try:
                        txt = await _to_thread(openai.audio_to_text, raw, filename, mime)
                        parts.append(f"【音频】{filename}（{mime}）\n{txt}")
                    except Exception:
                        parts.append(f"【音频】{filename}（{mime}）\n（ASR 失败，已降级）")
                else:
                    parts.append(f"【音频】{filename}（{mime}）\n（未配置 ASR Key，已降级）")
                continue

            # Documents (pdf/doc/docx etc.)
            parts.append(f"【文件】{filename}（{mime}）\n（待接入文档解析：PDF/DOCX/OCR）")
            await f.read()

        combined = "\n\n".join(parts).strip()
        if len(combined) > self.max_text_chars:
            combined = combined[: self.max_text_chars] + "\n\n（已截断）"
        return combined


async def _to_thread(fn, *args, **kwargs):
    import asyncio

    return await asyncio.to_thread(fn, *args, **kwargs)

