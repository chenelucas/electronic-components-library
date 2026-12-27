# Compress only photo rendition in the local review file; the original project files remain untouched.
import sys,json,base64,gzip,re,io
from pathlib import Path
from PIL import Image
src,dest=map(Path,sys.argv[1:3])
s=src.read_text(encoding='utf8')
m=re.search(r'atob\("([A-Za-z0-9+/=]+)"\)',s);assert m
j=json.loads(gzip.decompress(base64.b64decode(m.group(1))))
changed=0
for k,v in list(j['ASSETS'].items()):
 if v.startswith('data:image/svg+xml'):continue
 raw=base64.b64decode(v.split(',',1)[1]);im=Image.open(io.BytesIO(raw))
 im.thumbnail((950,950),Image.Resampling.LANCZOS)
 if im.mode!='RGB':
  if 'A' in im.mode:
   bg=Image.new('RGB',im.size,'white');bg.paste(im.convert('RGBA'),mask=im.convert('RGBA').getchannel('A'));im=bg
  else:im=im.convert('RGB')
 b=io.BytesIO();im.save(b,format='JPEG',quality=83,optimize=True)
 if len(b.getvalue())<len(raw):
  j['ASSETS'][k]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode();changed+=1
buf=gzip.compress(json.dumps(j,ensure_ascii=False,separators=(',',':')).encode('utf8'),compresslevel=9)
s=s[:m.start(1)]+base64.b64encode(buf).decode()+s[m.end(1):]
s=s.replace('未公开发布。','照片仅在此离线预览中等比缩放/压缩，完整候选保留原素材及许可。未公开发布。')
dest.write_text(s,encoding='utf8')
print(json.dumps({'devices':sum(not k.startswith('package-') for k in j['DATA']),'packages':sum(k.startswith('package-') for k in j['DATA']),'compressedPhotoRenditions':changed,'bytes':dest.stat().st_size}))
