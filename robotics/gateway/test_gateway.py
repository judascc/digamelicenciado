import unittest
import json
from datetime import datetime, timezone
from gateway import valid, TOPICS

class GatewayTests(unittest.TestCase):
    def setUp(self):
        self.topic=next(iter(TOPICS))
        self.x={"robot_id":"explorer-001","component":"main","version":1,"observed_at":datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
    def test_valid(self):
        self.assertEqual(valid(self.topic,json.dumps(self.x).encode()),self.x)
    def test_reject_retained(self):
        self.assertIsNone(valid(self.topic,json.dumps(self.x).encode(),True))
    def test_reject_command_topic(self):
        self.assertIsNone(valid("robot/1/control",json.dumps(self.x).encode()))
    def test_reject_stale(self):
        self.x["observed_at"]="2000-01-01T00:00:00Z"
        self.assertIsNone(valid(self.topic,json.dumps(self.x).encode()))
