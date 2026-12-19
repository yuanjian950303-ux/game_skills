from pathlib import Path
from base64 import b64encode
import json
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
js=(root/'game.js').read_text()
media={}
for k in ['ace','port','valley','atlas','profile','shot1','shot2','shot3','rush','siege']:
 f,mime=('mp3','audio/mpeg') if k in ['rush','siege'] or k.startswith('shot') else ('png','image/png')
 media[k]=f'data:{mime};base64,'+b64encode((root/'assets'/f'{k}.{f}').read_bytes()).decode()
(root/'local.js').write_text('window.localArt='+json.dumps({k:media[k] for k in ['profile','shot1','shot2','shot3']})+';')
html=html.replace('<script src="local.js"></script>','')
html=html.replace('src="assets/ace.png"','id="portrait"')
js=js.replace("'assets/'+n+'.png'","media[n]").replace("'assets/'+k+'.mp3'","media[k]")
js="'use strict';const media="+json.dumps(media)+";document.getElementById('portrait').src=media.ace;\n"+js
for name,code in [('world',(root/'world.js').read_text()),('game',js)]:
 html=html.replace(f'<script src="{name}.js"></script>','<script>'+code.replace('</script','<\\/script')+'</script>')
html+='\n<!-- Three.js\n'+(root/'src/three-LICENSE.txt').read_text()+'-->'
(root/'dist').mkdir(exist_ok=True)
(root/'dist'/'裂谷突击.html').write_text(html)
