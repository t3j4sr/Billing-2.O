from PIL import Image

def analyze_image(filepath):
    print(f"=== Analyzing {filepath} ===")
    img = Image.open(filepath).convert('L')
    w, h = img.size
    print(f"Image dimensions: {w} x {h}")
    
    threshold = 50
    min_dark_pixels = int(w * 0.4)
    
    horizontal_lines = []
    for y in range(h):
        dark_count = 0
        for x in range(w):
            if img.getpixel((x, y)) < threshold:
                dark_count += 1
        if dark_count > min_dark_pixels:
            horizontal_lines.append(y)
            
    if len(horizontal_lines) > 0:
        groups = []
        current = [horizontal_lines[0]]
        for y in horizontal_lines[1:]:
            if y == current[-1] + 1:
                current.append(y)
            else:
                groups.append(current)
                current = [y]
        groups.append(current)
        print("Horizontal line Y-coordinates:")
        for g in groups:
            print(f"  Line at Y: {g[0]} to {g[-1]} (height: {len(g)})")
    print()

analyze_image(r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\test_desktop_page_1.png")
analyze_image(r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\test_mobile_page_1.png")
