import fitz
from pathlib import Path

source = Path('Liu_Statement_Appendix.pdf')
output = Path('Liu_Statement_Appendix_English_Highlighted.pdf')
colours = {
    'electricity': (1.0, 0.94, 0.20),
    'gas': (1.0, 0.62, 0.18),
    'liu': (0.45, 0.85, 0.50),
    'wang': (0.40, 0.68, 1.0),
}
# Appendix pages 5–7 (zero-indexed 4–6); row numbers are local to the original statement page.
rows = {
    4: {
        'wang': [1, 6, 9, 19, 23, 29],
        'liu': [3, 7, 10, 20, 22, 26],
        'electricity': [11],
        'gas': [25],
    },
    5: {
        'wang': [7, 9, 12, 16, 18, 28],
        'liu': [1, 8, 10, 13, 15, 17, 19, 29],
        'electricity': [5],
        'gas': [6],
    },
    6: {
        'electricity': [1],
        'gas': [9],
    },
}

def horizontal_boundaries(page):
    ys = []
    for drawing in page.get_drawings():
        for item in drawing['items']:
            if item[0] == 'l':
                a, b = item[1], item[2]
                if abs(a.y - b.y) < 0.1 and abs(b.x - a.x) > 400:
                    ys.append(round(a.y, 2))
    return sorted(set(ys))

document = fitz.open(source)
for page_number, categories in rows.items():
    page = document[page_number]
    lines = horizontal_boundaries(page)
    # Lines[0] = table top; Lines[1] = bottom of table header.
    for category, row_numbers in categories.items():
        for row in row_numbers:
            y0 = lines[row]
            y1 = lines[row + 1]
            page.draw_rect(
                fitz.Rect(28.0, y0 + 0.25, 567.2, y1 - 0.25),
                color=None,
                fill=colours[category],
                fill_opacity=0.24,
                overlay=True,
            )
try:
    document.save(output, garbage=4, deflate=True)
except Exception as error:
    print(f'Could not refresh {output}: {error}')

# Joint-account appendix: export only the three translated statement pages and
# retain only the account-holder contribution highlights (green / blue).
savings_only = Path('Joint_Statement_Savings_Only_English_Corrected.pdf')
source_document = fitz.open(source)
joint_document = fitz.open()
joint_document.insert_pdf(source_document, from_page=4, to_page=6)
for page_number, categories in rows.items():
    page = joint_document[page_number - 4]
    lines = horizontal_boundaries(page)
    for category in ('liu', 'wang'):
        for row in categories.get(category, []):
            y0 = lines[row]
            y1 = lines[row + 1]
            page.draw_rect(
                fitz.Rect(28.0, y0 + 0.25, 567.2, y1 - 0.25),
                color=None,
                fill=colours[category],
                fill_opacity=0.24,
                overlay=True,
            )
joint_document.save(savings_only, garbage=4, deflate=True)
print(output.resolve())
