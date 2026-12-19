import pymupdf as pdf
from pathlib import Path
import re,json
root=Path('archive/img')
docs={f.name:len(pdf.open(f)) for f in root.glob("*.pdf")}
d=pdf.open(root/'Floor Plan Crown Booklet 7.0-compressed.pdf')
sheets=[]
for page in range(3,46):
    p=d[page-1]
    txt=" ".join(p.get_text().split())
    original=p.get_pixmap(matrix=pdf.Matrix(2,2),clip=pdf.Rect(20,20,1330,826))
    stored=pdf.Pixmap('research/plans/'+str(page)+'.png')
    assert original.digest==stored.digest
    row={'page':page,'sourceRasterMatch':True}
    if page>=5:
        tower=int(re.search(r'WING (\d)',txt)[1])
        unit=re.search(r'Unit Type ([A-F]) • (\d)BHK \+ (\d)T',txt)
        if unit:
            row.update(tower='T'+str(tower),type=unit[2]+' BHK · '+unit[3]+' toilets',label='Unit '+unit[1],detail=txt[:116])
        else:
            floors=re.search(r'Typical Floor (.*?) Floor',txt)
            row.update(tower='T'+str(tower),type='Floor layouts',detail=floors[1] if floors else ('1st' if tower==4 else '5th'))
    sheets.append(row)
Path('audit/booklet.json').write_text(json.dumps({'files':docs,'sheets':sheets},indent=2),encoding='utf8')
