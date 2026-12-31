"""Preserve original assets, produce compact lossless mixed-format atlas payload."""
import base64, io, json, pathlib, hashlib, gzip
from PIL import Image
root=pathlib.Path(__file__).resolve().parent
src=json.loads((root/'vfx-assets.json').read_text())
dst={}
for k,a in src.items():
 old=base64.b64decode(a['png'].split(',')[1])
 im=Image.open(io.BytesIO(old)).convert('RGBA')
 out=io.BytesIO()
 im.save(out,format='WEBP',lossless=True,method=6,exact=True)
 new=out.getvalue()
 assert Image.open(io.BytesIO(new)).convert('RGBA').tobytes()==im.tobytes(), k
 dst[k]={**a,'png': 'data:image/webp;base64,'+base64.b64encode(new).decode() if len(new)<len(old) else a['png']}
 print(k, len(old),len(base64.b64decode(dst[k]['png'].split(',')[1])),hashlib.sha256(im.tobytes()).hexdigest())
(root/'vfx-assets-161.json').write_text(json.dumps(dst,separators=(',',':'),ensure_ascii=False)+'\n')
print('Pixel-exact',len(src),'atlases;',sum(len(base64.b64decode(a['png'].split(',')[1])) for a in src.values()),'->',sum(len(base64.b64decode(a['png'].split(',')[1])) for a in dst.values()))
