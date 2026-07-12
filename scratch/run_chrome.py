import subprocess

chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
pdf_path = r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\test_direct.pdf"
html_path = r"file:///c:/Users/t3j4s/OneDrive/Desktop/Teju/Bday/Billing 2.O test/public/legacy/index.html"

cmd = [
    chrome_path,
    "--headless=new",
    "--no-sandbox",
    "--allow-file-access-from-files",
    f"--print-to-pdf={pdf_path}",
    html_path
]

print("Running command:", " ".join(cmd))
res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
print("Exit code:", res.returncode)
print("STDOUT:", res.stdout)
print("STDERR:", res.stderr)
