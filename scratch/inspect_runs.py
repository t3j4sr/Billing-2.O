import docx

doc = docx.Document("Curriculum Innovation Planning Template - Lecturers.docx")

cell_1 = doc.tables[0].cell(0, 1)
print(f"T0_R0_C1 paragraphs: {len(cell_1.paragraphs)}")
for idx, p in enumerate(cell_1.paragraphs):
    print(f"  P{idx}: text='{p.text}', runs={len(p.runs)}")
    for r_idx, r in enumerate(p.runs):
        print(f"    Run {r_idx}: text='{r.text}', bold={r.bold}, italic={r.italic}, font={r.font.name}")

cell_2 = doc.tables[4].cell(1, 0)
print(f"T4_R1_C0 paragraphs: {len(cell_2.paragraphs)}")
for idx, p in enumerate(cell_2.paragraphs):
    print(f"  P{idx}: text='{p.text}', runs={len(p.runs)}")
