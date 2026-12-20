"""Microsoft's publisher domain proof: docs/.well-known/microsoft-identity-association.json.

    python -m unittest discover -s site-src/tests
"""
import json, pathlib, re, subprocess, sys, unittest

SRC = pathlib.Path(__file__).resolve().parents[1]
PROOF = SRC.parent / "docs" / ".well-known" / "microsoft-identity-association.json"
GUID = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")


class DomainProof(unittest.TestCase):
    def test_it_names_one_real_application(self):
        data = json.loads(PROOF.read_text(encoding="utf-8"))
        self.assertEqual(list(data), ["associatedApplications"])
        apps = data["associatedApplications"]
        self.assertEqual(len(apps), 1)
        self.assertEqual(list(apps[0]), ["applicationId"])
        app_id = apps[0]["applicationId"]
        self.assertRegex(app_id, GUID)
        self.assertNotEqual(app_id, "00000000-0000-0000-0000-000000000000")

    def test_the_build_leaves_it_alone(self):
        before = PROOF.read_bytes()
        subprocess.run([sys.executable, str(SRC / "build.py")], capture_output=True, check=True)
        self.assertEqual(PROOF.read_bytes(), before)
        self.assertTrue((SRC.parent / "docs" / ".nojekyll").is_file())


if __name__ == "__main__":
    unittest.main()
