/* Cofre · niveles, plan de mantenimiento y notas por modelo. Aquí se cambian los intervalos; nada de esto está regado en app.js.
   Los intervalos son de uso general y editables por carro: manda el manual. */
const PLAN = {
  MIN: 20, MAX: 80,
  niveles: {
    aceite:      { n: "Aceite", c: "#cf8a22", guia: "aceite", fijo: ["gas", "diesel", "hibrido"],
      bajo: "Rellena poco a poco, con el aceite que pide tu manual, y vuelve a medir. Si baja seguido, busca fuga o consumo.",
      alto: "Hay aceite de más. No lo ignores: puede hacer espuma y dañar sellos. Pide que drenen el sobrante." },
    refrigerante:{ n: "Anti­congelante", c: "#2fb894", guia: "refrigerante", fijo: ["gas", "diesel", "hibrido", "electrico"],
      bajo: "Rellena solo con el motor frío y el anticongelante correcto. Si vuelve a bajar, hay fuga.",
      alto: "Un poco arriba suele salir solo por el tapón. Si sube sin que hayas rellenado, llévalo a revisar." },
    frenos:      { n: "Frenos", c: "#f0dc86", guia: "frenos", fijo: ["gas", "diesel", "hibrido", "electrico"],
      bajo: "No basta con rellenar. Baja cuando se gastan las balatas o cuando hay fuga: revísalo antes de seguir usando el carro.",
      alto: "Está arriba del máximo. Puede derramarse y daña la pintura; pide que lo ajusten." },
    limpiaparabrisas: { n: "Limpia­parabrisas", c: "#6fc3ee", guia: "limpiaparabrisas", libre: true, fijo: ["gas", "diesel", "hibrido", "electrico"],
      bajo: "Rellena con líquido limpiaparabrisas. Este sí es de llenar y listo." },
    direccion:   { n: "Dirección", c: "#cf4a3d", guia: "direccion", fijo: [],
      bajo: "Rellena con el fluido que indica el tapón y busca humedad en mangueras y cremallera.",
      alto: "Hay fluido de más. Retira el sobrante con una jeringa limpia." },
    adblue:      { n: "AdBlue", c: "#b9c9f3", guia: null, libre: true, fijo: [],
      bajo: "Rellena pronto: sin AdBlue muchos diésel no vuelven a encender." }
  },
  /* comb: en qué motores aplica. tipo "tramite": se maneja por fecha de vencimiento. */
  tareas: [
    { id: "aceite", n: "Aceite de motor y filtro", km: 10000, m: 12, comb: ["gas", "diesel", "hibrido"], guia: "aceite" },
    { id: "revision", n: "Revisión de niveles, llantas y luces", km: 0, m: 1, guia: "mensual" },
    { id: "rotacion", n: "Rotación de llantas", km: 10000, m: 0, guia: "llantas" },
    { id: "alineacion", n: "Alineación y balanceo", km: 10000, m: 12, guia: "llantas" },
    { id: "balatas", n: "Revisión de balatas y discos", km: 10000, m: 12, guia: "frenos" },
    { id: "liqfrenos", n: "Cambio de líquido de frenos", km: 0, m: 24, guia: "frenos" },
    { id: "filaire", n: "Filtro de aire del motor", km: 20000, m: 24, comb: ["gas", "diesel", "hibrido"], guia: "filtros" },
    { id: "filcabina", n: "Filtro de cabina", km: 15000, m: 12, guia: "filtros" },
    { id: "bujias", n: "Bujías", km: 60000, m: 0, comb: ["gas", "hibrido"] },
    { id: "filcomb", n: "Filtro de diésel", km: 30000, m: 24, comb: ["diesel"] },
    { id: "refri", n: "Cambio de anticongelante", km: 60000, m: 48, guia: "refrigerante" },
    { id: "transmision", n: "Aceite de transmisión", km: 60000, m: 0, comb: ["gas", "diesel", "hibrido"] },
    { id: "banda", n: "Revisión de banda de accesorios", km: 40000, m: 36, comb: ["gas", "diesel", "hibrido"] },
    { id: "bateria", n: "Prueba de batería de 12 V", km: 0, m: 12, guia: "bateria" },
    { id: "plumas", n: "Plumas limpiaparabrisas", km: 0, m: 12, guia: "limpiaparabrisas" },
    { id: "seguro", n: "Seguro", km: 0, m: 12, tipo: "tramite" },
    { id: "refrendo", n: "Refrendo o tenencia", km: 0, m: 12, tipo: "tramite" },
    { id: "verificacion", n: "Verificación vehicular", km: 0, m: 6, tipo: "tramite" }
  ],
  /* Notas para modelos concretos. Solo se agrega lo que tenga fuente; lo dudoso se dice. */
  notas: [
    { marca: "BMW", modelo: /\b(116i|118i)\b/i, de: 2015, a: 2019,
      ficha: { litros: "4.25", tanque: "52" },
      texto: "Motor B38 de 3 cilindros con cadena, no banda de distribución. Catálogos de lubricantes listan 4.25 L de aceite con filtro, aunque otras fuentes dicen 4.5 L: rellena por partes y mide. Esos catálogos citan cambios cada 25,000 km o 24 meses; aquí se propone antes, cada 10,000 km o 12 meses. Confirma con tu manual. Muchos BMW no traen varilla: el nivel se mide en la pantalla." }
  ]
};
