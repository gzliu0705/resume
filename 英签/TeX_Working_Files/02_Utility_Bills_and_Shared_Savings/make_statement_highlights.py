import fitz

source = 'sources/a01.pdf'
output = 'sources/a01_highlighted_v3.pdf'

# Colours are transparent so that every character remains legible.
colours = {
    'electricity': (1.0, 0.94, 0.20),
    'gas': (1.0, 0.62, 0.18),
    'liu': (0.45, 0.85, 0.50),
    'wang': (0.40, 0.68, 1.0),
}
rows = {
    'wang': [(0, 179.5), (0, 275.7), (0, 333.3), (0, 525.7), (0, 602.6), (0, 718.0), (1, 294.9), (1, 333.3), (1, 391.0), (1, 468.0), (1, 506.4), (1, 698.7)],
    'liu': [(0, 218.0), (0, 294.9), (0, 352.6), (0, 544.9), (0, 583.4), (0, 660.3), (1, 179.5), (1, 314.1), (1, 352.6), (1, 410.3), (1, 448.7), (1, 487.2), (1, 525.7), (1, 718.0)],
    'electricity': [(0, 371.8), (1, 256.4), (2, 179.5)],
    'gas': [(0, 660.3), (1, 275.7), (2, 333.3)],
}
document = fitz.open(source)
for category, positions in rows.items():
    for page_number, centre_y in positions:
        page = document[page_number]
        rectangle = fitz.Rect(35, centre_y - 7, page.rect.width - 35, centre_y + 7)
        page.draw_rect(rectangle, color=None, fill=colours[category], fill_opacity=0.25, overlay=True)
try:
    document.save(output, garbage=4, deflate=True)
except Exception as error:
    print(f'Could not refresh {output}: {error}')

# Shared-savings appendix: retain only the two account-holder contribution colours.
savings_only = 'Joint_Statement_Savings_Only_Original_Corrected.pdf'
document = fitz.open(source)
for category in ('liu', 'wang'):
    for page_number, centre_y in rows[category]:
        page = document[page_number]
        rectangle = fitz.Rect(35, centre_y - 7, page.rect.width - 35, centre_y + 7)
        page.draw_rect(rectangle, color=None, fill=colours[category], fill_opacity=0.25, overlay=True)
document.save(savings_only, garbage=4, deflate=True)
