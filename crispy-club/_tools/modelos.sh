#!/bin/sh
# Une y comprime los GLB que salen de fuentes3d/comida.py. Uso: sh modelos.sh <carpeta con los .glb crudos> <carpeta con @gltf-transform/cli>
set -e
cd "$(dirname "$0")/../modelos"; C="$1"; G="$2/node_modules/.bin/gltf-transform"
une() { s=$1; shift; "$G" merge "$@" "$C/_$s.glb" --merge-scenes >/dev/null
  "$G" prune "$C/_$s.glb" "$C/_$s.glb" >/dev/null
  "$G" meshopt "$C/_$s.glb" "$s.glb" --level medium >/dev/null; }
une pollo "$C/pierna.glb" "$C/muslo.glb" "$C/pechuga.glb" "$C/ala.glb" &
une burger "$C/panabajo.glb" "$C/filete.glb" "$C/aderezo.glb" "$C/verdura.glb" "$C/panarriba.glb" &
cp "$C/snacks.glb" "$C/_snacks.glb"; "$G" meshopt "$C/_snacks.glb" snacks.glb >/dev/null &
une extras "$C/bisquet.glb" "$C/pure.glb" "$C/macarron.glb" "$C/crema.glb" &
wait
