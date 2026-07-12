import re

def inspect_pdf(filepath):
    print(f"=== Inspecting {filepath} ===")
    with open(filepath, 'rb') as f:
        content = f.read()
    
    # Find MediaBox declarations
    mediaboxes = re.findall(b'/MediaBox\\s*\\[([^\\]]+)\\]', content)
    for box in mediaboxes:
        print("MediaBox:", box.decode('utf-8', errors='ignore'))
        
    # Find annotations or other sizes
    cropboxes = re.findall(b'/CropBox\\s*\\[([^\\]]+)\\]', content)
    for box in cropboxes:
        print("CropBox:", box.decode('utf-8', errors='ignore'))
        
    # Let's search for standard text or metadata
    print("File size:", len(content), "bytes")
    print()

inspect_pdf("google.pdf")
inspect_pdf("Google (1).pdf")
