// Qué pintura lleva cada producto. Las pinturas viven en img/p/<clave>.webp y sus medidas en img/p/medidas.json.
import fs from "node:fs";
const medidas = JSON.parse(fs.readFileSync(new URL("../img/p/medidas.json", import.meta.url), "utf8"));

// Las reglas más específicas preceden a las de grupo. Un nombre nuevo sin dibujo detiene la generación.
const tipos={
 manos:/^Aceite[s]? (Mennen|Jaloma)|Crema corporal|Jabón líquido/, aceite:/^Aceite/,cubeta:/Manteca/,arroz:/^Arroz/,bulto:/Azúcar/,
 bote:/Sal .*bote|Polvo para|Polvo Ajax|Sustituto/,sal:/^Sal /,tira:/Knorr|Consomate|Riko/,especias:/Mi Arroz|Jamaica|Canela|Levadura|Tajín/,grano:/Soya/,
 harina:/Harina|Maizena/,vainilla:/Vainilla Tropical/,atun:/Atún/,sardina:/Sardina/,frijol:/Frijol/,pure:/Puré/,verdura:/Chícharo|Elote|Ensalada|Maíz pozolero/,lata:/Chiles|Chipotle|Nachos|Latota/,
 vinagre:/Vinagre/,mayo:/Mayonesa/,mostaza:/Mostaza/,tomate:/Catsup|Clamato|V8/,fresa:/Mermelada/,salsa:/^Salsa|Chamoy/,mole:/Mole/,sopa:/Maruchan vaso/,ramen:/Ramen/,pasta:/Pasta Yemina/,
 agua:/Agua natural/,jugo:/^Jugo/,"te-helado":/Arizona/,suero:/Suero|Gatorade/,energia:/Energizante/,te:/Té Mc/,cafe:/Nescafé|Café Marino/,chocolate:/Choco/,leche:/Leche/,crema:/Media crema/,huevo:/Huevo/,cereal:/Cereal/,avena:/Avena/,
 galleta:/Galletas/,tostadas:/Tostadas|Palomitas/,alimento:/Alimento/,dulce:/Dulces/,cajita:/Gelatina|Flan|Preservativos|Laminillas|Pastilla sanitaria|Agua en polvo/,
 polvo:/Detergente en polvo/,liquido:/Detergente líquido/,suavizante:/Suavizante/,jabon:/Jabón de/,cloro:/Cloro/,limpia:/Limpiador|Lavatrastes/,fibra:/Fibra/,escoba:/Escoba/,trapeador:/Trapeador/,pinzas:/Pinzas/,cordel:/Tendedero/,
 papel:/Papel higiénico/,servilleta:/Servilletas|Pañuelos/,toalla:/Servitoalla/,aluminio:/aluminio/,vasos:/Vasos/,platos:/Charolas|Platos/,cuchara:/Cucharas/,tenedor:/Tenedores/,bolsas:/Bolsa/,
 shampoo:/Shampoo|Enjuague|Crema para peinar/,gel:/^Gel para/,dental:/Pasta dental/,cepillo:/Cepillo dental/,spray:/Desodorante|Insecticida/,rastrillo:/Rastrillo/,toallas:/Toallas/,panal:/Pañales/,talco:/Talco/,
 croquetas:/Croquetas/,pilas:/Pilas/,encendedor:/Encendedor/,cerillos:/Cerillos/,vela:/Veladora/,foco:/Focos/,carbon:/Carbón/,pegamento:/Kola/
};
export function tipo({ nombre, grupo }) {
  const clave = Object.keys(tipos).find((k) => tipos[k].test(nombre)) || (grupo === "Botiquín" && "medicina");
  if (!medidas[clave]) throw Error("Falta ilustrar " + nombre);
  return clave;
}
export function dibujo(id, b = "", clase = "arte", antes = false) {
  const [w, h] = medidas[id];
  return `<img class="${clase}" src="${b}img/p/${id}.webp" width="${w}" height="${h}" alt=""${antes ? "" : ' loading="lazy"'} decoding="async">`;
}
