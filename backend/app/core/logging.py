"""
企业级日志配置模块 - 基于 Loguru

功能特性：
- 彩色控制台输出
- 文件轮转日志（按大小/时间）
- 结构化 JSON 日志（可选）
- 请求追踪 ID
- 性能监控日志
- 错误堆栈追踪
"""

from __future__ import annotations

import sys
import os
from pathlib import Path
from datetime import datetime
from typing import Any
from contextvars import ContextVar

from loguru import logger

# 请求追踪 ID 上下文变量
request_id_ctx: ContextVar[str] = ContextVar("request_id", default="-")

# 日志目录
LOG_DIR = Path("logs")
LOG_DIR.mkdir(exist_ok=True)


def get_request_id() -> str:
    """获取当前请求的追踪 ID"""
    return request_id_ctx.get()


def set_request_id(request_id: str) -> None:
    """设置当前请求的追踪 ID"""
    request_id_ctx.set(request_id)


def format_record(record: dict) -> str:
    """自定义日志格式"""
    request_id = get_request_id()
    
    # 基础格式
    format_str = (
        "<green>{time:YYYY-MM-DD HH:mm:ss.SSS}</green> | "
        "<level>{level: <8}</level> | "
        f"<cyan>{{extra[request_id]}}</cyan> | "
        "<blue>{name}</blue>:<blue>{function}</blue>:<blue>{line}</blue> | "
        "<level>{message}</level>"
    )
    
    # 添加请求 ID
    record["extra"]["request_id"] = request_id
    
    # 如果有异常，添加异常信息
    if record["exception"]:
        format_str += "\n{exception}"
    
    return format_str + "\n"


def json_format(record: dict) -> str:
    """JSON 格式化（用于生产环境日志收集）"""
    import json
    
    log_entry = {
        "timestamp": record["time"].strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z",
        "level": record["level"].name,
        "request_id": get_request_id(),
        "logger": record["name"],
        "function": record["function"],
        "line": record["line"],
        "message": record["message"],
    }
    
    # 添加额外字段
    if record.get("extra"):
        for key, value in record["extra"].items():
            if key != "request_id":
                log_entry[key] = value
    
    # 添加异常信息
    if record["exception"]:
        log_entry["exception"] = {
            "type": record["exception"].type.__name__ if record["exception"].type else None,
            "value": str(record["exception"].value) if record["exception"].value else None,
            "traceback": record["exception"].traceback if record["exception"].traceback else None,
        }
    
    return json.dumps(log_entry, ensure_ascii=False, default=str) + "\n"


def setup_logging(
    level: str = "INFO",
    json_logs: bool = False,
    log_to_file: bool = True,
) -> None:
    """
    配置日志系统
    
    Args:
        level: 日志级别 (DEBUG, INFO, WARNING, ERROR, CRITICAL)
        json_logs: 是否使用 JSON 格式（生产环境推荐）
        log_to_file: 是否写入文件
    """
    # 移除默认处理器
    logger.remove()
    
    # 控制台输出
    if json_logs:
        logger.add(
            sys.stdout,
            format=json_format,
            level=level,
            colorize=False,
        )
    else:
        logger.add(
            sys.stdout,
            format=format_record,
            level=level,
            colorize=True,
        )
    
    # 文件日志
    if log_to_file:
        # 常规日志文件（按天轮转，保留 30 天）
        logger.add(
            LOG_DIR / "app_{time:YYYY-MM-DD}.log",
            format=format_record if not json_logs else json_format,
            level=level,
            rotation="00:00",  # 每天午夜轮转
            retention="30 days",
            compression="gz",
            encoding="utf-8",
        )
        
        # 错误日志文件（单独记录 ERROR 及以上级别）
        logger.add(
            LOG_DIR / "error_{time:YYYY-MM-DD}.log",
            format=format_record if not json_logs else json_format,
            level="ERROR",
            rotation="00:00",
            retention="90 days",
            compression="gz",
            encoding="utf-8",
        )
        
        # 性能日志文件（记录慢请求）
        logger.add(
            LOG_DIR / "performance_{time:YYYY-MM-DD}.log",
            format=format_record if not json_logs else json_format,
            level="INFO",
            rotation="00:00",
            retention="14 days",
            compression="gz",
            encoding="utf-8",
            filter=lambda record: record["extra"].get("performance", False),
        )
    
    logger.info("日志系统初始化完成", level=level, json_logs=json_logs, log_to_file=log_to_file)


def log_performance(
    operation: str,
    duration_ms: float,
    **kwargs: Any,
) -> None:
    """
    记录性能日志
    
    Args:
        operation: 操作名称
        duration_ms: 耗时（毫秒）
        **kwargs: 额外参数
    """
    level = "WARNING" if duration_ms > 1000 else "INFO"
    logger.bind(performance=True).log(
        level,
        f"[PERF] {operation} 耗时 {duration_ms:.2f}ms",
        **kwargs,
    )


# 导出
__all__ = [
    "logger",
    "setup_logging",
    "get_request_id",
    "set_request_id",
    "log_performance",
]
