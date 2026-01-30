from __future__ import annotations

import json
import re
from dataclasses import dataclass
from datetime import date
from uuid import uuid4

from ..core.logging import logger

# Note: Do NOT import from deps here to avoid circular import


@dataclass
class MiroFishService:
    """
    MiroFish 舆情引擎适配层。
    集成 GitHub (https://github.com/666ghj/MiroFish) 核心思想：
    使用 Agent 模拟群体智能，进行舆情预测与分析。
    """

    def sentiment(self, company_name: str):
        """
        获取舆情分析数据。
        优先使用 Camel AI Agent 进行模拟分析，失败则降级为启发式 Mock。
        """
        # Import inside function to avoid circular import
        from ..deps import get_camel
        
        logger.info(f"开始舆情分析: {company_name}")
        
        # 尝试使用 Agent 进行深度模拟
        try:
            camel = get_camel()
            if camel.enabled:
                result = self._analyze_with_agent(camel, company_name)
                logger.info(f"舆情分析完成（Agent 模式）: {company_name}")
                return result
        except Exception as e:
            logger.warning(f"MiroFish Agent 分析失败，降级为启发式模式: {e}")
        
        # Fallback: Simple heuristic
        logger.debug(f"使用启发式舆情分析: {company_name}")
        return self._heuristic_mock(company_name)

    def _analyze_with_agent(self, camel, company_name: str):
        """
        使用 Camel Agent 模拟 MiroFish 舆情分析流程。
        """
        today = date.today().isoformat()
        prompt = (
            f"作为 MiroFish 舆情分析引擎 (Swarm Intelligence Engine)，请对目标企业“{company_name}”进行舆情仿真分析。\n"
            f"请基于你的行业知识库，模拟该企业可能面临的近期舆情环境（假设当前日期为 {today}）。\n\n"
            f"任务要求：\n"
            f"1. 模拟 4 个维度的情感分布：新闻报道、社交媒体、行业评价、客户反馈。\n"
            f"2. 生成 3-5 条关键舆情新闻（需包含正负面）。\n"
            f"3. 仅输出标准 JSON 格式，结构如下：\n"
            f"{{\n"
            f"  'sentiment_data': [{{'source': '新闻报道', 'positive': int, 'negative': int, 'neutral': int}}, ...],\n"
            f"  'recent_news': [{{'title': '...', 'source': '...', 'date': 'YYYY-MM-DD', 'sentiment': 'positive/negative/neutral'}}, ...]\n"
            f"}}\n"
            f"注意：数字之和应合理；不要包含 Markdown 代码块标记。"
        )

        response = camel.chat(prompt)
        
        # Clean and parse JSON
        cleaned_text = response.replace("```json", "").replace("```", "").strip()
        data = json.loads(cleaned_text)
        
        # Validate and format data
        sentiment_data = data.get("sentiment_data", [])
        recent_news = data.get("recent_news", [])
        
        # Add IDs to news if missing
        for news in recent_news:
            if "id" not in news:
                news["id"] = uuid4().hex
                
        return sentiment_data, recent_news

    def _heuristic_mock(self, company_name: str):
        """
        原有启发式 Mock 逻辑 (Fallback)
        """
        n = max(len(company_name), 1)
        base_pos = 20 + (n % 10)
        base_neg = 5 + (n % 7)
        base_neu = 10 + (n % 5)

        sentiment_data = [
            {"source": "新闻报道", "positive": base_pos + 15, "negative": base_neg, "neutral": base_neu},
            {"source": "社交媒体", "positive": base_pos + 8, "negative": base_neg + 7, "neutral": base_neu + 5},
            {"source": "行业评价", "positive": base_pos, "negative": max(base_neg - 2, 1), "neutral": base_neu - 2},
            {"source": "客户反馈", "positive": base_pos + 22, "negative": base_neg + 3, "neutral": base_neu + 2},
        ]

        today = date.today().isoformat()
        recent_news = [
            {
                "id": uuid4().hex,
                "title": f"{company_name} 获得新一轮融资，估值提升",
                "sentiment": "positive",
                "source": "行业快讯",
                "date": today,
            },
            {
                "id": uuid4().hex,
                "title": f"{company_name} 发布新产品，市场反馈积极",
                "sentiment": "positive",
                "source": "科技日报",
                "date": today,
            },
            {
                "id": uuid4().hex,
                "title": f"{company_name} 因宣传合规问题被提醒整改",
                "sentiment": "negative",
                "source": "财经网",
                "date": today,
            },
        ]

        return sentiment_data, recent_news
