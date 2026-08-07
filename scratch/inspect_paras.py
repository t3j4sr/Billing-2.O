import docx

doc = docx.Document("Curriculum Innovation Planning Template - Lecturers.docx")

print("=== Paragraph Detail ===")
for i in range(25, min(len(doc.paragraphs), 55)):
    p = doc.paragraphs[i]
    print(f"P{i} (style={p.style.name}): '{p.text}'")
