"""Cache public council kerb geometry only. All coordinates are OSGB metres."""

from pathlib import Path
import json, sys, time
from urllib.parse import urlencode
import subprocess

ROOT = (
    "https://gis.brighton-hove.gov.uk/server/rest/services/Parking/MBTRO/FeatureServer"
)
FOLDER = Path("data/brighton/kerbs")
LAYERS = {
    62: "shared",
    60: "permit",
    57: "paid",
    53: "short",
    43: "car-club",
    46: "disabled",
    47: "doctor",
    49: "ev",
    48: "electric-taxi",
    63: "taxis",
    54: "loading",
    55: "motorcycles",
    42: "bus",
    44: "emergency",
    41: "zigzags",
    40: "school",
    39: "single",
    38: "loading-line",
    1: "double",
    0: "red",
    45: "cycle",
    52: "stands",
}


def fetch(i, path="", **params):
    url = f"{ROOT}/{i}{path}?" + urlencode({"f": "json", **params})
    data = subprocess.check_output(
        [
            "curl",
            "-fsSL",
            "--proto",
            "=https",
            "--proto-redir",
            "=https",
            "--retry",
            "3",
            "--max-time",
            "90",
            url,
        ]
    )
    doc = json.loads(data)
    if "error" in doc:
        raise RuntimeError(doc["error"])
    return doc


def cache(i, name):
    target = FOLDER / (name + ".json")
    if target.exists():
        return
    schema = fetch(i)
    oid = schema["objectIdField"]
    metadata = {
        k: schema.get(k)
        for k in [
            "id",
            "name",
            "geometryType",
            "objectIdField",
            "copyrightText",
            "extent",
        ]
    }
    (FOLDER / (name + ".schema.json")).write_text(json.dumps(metadata))
    size = min(schema["maxRecordCount"], 1600)
    total = fetch(i, "/query", where="1=1", returnCountOnly="true")["count"]
    rows = []
    print(name, total, schema["geometryType"], flush=True)
    while len(rows) < total:
        result = fetch(
            i,
            "/query",
            where="1=1",
            orderByFields=oid,
            resultOffset=len(rows),
            resultRecordCount=size,
            outSR=27700,
            returnGeometry="true",
            geometryPrecision=2,
            outFields=oid,
        )
        assert result["features"] and result["spatialReference"]["wkid"] == 27700
        rows.extend(result["features"])
        time.sleep(0.24)
    assert len({row["attributes"][oid] for row in rows}) == len(rows) == total
    target.write_text(json.dumps(rows, separators=(",", ":")))


if __name__ == "__main__":
    FOLDER.mkdir(exist_ok=True, parents=True)
    missing = []
    for number, name in LAYERS.items():
        try:
            cache(number, name)
        except Exception as exc:
            print(name, str(exc)[:150], flush=True)
            missing.append(name)
    if missing:
        sys.exit("Missing layers " + ", ".join(missing))
