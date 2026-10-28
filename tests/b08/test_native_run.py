import json
from pathlib import Path
import sys
import tempfile
import unittest

from tensorboard.compat.proto.event_pb2 import Event
from tensorboard.compat.proto.summary_pb2 import Summary
from tensorboard.summary.writer.event_file_writer import EventFileWriter

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
from b08_results_worker import import_bundle, import_native_run, list_runs
from urdftools.results.jobs import ImportQueue, digest
from urdftools.results.native_run import prepare_native


class NativeRunTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        robot = self.root / "legged_gym/resources/robots/a1/urdf/a1.urdf"
        robot.parent.mkdir(parents=True)
        robot.write_text('<robot name="a1"><link name="base_link"/></robot>')
        self.source = self.root / "logs/a1_wmp"
        self.source.mkdir(parents=True)
        (self.source / "config.json").write_text(json.dumps({
            "env": {"asset": {"file": "{LEGGED_GYM_ROOT_DIR}/resources/robots/a1/urdf/a1.urdf"}},
            "train": {"seed": 1}, "args": {"terrain": "mixed"}}))
        writer = EventFileWriter(str(self.source))
        try:
            writer.add_event(Event(step=1, summary=Summary(value=[Summary.Value(tag="reward", simple_value=2.0)])))
            writer.flush()
        finally:
            writer.close()
        self.store = self.root / "store"

    def test_native_import_has_matching_category_and_metrics(self):
        result = import_native_run(self.store, self.source, "WMP", None)
        self.assertEqual(result["status"], "imported")
        self.assertGreater(result["rows"], 0)
        self.assertTrue(list_runs(self.store)["runs"][0]["has_evidence"])
        self.assertEqual(import_native_run(self.store, self.source, "WMP", None)["status"], "already_imported")

    def test_failed_legacy_native_import_resumes_without_changing_source(self):
        bundle = self.root / "bundle"
        prepare_native(self.source, bundle, "WMP")
        evidence_path = bundle / "evidence.json"
        evidence = json.loads(evidence_path.read_text())
        evidence["protocol"].pop("robot_category")
        evidence_path.write_text(json.dumps(evidence))
        manifest_path = bundle / "manifest.json"
        manifest = json.loads(manifest_path.read_text())
        item = next(file for file in manifest["files"] if file["path"] == "evidence.json")
        item.update(size=evidence_path.stat().st_size, sha256=digest(evidence_path))
        manifest_path.write_text(json.dumps(manifest))
        imported = import_bundle(self.store, bundle)
        with ImportQueue(self.store / "results") as queue:
            queue.db.execute("DELETE FROM result_evidence WHERE run_id=?", (imported["run_id"],))
        self.assertFalse(list_runs(self.store)["runs"][0]["has_evidence"])
        resumed = import_native_run(self.store, self.source, "WMP", None)
        self.assertEqual(resumed["status"], "already_imported")
        self.assertTrue(list_runs(self.store)["runs"][0]["has_evidence"])


if __name__ == "__main__":
    unittest.main()
