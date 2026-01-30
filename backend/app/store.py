from __future__ import annotations

import threading
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import Any
from uuid import uuid4

import orjson


def _now_date_str() -> str:
    return date.today().isoformat()


def _now_dt_iso() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


def _new_id() -> str:
    return uuid4().hex


@dataclass
class DataStore:
    file_path: Path
    _lock: threading.Lock
    data: dict[str, Any]

    @classmethod
    def load_or_init(cls, file_path: str) -> "DataStore":
        path = Path(file_path).resolve()
        lock = threading.Lock()
        if path.exists():
            raw = path.read_bytes()
            data = orjson.loads(raw) if raw else {}
        else:
            data = {}
        store = cls(file_path=path, _lock=lock, data=data)
        store._ensure_seed()
        store._persist()
        return store

    def _persist(self) -> None:
        with self._lock:
            self.file_path.write_bytes(orjson.dumps(self.data, option=orjson.OPT_INDENT_2))

    def _ensure_seed(self) -> None:
        if self.data.get("_seeded"):
            return

        # Seed: cases (copied from frontend mock; IDs changed to UUIDs for realism)
        cases = [
            {
                "id": _new_id(),
                "caseNumber": "2024-001",
                "title": "甲公司技术服务合同纠纷",
                "client": "甲公司",
                "type": "合同纠纷",
                "status": "in-progress",
                "priority": "high",
                "lawyer": "张律师",
                "createdAt": "2024-01-10",
                "updatedAt": "2024-01-18",
                "deadline": "2024-02-15",
                "amount": "100万元",
                "description": "因技术服务协议履行问题产生纠纷，对方拖欠服务费用。",
                "progress": 65,
            },
            {
                "id": _new_id(),
                "caseNumber": "2024-002",
                "title": "XX公司劳动争议仲裁",
                "client": "XX公司",
                "type": "劳动争议",
                "status": "waiting",
                "priority": "medium",
                "lawyer": "李律师",
                "createdAt": "2024-01-12",
                "updatedAt": "2024-01-17",
                "deadline": "2024-01-25",
                "amount": "8万元",
                "description": "员工主张加班费及经济补偿金，已提交仲裁申请。",
                "progress": 40,
            },
            {
                "id": _new_id(),
                "caseNumber": "2024-003",
                "title": "YY科技知识产权侵权案",
                "client": "YY科技",
                "type": "知识产权",
                "status": "in-progress",
                "priority": "urgent",
                "lawyer": "王律师",
                "createdAt": "2024-01-05",
                "updatedAt": "2024-01-18",
                "deadline": "2024-01-22",
                "amount": "200万元",
                "description": "竞争对手侵犯我方专利，已立案，准备开庭。",
                "progress": 80,
            },
            {
                "id": _new_id(),
                "caseNumber": "2024-004",
                "title": "ZZ贸易货款追讨",
                "client": "ZZ贸易",
                "type": "合同纠纷",
                "status": "pending",
                "priority": "low",
                "lawyer": "陈律师",
                "createdAt": "2024-01-15",
                "updatedAt": "2024-01-15",
                "amount": "30万元",
                "description": "客户拖欠货款，准备发律师函。",
                "progress": 10,
            },
        ]

        # Seed related data keyed by caseId
        activities_by_case: dict[str, list[dict[str, Any]]] = {}
        documents_by_case: dict[str, list[dict[str, Any]]] = {}
        for c in cases:
            activities_by_case[c["id"]] = [
                {"id": _new_id(), "type": "comment", "user": "张律师", "content": "已与客户沟通，确认诉讼方案", "time": "2小时前"},
                {"id": _new_id(), "type": "file", "user": "李助理", "content": "上传证据材料 3 份", "time": "5小时前"},
                {"id": _new_id(), "type": "status", "user": "系统", "content": "案件状态更新为\"进行中\"", "time": "昨天"},
                {"id": _new_id(), "type": "milestone", "user": "张律师", "content": "完成起诉状撰写", "time": "2天前"},
            ]
            documents_by_case[c["id"]] = [
                {"id": _new_id(), "name": "起诉状.docx", "type": "法律文书", "size": "125 KB", "date": "2024-01-18"},
                {"id": _new_id(), "name": "证据清单.xlsx", "type": "证据材料", "size": "89 KB", "date": "2024-01-17"},
                {"id": _new_id(), "name": "合同扫描件.pdf", "type": "证据材料", "size": "2.3 MB", "date": "2024-01-15"},
            ]

        templates = [
            {"id": "tpl-1", "name": "律师函模板", "category": "催告函件", "description": "用于债务催收、合同履行催告等场景", "downloads": 1245, "rating": 4.8, "tags": ["合同", "催告"]},
            {"id": "tpl-2", "name": "技术服务合同", "category": "合同协议", "description": "软件开发、技术咨询等服务合同模板", "downloads": 892, "rating": 4.9, "tags": ["合同", "技术"]},
            {"id": "tpl-3", "name": "民事起诉状", "category": "诉讼文书", "description": "民事诉讼起诉状标准模板", "downloads": 2103, "rating": 4.7, "tags": ["诉讼", "民事"]},
            {"id": "tpl-4", "name": "劳动合同", "category": "合同协议", "description": "符合劳动法规定的标准劳动合同", "downloads": 1567, "rating": 4.6, "tags": ["劳动", "合同"]},
            {"id": "tpl-5", "name": "保密协议", "category": "合同协议", "description": "员工/合作方保密协议模板", "downloads": 978, "rating": 4.5, "tags": ["保密", "合同"]},
            {"id": "tpl-6", "name": "股权转让协议", "category": "合同协议", "description": "公司股权转让标准协议模板", "downloads": 654, "rating": 4.8, "tags": ["股权", "公司"]},
        ]

        my_documents = [
            {"id": _new_id(), "name": "甲公司技术服务合同.docx", "folder": "合同协议", "size": "125 KB", "date": "2024-01-18", "type": "docx"},
            {"id": _new_id(), "name": "XX公司律师函.pdf", "folder": "催告函件", "size": "89 KB", "date": "2024-01-17", "type": "pdf"},
            {"id": _new_id(), "name": "YY科技起诉状.docx", "folder": "诉讼文书", "size": "156 KB", "date": "2024-01-15", "type": "docx"},
            {"id": _new_id(), "name": "保密协议模板.docx", "folder": "合同协议", "size": "98 KB", "date": "2024-01-12", "type": "docx"},
        ]

        knowledge = [
            {"id": "kb-1", "title": "律师函的基本构成要件", "category": "文书写作", "summary": "包括：收件人信息、委托人身份、事实陈述、法律依据、主张要求、落款等。", "tags": ["律师函", "基础"]},
            {"id": "kb-2", "title": "《民法典》第509条详解", "category": "法律法规", "summary": "当事人应当按照约定全面履行自己的义务。合同履行的核心原则。", "tags": ["民法典", "合同"]},
            {"id": "kb-3", "title": "违约金主张的实务要点", "category": "实务技巧", "summary": "违约金的约定方式、计算方法、调整标准及相关判例分析。", "tags": ["违约", "实务"]},
        ]

        notifications = [
            {"id": _new_id(), "type": "urgent", "title": "案件开庭提醒", "message": "案件 2024-003 将于明日上午9:00开庭", "time": "5分钟前", "read": False},
            {"id": _new_id(), "type": "info", "title": "文档审核完成", "message": "AI 已完成\"甲公司合同\"的审核，发现3处风险点", "time": "1小时前", "read": False},
            {"id": _new_id(), "type": "warning", "title": "截止日期临近", "message": "案件 2024-001 将于3天后到期", "time": "3小时前", "read": False},
            {"id": _new_id(), "type": "success", "title": "客户回复", "message": "甲公司已确认诉讼方案", "time": "昨天", "read": True},
            {"id": _new_id(), "type": "info", "title": "系统更新", "message": "AI 法务系统已升级到 v2.1", "time": "2天前", "read": True},
        ]

        self.data = {
            "_seeded": True,
            "_seededAt": _now_dt_iso(),
            "cases": cases,
            "activitiesByCase": activities_by_case,
            "documentsByCase": documents_by_case,
            "templates": templates,
            "myDocuments": my_documents,
            "knowledge": knowledge,
            "notifications": notifications,
            "audit": [],
        }

    # ---------- Cases ----------
    def list_cases(self, q: str | None = None, status: str | None = None) -> list[dict[str, Any]]:
        items = list(self.data.get("cases", []))
        if q:
            ql = q.lower()
            items = [
                c
                for c in items
                if ql in c.get("title", "").lower()
                or q in c.get("caseNumber", "")
                or ql in c.get("client", "").lower()
            ]
        if status and status != "all":
            items = [c for c in items if c.get("status") == status]
        # newest first
        return sorted(items, key=lambda x: x.get("updatedAt", ""), reverse=True)

    def create_case(self, payload: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            case_id = _new_id()
            new_case = {
                "id": case_id,
                "caseNumber": payload.get("caseNumber") or f"2024-{str(int(datetime.utcnow().timestamp()))[-3:]}",
                "title": payload["title"],
                "client": payload["client"],
                "type": payload.get("type", "合同纠纷"),
                "status": payload.get("status", "pending"),
                "priority": payload.get("priority", "medium"),
                "lawyer": payload.get("lawyer", "张律师"),
                "createdAt": payload.get("createdAt") or _now_date_str(),
                "updatedAt": payload.get("updatedAt") or _now_date_str(),
                "deadline": payload.get("deadline"),
                "amount": payload.get("amount"),
                "description": payload.get("description", ""),
                "progress": payload.get("progress", 0),
            }
            self.data["cases"] = [new_case] + list(self.data.get("cases", []))
            self.data["activitiesByCase"][case_id] = []
            self.data["documentsByCase"][case_id] = []
            self._persist()
            return new_case

    def get_case(self, case_id: str) -> dict[str, Any] | None:
        for c in self.data.get("cases", []):
            if c.get("id") == case_id:
                return c
        return None

    def update_case(self, case_id: str, patch: dict[str, Any]) -> dict[str, Any] | None:
        with self._lock:
            cases = list(self.data.get("cases", []))
            for i, c in enumerate(cases):
                if c.get("id") != case_id:
                    continue
                updated = {**c, **patch}
                updated["updatedAt"] = _now_date_str()
                cases[i] = updated
                self.data["cases"] = cases
                self._persist()
                return updated
            return None

    def delete_case(self, case_id: str) -> bool:
        with self._lock:
            before = len(self.data.get("cases", []))
            self.data["cases"] = [c for c in self.data.get("cases", []) if c.get("id") != case_id]
            self.data.get("activitiesByCase", {}).pop(case_id, None)
            self.data.get("documentsByCase", {}).pop(case_id, None)
            self._persist()
            return len(self.data.get("cases", [])) != before

    def list_case_activities(self, case_id: str) -> list[dict[str, Any]]:
        return list(self.data.get("activitiesByCase", {}).get(case_id, []))

    def list_case_documents(self, case_id: str) -> list[dict[str, Any]]:
        return list(self.data.get("documentsByCase", {}).get(case_id, []))

    # ---------- Documents / Templates ----------
    def list_templates(self, category: str | None = None) -> list[dict[str, Any]]:
        items = list(self.data.get("templates", []))
        if category and category != "all":
            items = [t for t in items if t.get("category") == category]
        return items

    def list_my_documents(self) -> list[dict[str, Any]]:
        return list(self.data.get("myDocuments", []))

    # ---------- Notifications ----------
    def list_notifications(self) -> list[dict[str, Any]]:
        return list(self.data.get("notifications", []))

    def mark_all_notifications_read(self) -> int:
        with self._lock:
            items = list(self.data.get("notifications", []))
            changed = 0
            for n in items:
                if not n.get("read"):
                    n["read"] = True
                    changed += 1
            self.data["notifications"] = items
            self._persist()
            return changed

    # ---------- Knowledge ----------
    def search_knowledge(self, q: str | None) -> list[dict[str, Any]]:
        items = list(self.data.get("knowledge", []))
        if not q:
            return items
        ql = q.lower()
        return [
            it
            for it in items
            if ql in it.get("title", "").lower()
            or ql in it.get("category", "").lower()
            or ql in it.get("summary", "").lower()
            or any(ql in str(t).lower() for t in it.get("tags", []))
        ]

