import docx

doc = docx.Document("Curriculum Innovation Planning Template - Lecturers.docx")

for t_idx, table in enumerate(doc.tables):
    print(f"\n--- TABLE {t_idx} ---")
    for r_idx in range(len(table.rows)):
        for c_idx in range(len(table.columns)):
            try:
                cell = table.cell(r_idx, c_idx)
                text = cell.text.strip().replace("\n", " ")
                print(f"  T{t_idx}_R{r_idx}_C{c_idx}: '{text}'")
            except Exception as e:
                print(f"  T{t_idx}_R{r_idx}_C{c_idx}: ERROR ({e})")
