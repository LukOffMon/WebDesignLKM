/* Entorno de luz (cajas de luz tipo estudio de comida) y carga de texturas. */
import * as T from "./vendor/three.min.js";
export function entorno(renderer) {
  const s = new T.Scene(), caja = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: new T.Color("#5a3626").multiplyScalar(.8), side: T.BackSide })));
  caja("#fff1d6", 9, 7, 3, -3, 8, -5); caja("#ffd9a0", 5, 2.5, 6, 8, 4, 2); caja("#ffe8d0", 3, 2, 7, -8, 3, 3); caja("#ff8a50", 1.6, 10, 2, 0, 1.5, -9); caja("#fff4e2", 2.4, 9, 5, 0, 3, 9);
  const p = new T.PMREMGenerator(renderer), r = p.fromScene(s, .03).texture; p.dispose(); return r;
}
export async function texturas(aniso = 4) {
  const L = new T.TextureLoader().setPath(new URL("./tex/", import.meta.url).href), c = async (f, srgb) => { const t = await L.loadAsync(f); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = aniso; return t; };
  const [color, normal, rug, corte, orilla, grano, pep] = await Promise.all([c("pizza-color.webp", 1), c("pizza-normal.webp"), c("pizza-rugosidad.webp"), c("corte.webp", 1), c("corte-orilla.webp", 1), c("grano-normal.webp"), c("pepperoni.webp", 1)]);
  grano.wrapS = grano.wrapT = T.RepeatWrapping; return { color, normal, rug, corte, orilla, grano, pep };
}
