"""Inspect French Wikivoyage's Spanish phrasebook. Candidates are for offline review only."""
import collections
import json
import sys
import re
from html.parser import HTMLParser
from pathlib import Path

URL = "https://fr.wikivoyage.org/wiki/Guide_linguistique_espagnol"


class Phrasebook(HTMLParser):
    def __init__(self):
        super().__init__()
        self.section = None
        self.rows = {}
        self.revision = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("property") == "mw:revisionSHA1":
            self.revision = attrs.get("content")
        if tag in ("h2", "h3", "h4"):
            self.section = attrs.get("id")
        if not self.section or "data-mw" not in attrs:
            return
        for part in json.loads(attrs["data-mw"]).get("parts", []):
            if not isinstance(part, dict):
                continue
            tpl = part.get("template", {})
            if tpl.get("target", {}).get("wt", "").strip().lower() != "traduction":
                continue
            fr, es = (tpl["params"].get(i, {}).get("wt", "").strip() for i in ("1","2"))
            if fr and es and not any(c in fr+es for c in "{}[]<>"):
                self.rows[self.section, fr, es] = dict(topic=self.section, fr=fr, es=es,
                    source=URL+"#"+self.section, status="review", license="CC BY-SA, verify revision")


if __name__ == "__main__":
    book = Phrasebook()
    html = Path(sys.argv[1]).read_text(encoding="utf-8")
    book.feed(html)
    match = re.search(r"oldid=(\d+)",html)
    if match:
        book.revision = match[1]
    if not book.rows:
        sys.exit("Missing Traduction templates. Check the downloaded HTML format.")
    for row in book.rows.values():
        print(json.dumps({**row, "revision":book.revision}, ensure_ascii=False))
    print(len(book.rows), collections.Counter(key[0] for key in book.rows), file=sys.stderr)
