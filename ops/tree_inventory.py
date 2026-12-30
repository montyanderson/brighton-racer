"""Mirror the four public Brighton & Hove City Council tree layers.

Only tree measurements, species, public feature IDs and British National Grid
positions are requested. Records stay in the ignored local data directory.
"""

import json
from urllib.parse import urlencode
import subprocess
from pathlib import Path
import time

ROOT = "https://gis.brighton-hove.gov.uk/server/rest/services/City_Parks/CityParks_TreeRiskZones_Sep26/FeatureServer"
FOLDER = Path("data/brighton/tree-inventory")
LAYERS = ("parks", "housing", "highway", "cemetery")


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
            "75",
            url,
        ]
    )
    result = json.loads(data)
    if "error" in result:
        raise RuntimeError(result["error"])
    return result


def collect(i, name):
    target = FOLDER / (name + ".json")
    if target.exists():
        print("Using local data for", name, flush=True)
        return
    layer = fetch(i)
    print(name, layer["name"], layer["geometryType"], flush=True)
    assert layer["geometryType"] == "esriGeometryPoint"
    (FOLDER / (name + ".schema.json")).write_text(json.dumps(layer))
    fields = {f["name"].lower(): f["name"] for f in layer["fields"]}
    oid = layer["objectIdField"]
    attrs = [oid] + [
        fields[k] for k in ("species", "height", "stemdiameter", "age") if k in fields
    ]
    size = min(layer["maxRecordCount"], 2000)
    total = fetch(i, "/query", where="1=1", returnCountOnly="true")["count"]
    result = []
    while len(result) < total:
        page = fetch(
            i,
            "/query",
            where="1=1",
            orderByFields=oid,
            resultOffset=len(result),
            resultRecordCount=size,
            outSR=27700,
            returnGeometry="true",
            outFields=",".join(attrs),
        )
        assert page["features"] and page["spatialReference"]["wkid"] == 27700
        result.extend(page["features"])
        time.sleep(0.12)
    assert len({f["attributes"][oid] for f in result}) == len(result) == total
    target.write_text(json.dumps(result, separators=(",", ":")))
    print(name, len(result), attrs, flush=True)


if __name__ == "__main__":
    FOLDER.mkdir(exist_ok=True, parents=True)
    for i, name in enumerate(LAYERS):
        collect(i, name)
