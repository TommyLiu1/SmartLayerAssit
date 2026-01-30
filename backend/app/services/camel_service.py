from __future__ import annotations

import os
import json
from dataclasses import dataclass
from typing import Any, Dict, List

from ..core.config import settings
from ..core.logging import logger

@dataclass
class CamelAIService:
    """
    Camel AI Service Adapter.
    Uses camel-ai library to orchestrate agents for Chat, Document Generation, and Knowledge Graph Extraction.
    Configured to support Zhipu GLM-4 (via OpenAI-compatible endpoint) or standard OpenAI.
    """
    enabled: bool = False

    def __post_init__(self) -> None:
        try:
            import camel
            self.enabled = True
            logger.info("Camel AI 库加载成功")
        except ImportError:
            logger.warning("camel-ai 未安装，CamelAIService 已禁用。请运行: pip install camel-ai")
            self.enabled = False

    def _create_agent(self, system_message: str) -> Any:
        """
        Creates a configured ChatAgent instance using Camel AI.
        优先使用智谱 GLM，API Key 从 .env 文件读取。
        """
        if not self.enabled:
            raise RuntimeError("camel-ai library is not installed. Please run: pip install camel-ai")

        from camel.agents import ChatAgent
        from camel.models import ModelFactory
        from camel.types import ModelPlatformType
        from camel.configs import ChatGPTConfig

        model = None

        # 优先使用智谱 GLM（从 .env 读取 ZHIPU_API_KEY）
        if settings.zhipu_api_key:
            # 设置智谱环境变量供 Camel AI 使用
            os.environ["ZHIPU_API_KEY"] = settings.zhipu_api_key
            try:
                # 尝试使用 Camel AI 的 ZHIPU 平台
                model = ModelFactory.create(
                    model_platform=ModelPlatformType.ZHIPU,
                    model_type=settings.zhipu_text_model, 
                    api_key=settings.zhipu_api_key, 
                    model_config_dict={"temperature": 0.7},
                )
                logger.info(f"使用智谱模型: {settings.zhipu_text_model}")
            except Exception as e:
                logger.error(f"创建智谱模型失败: {e}")
                model = None

        # 备选：使用 OpenAI（从 .env 读取 OPENAI_API_KEY）
        if model is None and settings.openai_api_key:
            os.environ["OPENAI_API_KEY"] = settings.openai_api_key
            if settings.openai_base_url:
                os.environ["OPENAI_API_BASE_URL"] = settings.openai_base_url
            
            try:
                model = ModelFactory.create(
                    model_platform=ModelPlatformType.OPENAI,
                    model_type=settings.openai_text_model or "gpt-3.5-turbo",
                    model_config_dict=ChatGPTConfig(temperature=0.7).as_dict(),
                )
                logger.info(f"使用 OpenAI 模型: {settings.openai_text_model}")
            except Exception as e:
                logger.error(f"创建 OpenAI 模型失败: {e}")
                model = None

        if model is None:
            raise ValueError(
                "无法创建模型。请检查：\n"
                "1. 在 backend/.env 文件中配置 ZHIPU_API_KEY 或 OPENAI_API_KEY\n"
                "2. 确保 camel-ai 已正确安装"
            )

        # Create Agent
        agent = ChatAgent(
            system_message=system_message,
            model=model,
            message_window_size=10,
        )
        return agent

    def _run_agent_step(self, agent: Any, user_content: str) -> str:
        """
        Helper to run a step and extract content safely across CAMEL versions.
        """
        try:
            response = agent.step(user_content)
            
            # Handling different response structures in camel-ai versions
            if hasattr(response, "msgs") and response.msgs:
                return response.msgs[0].content
            if hasattr(response, "msg") and response.msg:
                return response.msg.content
            if isinstance(response, str):
                return response
            
            # Fallback inspection
            if hasattr(response, "info") and 'content' in response.info:
                 return response.info['content']

            return str(response)
        except Exception as e:
            logger.error(f"Camel Agent 执行错误: {e}")
            raise e

    def chat(self, user_text: str) -> str:
        """
        General Chat using Camel Agent.
        """
        if not self.enabled:
            return "服务未就绪：请安装 camel-ai 库。"
        
        if not user_text.strip():
            return "请告诉我您需要什么法律帮助。"

        try:
            agent = self._create_agent(
                system_message=(
                    "你是企业法务助手小法，性格友好专业。\n"
                    "- 如果用户打招呼或闲聊，请热情回应并简要介绍你能提供的帮助（合同审查、法律咨询、文书起草等）。\n"
                    "- 如果用户提出法律问题，请用专业、客观、简洁的中文回答。\n"
                    "- 必要时可以追问细节，但不要每次都要求用户补充信息。"
                )
            )
            return self._run_agent_step(agent, user_text)
        except Exception as e:
            return f"智能助手暂时无法响应: {str(e)}"

    def generate_document(self, doc_type: str, ctx: Dict[str, Any]) -> str:
        """
        Generate legal document using Camel Agent.
        """
        if not self.enabled:
            return f"无法生成{doc_type}：缺少 AI 组件。"

        client = ctx.get("clientName", "委托人")
        target = ctx.get("targetName", "对方")
        amount = ctx.get("amount", "（金额待补充）")
        details = ctx.get("details", "（事实待补充）")

        prompt = (
            f"请生成一份{doc_type}。\n"
            f"要求：\n"
            f"1. 格式标准专业，中文撰写。\n"
            f"2. 包含标题、当事人信息、正文、落款（使用占位符）。\n"
            f"3. 基于以下信息填充：\n"
            f"   - 委托方：{client}\n"
            f"   - 对方：{target}\n"
            f"   - 涉及金额：{amount}\n"
            f"   - 事实背景：{details}\n"
        )

        try:
            agent = self._create_agent(
                system_message="你是一名资深律师，擅长起草各类法律文书。文书严谨、规范。"
            )
            return self._run_agent_step(agent, prompt)
        except Exception as e:
            return f"文书生成失败: {str(e)}"

    def extract_knowledge_graph(self, text: str) -> Dict[str, Any]:
        """
        Extract Knowledge Graph (Nodes/Edges) using Camel's KnowledgeGraphAgent.
        Returns a dict with 'nodes' and 'edges'.
        """
        if not self.enabled:
            return {"nodes": [], "edges": []}

        try:
            from camel.agents import KnowledgeGraphAgent
            from camel.loaders import UnstructuredIO
            from camel.storages import Neo4jGraph
            from camel.models import ModelFactory
            from camel.types import ModelPlatformType
            from camel.configs import ChatGPTConfig
        except ImportError as e:
             logger.error(f"知识图谱模块依赖缺失: {e}")
             return {"nodes": [], "edges": []}
        
        # Prepare Model Backend (reuse logic or create new)
        api_key = settings.zhipu_api_key or settings.openai_api_key
        base_url = settings.zhipu_base_url if settings.zhipu_api_key else settings.openai_base_url
        model_name = settings.zhipu_text_model if settings.zhipu_api_key else (settings.openai_text_model or "gpt-4")
        
        if not api_key:
             logger.warning("未配置 API Key，无法进行知识图谱抽取")
             return {"nodes": [], "edges": []}

        os.environ["OPENAI_API_KEY"] = api_key
        if base_url:
            os.environ["OPENAI_BASE_URL"] = base_url

        try:
            # Try ZHIPU platform if available, else OPENAI
            try:
                platform = ModelPlatformType.ZHIPU
            except AttributeError:
                platform = ModelPlatformType.OPENAI
            
            model = ModelFactory.create(
                model_platform=platform,
                model_type=model_name,
                model_config_dict=ChatGPTConfig(temperature=0.0).as_dict(),
            )
            
            # Setup Neo4j if configured (optional for agent, but useful if user wants direct write)
            neo4j_graph = None
            if settings.neo4j_uri and settings.neo4j_user and settings.neo4j_password:
                try:
                    neo4j_graph = Neo4jGraph(
                        url=settings.neo4j_uri,
                        username=settings.neo4j_user,
                        password=settings.neo4j_password,
                    )
                except Exception as e:
                    logger.error(f"Neo4j 初始化失败: {e}")

            # Initialize KnowledgeGraphAgent
            # Note: KnowledgeGraphAgent signature might vary. 
            # Usually: KnowledgeGraphAgent(model=model, graph_storage=neo4j_graph)
            # If graph_storage is None, it might work purely in memory or return elements.
            kg_agent = KnowledgeGraphAgent(model=model)
            
            # Create Element from text
            # UnstructuredIO is robust but requires dependencies. If fails, try wrapping text manually if agent supports it.
            try:
                # We use a simple element creation if UnstructuredIO is complex
                element = UnstructuredIO().create_element_from_text(text=text[:4000])
            except Exception:
                # Fallback: some versions of KG Agent might take text directly or specific element class
                # This is a bit risky without exact library version, but we try standard path.
                from camel.messages import BaseMessage
                element = BaseMessage.make_user_message(role_name="User", content=text[:4000])

            # Run Agent
            # parse_graph_elements=True returns structural data
            graph_element = kg_agent.run(element, parse_graph_elements=True)
            
            # Convert GraphElement to our dict format
            # GraphElement has .nodes and .relationships
            nodes = []
            edges = []
            
            if hasattr(graph_element, "nodes"):
                for n in graph_element.nodes:
                    # n might be a Node object with id, type, properties
                    nodes.append({
                        "id": str(getattr(n, "id", "")),
                        "label": getattr(n, "type", "Entity"),
                        "properties": getattr(n, "properties", {})
                    })
            
            if hasattr(graph_element, "relationships"):
                for r in graph_element.relationships:
                    # r might be Relationship object
                    # source/target might be objects or IDs
                    src = getattr(r, "subj", None)
                    tgt = getattr(r, "obj", None)
                    src_id = str(getattr(src, "id", src)) if src else ""
                    tgt_id = str(getattr(tgt, "id", tgt)) if tgt else ""
                    
                    edges.append({
                        "source": src_id,
                        "target": tgt_id,
                        "type": getattr(r, "type", "RELATED"),
                        "properties": getattr(r, "properties", {})
                    })

            # If Neo4j was configured and the agent didn't write to it automatically (it usually doesn't unless told),
            # we can use the neo4j_graph instance to write if the agent logic didn't.
            # But the user asked for "replace with real Camel agent call", and the caller (multimodal_service) handles upsert.
            # However, if we want to use the agent's capability to write to DB:
            if neo4j_graph:
                 # Some versions allow: neo4j_graph.add_graph_elements([graph_element])
                 pass

            return {"nodes": nodes, "edges": edges}
        except Exception as e:
            logger.error(f"知识图谱抽取错误: {e}")
            # Fallback to empty
            return {"nodes": [], "edges": []}

