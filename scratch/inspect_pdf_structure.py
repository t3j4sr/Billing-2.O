from pypdf import PdfReader

def inspect_structure(filepath):
    print(f"=== Structuring {filepath} ===")
    reader = PdfReader(filepath)
    print("Number of pages:", len(reader.pages))
    for i, page in enumerate(reader.pages):
        print(f"Page {i+1}:")
        print("Keys:", page.keys())
        if '/Resources' in page:
            res = page['/Resources']
            print("  Resources keys:", res.keys())
            if '/XObject' in res:
                xo = res['/XObject']
                print("  XObjects keys:", xo.keys())
                for k, v in xo.items():
                    print(f"    {k}: Subtype={v.get('/Subtype')}")
            if '/Font' in res:
                f = res['/Font']
                print("  Fonts keys:", f.keys())
                for k, v in f.items():
                    print(f"    {k}: Subtype={v.get('/Subtype')}, BaseFont={v.get('/BaseFont')}")
    print()

inspect_structure("google.pdf")
inspect_structure("Google (1).pdf")
