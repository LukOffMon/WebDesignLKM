#!/bin/bash
# Rehace el documental. Uso: hazlo.sh carpeta-de-trabajo
# Antes, en esa carpeta:
#   python3 -m venv v && v/bin/pip install supertonic num2words soundfile scipy numpy tinysoundfont
#   npm i @napi-rs/canvas
#   gu.sf2 = GeneralUser GS (S. Christian Collins). Además hace falta ffmpeg.
set -e
D=$(cd "$(dirname "$0")" && pwd); T=$(cd "$1" && pwd); S="$D/../../documental"; export DOC_MODULOS="$T/x.js"; cd "$T"; mkdir -p tr
node -e "import('$D/guion.mjs').then(({CAPITULOS,TRAILER})=>console.log(JSON.stringify([...CAPITULOS,TRAILER].flatMap(c=>c.b.map((b,i)=>[c.id+'-'+String(i).padStart(3,'0'),b[0],b[1]]).filter(x=>x[1])))))" > lineas.json
v/bin/python "$D/voces.py" lineas.json vz 0 2 & v/bin/python "$D/voces.py" lineas.json vz 1 2 & wait
node "$D/linea.mjs" vz linea.json; node "$D/linea.mjs" vz linea-t.json 0 trailer; node "$D/tiempos.mjs" linea.json linea-t.json; node "$D/cartel.mjs" linea.json
v/bin/python "$D/sonido.py" linea.json vz gu.sf2 - mez.wav; v/bin/python "$D/sonido.py" linea-t.json vz gu.sf2 - mez-t.wav
seq 0 23 | xargs -P 4 -I{} bash -c "node '$D/cuadros.mjs' linea.json \$(printf tr/%02d.mp4 {}) \$(({}*3600)) \$(({}*3600+3600))"
node "$D/cuadros.mjs" linea-t.json t.mp4 0 99999
M="volume=1.8dB,alimiter=limit=0.84:level=false:attack=4:release=80"; V="-c:v libx264 -preset slow -tune animation -crf 33 -g 240 -pix_fmt yuv420p"
# cada trozo se comprime aparte; los cortes caen en cuadro clave
seq -f %02g 0 23 | xargs -P 4 -I{} ffmpeg -v error -y -i tr/{}.mp4 $V -threads 1 tr/f{}.mp4
for i in $(seq -f %02g 0 23); do echo "file tr/f$i.mp4"; done > une.txt
ffmpeg -v error -y -f concat -i une.txt -i mez.wav -map 0:v -map 1:a -c:v copy -af "$M" -c:a aac -b:a 72k -movflags +faststart "$S/no-se-olvida.mp4"
ffmpeg -v error -y -i t.mp4 -i mez-t.wav $V -af "$M" -c:a aac -b:a 96k -shortest -movflags +faststart "$S/avance.mp4"
node "$D/../genera.mjs"; ls -la "$S"
