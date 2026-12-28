"""Build the Word edition from 产品设计文档.md (requires python-docx)."""
from pathlib import Path
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

root = Path(__file__).resolve().parent
doc = Document()
section = doc.sections[0]
section.page_width, section.page_height = Inches(8.5), Inches(11)
section.top_margin = section.bottom_margin = Inches(1)
section.left_margin = section.right_margin = Inches(1)
for style in doc.styles:
    if style.type == 1:
        style.font.name = "Times New Roman"
        style.font.color.rgb = RGBColor.from_string("000000")
        fonts = style.element.get_or_add_rPr().rFonts
        fonts.set(qn("w:eastAsia"), "宋体")
        fonts.set(qn("w:cs"), "Times New Roman")
normal = doc.styles["Normal"]
normal.font.size = Pt(12)
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.line_spacing = 1.15
for name, size in [("Title", 19), ("Heading 1", 15), ("Heading 2", 13)]:
    style = doc.styles[name]
    style.font.size = Pt(size)
    style.paragraph_format.keep_with_next = True
    style.paragraph_format.space_before = Pt(12 if name != "Title" else 0)
    style.paragraph_format.space_after = Pt(6)
for border in doc.styles["Title"].element.xpath("./w:pPr/w:pBdr/w:bottom"):
    border.set(qn("w:val"), "nil")
for line in (root / "产品设计文档.md").read_text(encoding="utf-8").splitlines():
    line = line.strip()
    if not line:
        continue
    if line.startswith("# "):
        doc.add_paragraph(line[2:], "Title")
    elif line.startswith("### "):
        doc.add_paragraph(line[4:], "Heading 2")
    elif line.startswith("## "):
        doc.add_paragraph(line[3:], "Heading 1")
    elif line.startswith("- "):
        doc.add_paragraph(line[2:], "List Bullet")
    else:
        doc.add_paragraph(line)
footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
field = OxmlElement("w:fldSimple")
field.set(qn("w:instr"), "PAGE")
footer._p.append(field)
doc.core_properties.title = "Video Studio 产品设计文档"
doc.save(root / "产品设计文档.docx")
