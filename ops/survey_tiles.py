"""Optional offline inputs for rooflines.py, canopy.py and the shoreline model.

These are Environment Agency open data. Only derived measurements ship.
Run from the checkout root. Keep raw LiDAR local, under data/brighton.
"""

import argparse
import subprocess
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DATA = Path("data/brighton")
API = "https://environment.data.gov.uk/tiles/collections/survey/"
PRODUCTS = {
    "roofs": "lidar_composite_last_return_dsm",
    "elevation": "lidar_composite_dtm",
    "crowns": "lidar_composite_first_return_dsm",
}
TILES = [
    "TQ" + str(n)
    for n in (
        3005,
        2505,
        3000,
        3500,
        3505,
        2500,
        2005,
        4000,
        4010,
        3510,
        4005,
        2000,
        2510,
        3010,
        2010,
    )
]


def valid(path):
    if not zipfile.is_zipfile(path):
        return False
    with zipfile.ZipFile(path) as archive:
        return (
            any(n.lower().endswith(".tif") for n in archive.namelist())
            and archive.testzip() is None
        )


def fetch(item):
    product, tile = item
    folder = DATA / product
    folder.mkdir(parents=True, exist_ok=True)
    destination = folder / (tile + ".zip")
    if valid(destination):
        return True
    url = API + PRODUCTS[product] + "/2022/1/" + tile
    tmp = destination.with_suffix(".part")
    for _ in range(3):
        result = subprocess.run(
            [
                "curl",
                "-fsSL",
                "--http1.1",
                "--connect-timeout",
                "22",
                "--max-time",
                "220",
                "--proto",
                "=https",
                "--proto-redir",
                "=https",
                url,
                "-o",
                str(tmp),
            ]
        )
        if result.returncode == 0 and valid(tmp):
            tmp.replace(destination)
            print(product, tile, destination.stat().st_size, flush=True)
            return True
    print("Unavailable", product, tile, flush=True)
    return False


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--product", choices=PRODUCTS, action="append")
    options = parser.parse_args()
    with ThreadPoolExecutor(2) as pool:
        results = list(
            pool.map(
                fetch, [(p, t) for p in options.product or PRODUCTS for t in TILES]
            )
        )
    if not all(results):
        raise SystemExit("Some survey tiles are missing. Run again to resume.")
