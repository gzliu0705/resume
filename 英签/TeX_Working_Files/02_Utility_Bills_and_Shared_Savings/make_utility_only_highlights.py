import fitz
source='sources/a01.pdf'
out='sources/a01_utility_only_highlighted_corrected.pdf'
colours={'electricity':(1.0,0.94,0.20),'gas':(1.0,0.62,0.18)}
rows={'electricity':[(0,371.8),(1,256.4),(2,179.5)],'gas':[(0,641.0),(1,275.7),(2,333.3)]}
doc=fitz.open(source)
for category, positions in rows.items():
    for page_number, centre_y in positions:
        page=doc[page_number]
        page.draw_rect(fitz.Rect(35,centre_y-7,page.rect.width-35,centre_y+7),color=None,fill=colours[category],fill_opacity=0.25,overlay=True)
doc.save(out,garbage=4,deflate=True)
