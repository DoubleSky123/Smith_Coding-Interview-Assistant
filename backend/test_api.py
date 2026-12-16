"""Run with python -m unittest -v from backend/. No credentials or participant data."""

import os
import sqlite3
import tempfile
import unittest
import uuid
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient


class SmithAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        env = patch.dict(os.environ, SMITH_DB=str(Path(tmp.name) / "test.db"), SMITH_AI_MODE="scripted")
        env.start()
        cls.addClassCleanup(env.stop)
        import main
        cls.client = TestClient(main.app)
        cls.addClassCleanup(cls.client.close)
        cls.task = cls.client.get("/api/tasks").json()[0]["id"]

    def chat(self, role, text):
        return self.client.post("/api/chat", json={
            "task_id": self.task, "role": role,
            "messages": [{"role": "assistant", "content": "Hello"}, {"role": "user", "content": text}],
        })

    def test_setup(self):
        self.assertEqual(self.client.get("/api/health").json()["ai_mode"], "scripted")
        task = self.client.get("/api/tasks/" + self.task).json()
        self.assertEqual(len(task["tests"]), 4)
        self.assertTrue(all(t["practice"] for t in task["tests"]))
        self.assertEqual(len(task["follow_ups"]), 3)
        self.assertEqual(self.client.get("/api/tasks/missing").status_code, 404)

    def test_clarification_and_hint(self):
        answer = self.chat("interviewer", "Should I include cancelled orders?").json()
        self.assertIn("Only completed", answer["reply"])
        self.assertEqual(answer["source"], "scripted")
        self.assertNotIn("Welcome", self.chat("interviewer", "I think a dict would work").json()["reply"])
        self.assertIn("500", self.chat("assistant", "How can I check repeated customers?").json()["reply"])
        self.assertNotIn("import", self.chat("assistant", "Give me a hint").json()["reply"])
        self.assertNotIn("```", self.chat("assistant", "I need help").json()["reply"])

    def test_bad_chat(self):
        self.assertEqual(self.chat("interviewer", "   ").status_code, 400)
        self.assertEqual(self.chat("unknown", "Hi").status_code, 422)

    def test_save_retry_and_conflict(self):
        payload = {"task_id": self.task, "session_id": str(uuid.uuid4()), "final_code": "print(1)"}
        first = self.client.post("/api/sessions", json=payload)
        self.assertEqual(first.status_code, 201)
        session_id = first.json()["id"]
        self.assertEqual(self.client.post("/api/sessions", json=payload).json(), first.json())
        payload["final_code"] = "changed"
        self.assertEqual(self.client.post("/api/sessions", json=payload).status_code, 409)
        rows = self.client.get("/api/sessions").json()
        self.assertEqual(sum(row["id"] == session_id for row in rows), 1)
        stored = self.client.get("/api/sessions/" + session_id).json()
        self.assertEqual(stored["data"]["final_code"], "print(1)")

    def test_session_validation_and_legacy_save(self):
        self.assertEqual(self.client.post("/api/sessions", json={"task_id": self.task}).status_code, 201)
        self.assertEqual(self.client.post("/api/sessions", json={"task_id": "bad"}).status_code, 404)
        self.assertEqual(self.client.get("/api/sessions?limit=-1").status_code, 422)
        self.assertEqual(self.client.get("/api/sessions/unknown").status_code, 404)

    def test_storage_error(self):
        with patch("main.db", side_effect=sqlite3.OperationalError("private details")):
            r = self.client.post("/api/sessions", json={"task_id": self.task})
        self.assertEqual(r.status_code, 503)
        self.assertNotIn("private details", r.text)
