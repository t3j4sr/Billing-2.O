import docx

doc = docx.Document("Curriculum Innovation Planning Template - Lecturers.docx")

print("=== Paragraphs ===")
for i, para in enumerate(doc.paragraphs):
    if para.text.strip():
        print(f"P{i}: {para.text}")

print("\n=== Tables ===")
for t_idx, table in enumerate(doc.tables):
    print(f"\nTable {t_idx} has {len(table.rows)} rows and {len(table.columns)} columns:")
    for r_idx, row in enumerate(table.rows):
        cells_text = []
        for c_idx, cell in enumerate(row.cells):
            # deduplicate text if cells are merged (merged cells share the same cell object)
            cells_text.append(cell.text.replace("\n", " ").strip())
        print(f"  R{r_idx}: {cells_text}")
