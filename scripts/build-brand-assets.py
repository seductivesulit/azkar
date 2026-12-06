from PIL import Image, ImageOps, ImageDraw
from pathlib import Path
import hashlib
root=Path(__file__).resolve().parents[1]
p=root/'public'/'brand'
im=Image.open(p/'azkar-original.webp').convert('RGB')
assert im.size==(1376,768)
# Exact source emblem, not redrawn. Preserve metallic contours and use matching forest surround.
emblem=im.crop((478,88,890,488))
emblem=ImageOps.contain(emblem,(220,220),Image.Resampling.LANCZOS)
icon=Image.new('RGB',(256,256),(15,35,27))
# Soft edge blending removes the visible crop seam.
mask=Image.new('L',emblem.size)
pix=mask.load()
for y in range(emblem.height):
 for x in range(emblem.width):
  pix[x,y]=min(255,int(255*min(x,y,emblem.width-1-x,emblem.height-1-y)/12))
icon.paste(emblem,((256-emblem.width)//2,(256-emblem.height)//2),mask)
icon.save(p/'azkar-icon.png',optimize=True)
icon.convert('RGBA').save(root/'src'/'app'/'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])
icon.resize((180,180),Image.Resampling.LANCZOS).save(root/'src'/'app'/'apple-icon.png',optimize=True)
print('BRAND',hashlib.sha256((p/'azkar-original.webp').read_bytes()).hexdigest())
