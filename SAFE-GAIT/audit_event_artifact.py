"""Audit retained event aggregates without rerunning training or accessing patients.

Usage: python audit_event_artifact.py artifact.zip
Checks internal arithmetic only, not annotation correctness or clinical validity.
"""
import argparse
import hashlib
import json
import math
import zipfile

FIELDS = ("reference_episodes", "event_tp", "event_fn", "event_fp",
          "alerts", "exposure_seconds", "windows", "abstained_windows")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def audit(path):
    with zipfile.ZipFile(path) as archive:
        require(archive.testzip() is None, "ZIP integrity failure")
        require(len(archive.namelist()) == len(set(archive.namelist())),
                "Duplicate archive members")
        def read(name):
            return json.loads(archive.read("results/" + name))
        manifest = read("experiment_run_manifest.json")
        outputs = [(r["output"], r["output_sha256"]) for r in manifest["results"]]
        outputs.append((manifest["uncertainty_output"], manifest["uncertainty_sha256"]))
        for name, digest in outputs:
            require(hashlib.sha256(archive.read("results/" + name)).hexdigest()
                    == digest, "Output hash mismatch: " + name)
        report = read("cross_dataset_events.json")
        arms = {"legacy": report["policies"]}
        for name in ("exposure_sensitivity", "annotation_blind_sensitivity"):
            if name in report:
                arms[name] = report[name]["policies"]
        for arm, policies in arms.items():
            for name, policy in policies.items():
                a = policy["aggregate"]
                subjects = policy["by_subject"]
                for row in [a, *subjects.values()]:
                    require(all(math.isfinite(row[k]) and row[k] >= 0 for k in FIELDS),
                            "Invalid count or exposure")
                    require(row["event_tp"] + row["event_fn"] == row["reference_episodes"],
                            "Reference accounting failure")
                    require(row["abstained_windows"] <= row["windows"],
                            "Abstention accounting failure")
                    # Legacy zero-exposure blocks can retain unscored alerts.
                    if arm != "legacy":
                        require(row["event_tp"] + row["event_fp"] == row["alerts"],
                                "Clipped alert accounting failure")
                for key in FIELDS:
                    require(math.isclose(a[key], sum(s[key] for s in subjects.values()),
                                         rel_tol=1e-10, abs_tol=1e-9),
                            f"{arm}/{name}: aggregate mismatch: {key}")
                for metric, numerator, denominator in (
                    ("event_sensitivity", a["event_tp"], a["reference_episodes"]),
                    ("false_alerts_per_hour", 3600*a["event_fp"], a["exposure_seconds"]),
                    ("window_abstention_fraction", a["abstained_windows"], a["windows"]),
                ):
                    expected = numerator / denominator if denominator else None
                    actual = a[metric]
                    require(actual is None if expected is None else
                            actual is not None and math.isclose(actual, expected),
                            f"{arm}/{name}: {metric} mismatch")
        return {"output_hashes_verified": len(outputs),
                "policies_checked": {k: len(v) for k, v in arms.items()},
                "scope": "internal artifact consistency only"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact")
    print(json.dumps(audit(parser.parse_args().artifact), indent=2))
