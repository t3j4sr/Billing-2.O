from PIL import Image

def get_dims(filepath):
    im = Image.open(filepath)
    print(f"{filepath}: {im.size} (width, height)")

get_dims(r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\google_page_1.png")
get_dims(r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\e0c232c6-3f7a-468d-b978-45f36f7e263e\google_1_page_1.png")
