from PIL import Image

def find_vertical_borders(filepath, y):
    print(f"=== Vertical borders of {filepath} at Y={y} ===")
    img = Image.open(filepath).convert('L')
    w, h = img.size
    
    dark_cols = []
    for x in range(w):
        if img.getpixel((x, y)) < 50:
            dark_cols.append(x)
            
    if len(dark_cols) > 0:
        groups = []
        current = [dark_cols[0]]
        for x in dark_cols[1:]:
            if x == current[-1] + 1:
                current.append(x)
            else:
                groups.append(current)
                current = [x]
        groups.append(current)
        print(f"Detected vertical lines at X:")
        for g in groups:
            print(f"  Line at X: {g[0]} to {g[-1]} (width: {len(g)})")
            
        left_border = groups[0][0]
        right_border = groups[-1][-1]
        print(f"Invoice width: {right_border - left_border} pixels (from {left_border} to {right_border})")
    print()

find_vertical_borders(r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\test_desktop_page_1.png", 800)
find_vertical_borders(r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\test_mobile_page_1.png", 800)
