import fitz
import os

artifact_dir = r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e"

def render_pdf(filepath, output_name):
    print(f"Rendering {filepath} to {output_name}...")
    doc = fitz.open(filepath)
    for i, page in enumerate(doc):
        pix = page.get_pixmap(dpi=150)
        out_path = os.path.join(artifact_dir, f"{output_name}_page_{i+1}.png")
        pix.save(out_path)
        print(f"Saved {out_path}")

render_pdf("google.pdf", "google")
render_pdf("Google (1).pdf", "google_1")
