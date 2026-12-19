import pymupdf as pdf
from pathlib import Path
for file in Path("archive/img").glob("*.pdf"):
    d=pdf.open(file)
    stem='research/'+file.stem
    with open(stem+'.txt','w',encoding='utf8') as out:
        for i,p in enumerate(d,1):
            print(i,p.get_text().replace('\n',' '),file=out)
            if file.name.startswith("Crown"):
                Path('archive/'+file.stem).mkdir(exist_ok=True)
                for x,mask,w,h,*other in p.get_images():
                    if w>=650:
                        pic=d.extract_image(x)
                        Path(f'archive/{file.stem}/{i}-{x}.'+pic['ext']).write_bytes(pic['image'])
    print(file,len(d))
