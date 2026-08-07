import docx
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

doc = docx.Document("Curriculum Innovation Planning Template - Lecturers.docx")

# Iterate through document body elements in order
body = doc.element.body
t_idx = 0
p_idx = 0

for child in body:
    if child.tag.endswith('p'):
        # It's a paragraph
        p = docx.text.paragraph.Paragraph(child, doc)
        text = p.text.strip()
        if text:
            print(f"P{p_idx}: [TEXT] '{text}'")
        else:
            print(f"P{p_idx}: [EMPTY]")
        p_idx += 1
    elif child.tag.endswith('tbl'):
        # It's a table
        print(f"TBL{t_idx}: [TABLE] has {len(doc.tables[t_idx].rows)} rows")
        t_idx += 1
