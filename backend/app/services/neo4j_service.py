from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from ..core.config import settings


@dataclass
class Neo4jUpsertResult:
    ok: bool
    skipped: bool
    reason: str | None = None
    nodes_upserted: int = 0
    edges_upserted: int = 0


class Neo4jService:
    def __init__(self) -> None:
        self._enabled = bool(settings.neo4j_uri and settings.neo4j_user and settings.neo4j_password)

    @property
    def enabled(self) -> bool:
        return self._enabled

    def upsert_graph(self, graph: dict[str, Any], source_id: str) -> Neo4jUpsertResult:
        if not self.enabled:
            return Neo4jUpsertResult(ok=False, skipped=True, reason="neo4j_not_configured")

        try:
            from neo4j import GraphDatabase  # type: ignore
        except Exception:
            return Neo4jUpsertResult(ok=False, skipped=True, reason="neo4j_driver_not_installed")

        nodes = list(graph.get("nodes", []))
        edges = list(graph.get("edges", []))
        db = settings.neo4j_database or "neo4j"

        driver = GraphDatabase.driver(settings.neo4j_uri, auth=(settings.neo4j_user, settings.neo4j_password))
        try:
            with driver.session(database=db) as session:
                session.execute_write(self._upsert_tx, nodes, edges, source_id)
            return Neo4jUpsertResult(ok=True, skipped=False, nodes_upserted=len(nodes), edges_upserted=len(edges))
        except Exception as e:
            return Neo4jUpsertResult(ok=False, skipped=False, reason=f"neo4j_error:{type(e).__name__}")
        finally:
            try:
                driver.close()
            except Exception:
                pass

    @staticmethod
    def _safe_label(label: str) -> str:
        # Neo4j label must start with letter; keep minimal and safe.
        # Keep ASCII letters/digits/underscore only to avoid Cypher injection and invalid tokens.
        cleaned = "".join(ch for ch in label if ("a" <= ch.lower() <= "z") or ch.isdigit() or ch == "_")
        if not cleaned:
            cleaned = "Entity"
        if not cleaned[0].isalpha():
            cleaned = f"Entity_{cleaned}"
        return cleaned

    @classmethod
    def _upsert_tx(cls, tx, nodes: list[dict[str, Any]], edges: list[dict[str, Any]], source_id: str) -> None:
        # Create source document node
        tx.run(
            "MERGE (s:Source {id: $id}) "
            "SET s.updatedAt = datetime()",
            id=source_id,
        )

        # Nodes: MERGE by id, attach label + properties, connect to Source
        for n in nodes:
            nid = str(n.get("id") or "")
            label = cls._safe_label(str(n.get("label") or "Entity"))
            props = dict(n.get("properties") or {})
            props["id"] = nid
            props["sourceId"] = source_id
            query = (
                f"MERGE (e:{label} {{id: $id}}) "
                f"SET e += $props "
                f"MERGE (s:Source {{id: $sourceId}}) "
                f"MERGE (s)-[:HAS_ENTITY]->(e)"
            )
            tx.run(query, id=nid, props=props, sourceId=source_id)

        # Edges: create relationship between nodes if both exist
        for e in edges:
            src = str(e.get("source") or "")
            tgt = str(e.get("target") or "")
            rel_type = cls._safe_label(str(e.get("type") or "RELATED_TO")).upper()
            props = dict(e.get("properties") or {})
            props["sourceId"] = source_id

            # Use dynamic relationship type via string interpolation (safe label already).
            query = (
                f"MATCH (a {{id: $src}}), (b {{id: $tgt}}) "
                f"MERGE (a)-[r:{rel_type}]->(b) "
                f"SET r += $props"
            )
            tx.run(query, src=src, tgt=tgt, props=props)

