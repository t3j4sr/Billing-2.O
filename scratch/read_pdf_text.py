from pypdf import PdfReader

def print_pdf_text(filepath):
    print(f"=== Text in {filepath} ===")
    reader = PdfReader(filepath)
    for i, page in enumerate(reader.pages):
        print(f"--- Page {i+1} ---")
        text = page.extract_text()
        print(text)
    print()

print_pdf_text("google.pdf")
print_pdf_text("Google (1).pdf")
