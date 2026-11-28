"""Acquire official FoG-STAR v3 files and create a locally verified SHA-256 manifest.

Usage:
  python SAFE-GAIT/tools/acquire_fogstar_v3.py --data-root /path/to/fogstar-v3

Uses authoritative Zenodo API metadata and checks each file against the
publisher's MD5 checksum before recording SHA-256. An independently reviewed
acquisition record is STILL required before declaring scientific provenance.
Never commit participant-level raw data to GitHub.
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import os
from pathlib import Path
import urllib.request

API = "https://zenodo.org/api/records/17838806"
RECORD = "https://zenodo.org/records/17838806"
REQUIRED = {"sensor_data.csv", "clinical_data.csv", "README.txt"}
MAX_FILE_BYTES = 500_000_000
# Reproducibility pins from inspected Actions artifact 13836075254, run 42976139434.
# These are historical acquisition hashes, NOT independent publisher attestations.
ACQUISITION_SHA256 = {
    "README.txt": "f05cbd9d64169a2cd6a1afc56c2bb9813eec5e21e3f8a02ffcb11b874d3daf2b",
    "clinical_data.csv": "91aa90f70e25d33d395077d21f2291de202809fecae0ff680f1522f942f5ead5",
    "sensor_data.csv": "888875133fef386affddd0a5864f122d527d8d7bc588a69905cc0871bef53477",
}
# No independent hash pin is asserted until it is verified from the publisher.
# Zenodo API checksums are checked against downloaded bytes, but are not an
# independent trust anchor. An external signed/archived pin is still needed.


def digest_file(path, algorithm):
    digest = hashlib.new(algorithm)
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def fetch_json(url):
    with urllib.request.urlopen(url, timeout=60) as response:
        return json.load(response)


def acquire(root, metadata=None):
    root = Path(root)
    root.mkdir(parents=True, exist_ok=True)
    metadata = fetch_json(API) if metadata is None else metadata
    if str(metadata.get("id")) != "17838806":
        raise ValueError("unexpected Zenodo record identifier")
    files = metadata.get("files", [])
    indexed = {item.get("key"): item for item in files}
    if not REQUIRED.issubset(indexed):
        raise ValueError("official record lacks expected required files")
    entries = []
    for name in sorted(REQUIRED):
        item = indexed[name]
        expected = item.get("checksum", "")
        if not expected.startswith("md5:") or len(expected) != 36:
            raise ValueError(f"{name}: authoritative MD5 missing")
        expected_bytes = item.get("size")
        if (isinstance(expected_bytes, bool) or not isinstance(expected_bytes, int)
                or not 0 < expected_bytes <= MAX_FILE_BYTES):
            raise ValueError(f"{name}: unexpected size")
        url = item.get("links", {}).get("self", "")
        if not isinstance(url, str) or not url.startswith("https://zenodo.org/"):
            raise ValueError(f"{name}: untrusted download URL")
        dest = root / name
        if dest.is_symlink():
            raise ValueError(f"{name}: symlink forbidden")
        if not dest.exists() or dest.stat().st_size != expected_bytes or digest_file(dest, "md5") != expected[4:]:
            tmp = root / (name + ".part")
            if tmp.is_symlink():
                raise ValueError(f"{name}: temporary symlink forbidden")
            try:
                with urllib.request.urlopen(url, timeout=120) as response, tmp.open("wb") as out:
                    total = 0
                    for chunk in iter(lambda: response.read(1024 * 1024), b""):
                        total += len(chunk)
                        if total > expected_bytes:
                            raise ValueError(f"{name}: exceeds expected byte size")
                        out.write(chunk)
                if tmp.stat().st_size != expected_bytes or digest_file(tmp, "md5") != expected[4:]:
                    raise ValueError(f"{name}: publisher checksum or size mismatch")
                os.replace(tmp, dest)
            finally:
                tmp.unlink(missing_ok=True)
        actual_sha256 = digest_file(dest, "sha256")
        if actual_sha256 != ACQUISITION_SHA256[name]:
            raise ValueError(f"{name}: differs from archived acquisition SHA-256")
        entries.append({"path": name, "size_bytes": expected_bytes,
                        "sha256": actual_sha256,
                        "zenodo_md5": expected})
    manifest = {"dataset": "FoG-STAR", "version": "v3",
                "source_record": RECORD, "record_id": 17838806,
                "record_doi": metadata.get("doi"),
                "retrieved_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "files": entries,
                "provenance_status": "ZENODO_API_MD5_MATCHED; INDEPENDENT_HASH_PIN_PENDING"}
    output = root / "fogstar_v3_acquisition_manifest.json"
    output.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return manifest


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-root", required=True, type=Path)
    args = parser.parse_args()
    print(json.dumps(acquire(args.data_root), indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
