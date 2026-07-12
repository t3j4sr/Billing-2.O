import fitz
import os

pdf_path = r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\test_direct.pdf"
artifact_dir = r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e"

doc = fitz.open(pdf_path)
print("Pages:", len(doc))
for i, page in enumerate(doc):
    print(f"Page {i+1} rect:", page.rect)
    pix = page.get_pixmap(dpi=150)
    pix.save(os.path.join(artifact_dir, f"test_direct_page_{i+1}.png"))
    print("Saved page to artifacts")
