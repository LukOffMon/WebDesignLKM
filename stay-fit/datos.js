/* STAY fit · datos de respaldo y conexión.
   Los datos vivos están en Supabase y los cambia el dueño desde panel/. Esto se usa si no hay señal. */
var STAYFIT = {
  api: "https://lsvyryanshcuysowlysp.supabase.co/rest/v1/rpc/",
  llave: "sb_publishable_MPgftgcKT-VTt9KxGRVP7A_K4d8r3vT", /* pública por diseño: solo abre las funciones stayfit_* */
  sitio: "https://lukoffmon.github.io/WebDesignLKM/stay-fit/",
  mapa: "https://share.google/bfn5QfdIVkXFERWqu",
  datos: {
    planes: [
      { id: "visita", nombre: "Visita", precio: 50, detalle: "Acceso por un día", visible: true },
      { id: "semana", nombre: "Semana", precio: 150, detalle: "7 días de acceso", visible: true },
      { id: "mensualidad", nombre: "Mensualidad", precio: 450, detalle: "Acceso ilimitado por 30 días", visible: true }
    ],
    inscripcion: 100,
    estudiante: { activa: true, precio: 400 },
    /* domingo a sábado; null = cerrado */
    horario: [["08:00", "14:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["08:00", "16:00"]],
    especiales: [],
    aviso: { texto: "", hasta: "" },
    telefono: "4494128353",
    whatsapp: "",
    /* del cartel del gimnasio: entran solos ese día */
    proximo: {
      desde: "2027-01-02",
      planes: [
        { id: "visita", nombre: "Visita", precio: 100, detalle: "Acceso por un día", visible: true },
        { id: "semana", nombre: "Semana", precio: 200, detalle: "7 días de acceso", visible: true },
        { id: "mensualidad", nombre: "Mensualidad", precio: 500, detalle: "Acceso ilimitado por 30 días", visible: true },
        { id: "anualidad", nombre: "Anualidad", precio: 5400, detalle: "Un año de acceso", visible: true }
      ],
      inscripcion: 100,
      estudiante: { activa: true, precio: 450 }
    }
  }
};
if (typeof module !== "undefined") module.exports = STAYFIT;
