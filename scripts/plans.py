import pymupdf as pdf
from pathlib import Path
d=pdf.open('archive/img/Floor Plan Crown Booklet 7.0-compressed.pdf')
Path('research/plans').mkdir(exist_ok=True)
for i in range(3,46):
    page=d[i-1]
    page.get_pixmap(matrix=pdf.Matrix(2,2),clip=pdf.Rect(20,20,1330,826)).save(f'research/plans/{i}.png')

