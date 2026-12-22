# contornos de letras (Montserrat Black Italic) para extruir el letrero en 3D
import sys,json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont(sys.argv[1]);gs=f.getGlyphSet();cm=f.getBestCmap();u=f['head'].unitsPerEm;out={}
for ch in "CRISPYLUBOFT":
    p=DecomposingRecordingPen(gs);g=gs[cm[ord(ch)]];g.draw(p)
    out[ch]={"w":round(g.width/u,3),"c":[[op]+[round(v/u,3) for pt in a for v in pt] for op,a in p.value]}
open(sys.argv[2],'w').write("// Contornos de Montserrat Black Italic (OFL). Generado con fontTools.\nexport default "+json.dumps(out,separators=(',',':'))+";\n")
