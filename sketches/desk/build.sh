#!/bin/bash
# desk.html = the page with the figure and the scene pasted in; shot.png = a still of it (pass a frame number)
S="$(cd "$(dirname "$0")" && pwd)"
python3 - <<PY
s=open('$S/desk.src.html').read()
s=s.replace('/*FIGURE*/', open('$S/figure.js').read()).replace('/*SCENE*/', open('$S/scene.js').read().split("if (typeof module")[0])
open('$S/desk.html','w').write(s)
PY
google-chrome-stable --headless=new --disable-gpu --hide-scrollbars --window-size=728,1006 --screenshot=$S/shot.png "file://$S/desk.html?f=${1:-2}" 2>&1 | grep -i "error"
python3 -c "
from PIL import Image
import re
H=4*int(re.search(r'SH = (\d+)',open('$S/scene.js').read()).group(1)) # the picture's height on the page; each panel is 52 taller, and there's 8 between them
a=Image.open('$S/shot.png')
c=Image.new('RGB',(1440,2*H),'white')
c.paste(a.crop((4,36,724,36+H)).resize((1440,2*H),Image.NEAREST),(0,0)); c.save('$S/zoom-day.png')
c.paste(a.crop((4,96+H,724,96+2*H)).resize((1440,2*H),Image.NEAREST),(0,0)); c.save('$S/zoom-night.png')"
echo built
