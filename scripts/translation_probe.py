"""Optional public API comparison. Only the fixed, author-written probes may leave the machine."""

import argparse
import html
import json
from pathlib import Path
import subprocess
from time import sleep
from urllib.parse import urlencode, quote

from production_trial import ROOT
from sense_trial import CASES


def probe(folder):
    if folder.resolve().is_relative_to(ROOT):
        raise ValueError("Use an external cache")
    folder.mkdir(exist_ok=True)
    cases = [
        (s + ending, expected) for s, a, b, x, y in CASES for ending, expected in [(x, a), (y, b)]
    ]
    print("Source characters", sum(len(line) for line, _ in cases), flush=True)
    matches = 0
    for n, (line, expected) in enumerate(cases):
        cached = folder / (str(n) + ".json")
        if cached.exists():
            result = json.loads(cached.read_text())
            if result["input"] != line:
                raise ValueError("Changed probe")
            text = result["output"]
        else:
            url = "https://api.mymemory.translated.net/get?" + urlencode(
                {"q": line, "langpair": "es|fr"}, quote_via=quote
            )
            raw = subprocess.check_output(["curl", "-fsS", "--max-time", "20", url])
            data = json.loads(raw)
            if data.get("quotaFinished") or str(data.get("responseStatus")) != "200":
                raise ValueError("Stop at service limit or error")
            text = html.unescape(data["responseData"]["translatedText"]).strip()
            if not text:
                raise ValueError("Empty response")
            with cached.open("x") as f:
                json.dump(dict(input=line, output=text), f)
            sleep(0.6)
        print(n, text, flush=True)
        matches += text.casefold().startswith(expected.casefold() + " ")
    print("Expected initial phrase", matches, "of", len(cases))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("cache", type=Path)
    probe(p.parse_args().cache)
