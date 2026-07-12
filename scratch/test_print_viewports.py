import subprocess
import fitz
import os

chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
html_path = r"file:///c:/Users/t3j4s/OneDrive/Desktop/Teju/Bday/Billing 2.O test/public/legacy/index.html"
artifact_dir = r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e"

def print_pdf(window_size, output_name):
    pdf_path = os.path.join(artifact_dir, f"{output_name}.pdf")
    cmd = [
        chrome_path,
        "--headless=new",
        "--no-sandbox",
        "--allow-file-access-from-files",
        f"--window-size={window_size}",
        f"--print-to-pdf={pdf_path}",
        html_path
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        print(f"Error printing {output_name}:", res.stderr)
        return False
    
    # Render PDF page to PNG
    doc = fitz.open(pdf_path)
    page = doc[0]
    pix = page.get_pixmap(dpi=150)
    png_path = os.path.join(artifact_dir, f"{output_name}_page_1.png")
    pix.save(png_path)
    print(f"Generated {output_name} PDF and PNG. PDF size={os.path.getsize(pdf_path)} bytes, Page size={page.rect}")
    return True

print("=== Simulating Desktop Print ===")
print_pdf("1200,800", "test_desktop")

print("=== Simulating Mobile Print ===")
print_pdf("390,844", "test_mobile")
