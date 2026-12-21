"""Export docs/LEARNING-GRID.md for discussion. Optional tool, needs openpyxl."""
import argparse
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path, help="directory for index.html and Ruleta.xlsx")
out = parser.parse_args().output.resolve()
if out == root or root in out.parents:
    parser.error("Choose an output directory outside the application repository")
out.mkdir(parents=True, exist_ok=True)
source = (root / "docs/LEARNING-GRID.md").read_text()
sheets = {}
for section in source.split("\n## ")[1:]:
    name, *lines = section.splitlines()
    table = [[c.strip() for c in row.strip("|").split("|")] for row in lines if row.startswith("|")]
    if not table:
        continue
    header, _, *rows = table
    assert all(len(r) == len(header) for r in rows), name
    notes = [s for s in lines if s and not s.startswith("|")]
    sheets[name] = dict(header=header, rows=rows, intro=notes[0], foot=" ".join(notes[1:]))
grid = sheets["Grid"]
assert [r[0] for r in grid["rows"]] == [r[0] for r in sheets["Feedback"]["rows"]], "Exercise order"
colors = {"◐": ("E9DFFF", "502970"), "✓": ("CBF2E5", "06574C"), "→": ("FFE493", "603A09"),
          "+": ("FFD5DD", "9F194C"), "—": ("F7F4EF", "706673")}
assert all(x in colors for r in grid["rows"] for x in r[1:-1])
url = "https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/feature/seleccion/docs/LEARNING-GRID.md"

book = Workbook()
book.remove(book.active)
for name, data in sheets.items():
    ws = book.create_sheet(name)
    ws.sheet_view.showGridLines = False
    ws.freeze_panes = "B5"
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.orientation = "landscape"
    ws.page_setup.fitToWidth = ws.page_setup.fitToHeight = 1
    ws.sheet_properties.tabColor = "F2B733" if name == "Grid" else "00776D"
    n = len(data["header"]) + 1
    widths = [31,15,14,17,16,15,28,25] if name == "Grid" else [25]+[115/(n-2)]*(n-2)+[24]
    for j,w in enumerate(widths,1):
        ws.column_dimensions[get_column_letter(j)].width = w
    def paint(c, bg, fg, size=11, bold=False, align="left"):
        c.fill = PatternFill("solid", fgColor=bg)
        c.font = Font(name="Calibri", size=size, bold=bold, color=fg)
        c.alignment = Alignment(horizontal=align, vertical="center", wrap_text=True, indent=int(align=="left"))
    def banner(i, value, h, bg="FFF0BD", fg="42233B", size=11):
        ws.merge_cells(start_row=i,start_column=1,end_row=i,end_column=n)
        paint(ws.cell(i,1,value),bg,fg,size,True)
        ws.row_dimensions[i].height=h
    banner(1,"RULETA    /    "+name+"     •     1.12   ·   1.28 preview   ·   Proposals",37,"392039","FFFFFF",17)
    banner(2,data["intro"],48)
    banner(3,data["foot"] or "Write suggestions in the Notes column. Click here for the source and references.",60,"FFF9EB")
    ws["A3"].hyperlink=url
    for i, row in enumerate([data["header"]]+data["rows"],4):
        ws.row_dimensions[i].height = 32 if i == 4 else (29 if name == "Grid" else 100)
        for j, value in enumerate(row+["Notes" if i == 4 else ""],1):
            cell = ws.cell(i,j,value)
            if i == 4:
                paint(cell,"096961","FFFFFF",11,True,"center")
            elif value in colors:
                paint(cell,*colors[value],15,True,"center")
            else:
                paint(cell,"FFF4D5" if j==n else ("FFF9EF" if i%2 else "FAF0E8"),"392039",11,j==1)
    ws.auto_filter.ref = "A4:"+get_column_letter(n)+str(ws.max_row)
book.save(out / "Ruleta.xlsx")

html = (root / "scripts/learning-grid.html").read_text()
payload = json.dumps(sheets, ensure_ascii=False).replace("<", r"\u003c")
(out / "index.html").write_text(html.replace("/*DATA*/", payload).replace("SOURCE_URL", url))
