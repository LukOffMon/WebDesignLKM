/*
 * Caja de herramientas de LKM’r y motor de asignación.
 * Fuente única: la usan la página (desarrollo-web/), el script diagnostico.mjs y Claude al construir un sitio nuevo.
 * Para agregar una herramienta: súmala a HERRAMIENTAS con su regla en REGLAS. Para cambiar un precio, cámbialo aquí
 * y en el sitio de ese producto.
 */
(function (raiz) {
  "use strict";
  var VERSION = "2026-12-13";

  var GIROS = {
    restaurante: "Restaurante, bar, café, cantina o antro con mesas",
    "comida-llevar": "Comida para llevar o a domicilio (pizzería, taquería, antojitos)",
    tienda: "Tienda o catálogo (perfumería, boutique, celulares, muebles)",
    autos: "Lote de autos o motos",
    citas: "Servicio con cita (barbería, uñas, pestañas, spa, tatuajes)",
    salud: "Salud (dentista, veterinaria, fisioterapia, consultorio)",
    profesional: "Despacho profesional (abogados, contadores, agencias)",
    oficio: "Oficio o trabajo a medida (carpintería, taller, instalaciones)",
    otro: "Otro"
  };
  var SN = [["si", "Sí"], ["no", "No"], ["", "No sé"]];

  /* Lo que se pregunta del lugar: su disposición y su forma de trabajar. */
  var PREGUNTAS = [
    { k: "negocio", tipo: "texto", grupo: "El lugar", texto: "Nombre del negocio" },
    { k: "giro", tipo: "sel", grupo: "El lugar", texto: "Giro", op: Object.keys(GIROS).map(function (g) { return [g, GIROS[g]]; }) },
    { k: "sucursales", tipo: "num", grupo: "El lugar", texto: "Sucursales", min: 1, max: 50, def: 1 },
    { k: "mesas", tipo: "sn", grupo: "Cómo atiende", texto: "¿Atiende clientes sentados en mesas?" },
    { k: "para_llevar", tipo: "sn", grupo: "Cómo atiende", texto: "¿Vende para llevar o a domicilio?" },
    { k: "citas", tipo: "sn", grupo: "Cómo atiende", texto: "¿Trabaja con citas o reservas?" },
    { k: "sillas", tipo: "num", grupo: "Cómo atiende", texto: "Personas que atienden citas a la vez (sillas, camas, consultorios)", min: 1, max: 30, def: 1 },
    { k: "urgencias", tipo: "sn", grupo: "Cómo atiende", texto: "¿Atiende urgencias?" },
    { k: "catalogo", tipo: "sel", grupo: "Qué vende", texto: "Productos", op: [["ninguno", "No vende productos sueltos o vende comida"], ["fijo", "Productos que casi no cambian"], ["cambia", "Inventario que entra y sale cada semana"]] },
    { k: "carta_con_precios", tipo: "sn", grupo: "Qué vende", texto: "¿Tiene carta o lista de precios real (foto o PDF)?" },
    { k: "fotos_reales", tipo: "sn", grupo: "Qué vende", texto: "¿Tiene fotos reales del lugar y de lo que vende?" },
    { k: "transferencias", tipo: "sn", grupo: "Cómo cobra", texto: "¿Le pagan por transferencia?" },
    { k: "whatsapp_fuera_horario", tipo: "sn", grupo: "Cómo le llegan", texto: "¿Le escriben por WhatsApp cuando no puede contestar (de noche o en pleno servicio)?" },
    { k: "lo_buscan", tipo: "sn", grupo: "Cómo le llegan", texto: "¿Sus clientes lo buscan o comparan en Google o en una IA antes de ir?" },
    { k: "resenas_pocas", tipo: "sn", grupo: "Cómo le llegan", texto: "¿Tiene pocas reseñas en Google para lo que vende?" },
    { k: "clientes_regresan", tipo: "sn", grupo: "Cómo le llegan", texto: "¿Sus clientes regresan seguido?" },
    { k: "redes", tipo: "sn", grupo: "Cómo le llegan", texto: "¿Publica o quiere publicar en redes con constancia?" },
    { k: "impresos", tipo: "sn", grupo: "Cómo le llegan", texto: "¿Usa mostrador, bolsas, volantes, lonas o tarjetas?" },
    { k: "equipo", tipo: "sn", grupo: "Quién opera", texto: "¿Tiene equipo (meseros, cocina, empleados) que usaría el celular para trabajar?" },
    { k: "tecnologia", tipo: "sel", grupo: "Quién opera", texto: "Cómo se lleva con la tecnología", op: [["bajo", "Lo justo: WhatsApp y llamadas"], ["medio", "Usa apps comunes sin problema"], ["alto", "Le gustan los sistemas y los datos"]] },
    { k: "marco", tipo: "sel", grupo: "Quién opera", texto: "Cómo trabaja hoy", op: [["whatsapp", "Todo por WhatsApp"], ["papel", "Cuaderno, papel y memoria"], ["sistema", "Ya usa un sistema o punto de venta"], ["celular", "Quiere manejar todo desde su celular"]] },
    { k: "senal_mala", tipo: "sn", grupo: "Quién opera", texto: "¿Falla la señal o el internet en el lugar?" },
    { k: "presupuesto", tipo: "sel", grupo: "Presupuesto", texto: "Lo que puede pagar al mes en servicios", op: [["0", "Solo el sitio, pago único"], ["500", "Hasta $500 al mes"], ["1500", "Hasta $1,500 al mes"], ["3000", "Hasta $3,000 al mes"], ["", "Lo que haga falta"]] }
  ];

  var P = function (h) { return "../" + h + "/"; };

  /* tipo: base = va en todo sitio; sitio = se construye dentro del sitio (pago único); servicio = producto con mensualidad. */
  var HERRAMIENTAS = [
    { id: "base-sitio", tipo: "base", nombre: "Sitio rápido, mobile first", que: "HTML, CSS y JS sin frameworks, fuentes propias, sin cookies ni analítica. Abre al instante en datos móviles.", visto: [["Todos los sitios", ""]] },
    { id: "base-seo", tipo: "base", nombre: "SEO local y para IA", que: "Título y descripción por página, canonical, Open Graph, JSON-LD (negocio, horario, carta o servicio, preguntas), sitemap, IndexNow y llms.txt.", visto: [["Productos LKM’r", P("voztrella")]] },
    { id: "base-wa", tipo: "base", nombre: "WhatsApp con mensaje armado", que: "Cada botón abre WhatsApp con el texto ya escrito: qué quiere, de qué página viene y, si aplica, su pedido.", visto: [["Sabrosos Pizza", P("sabrosos-pizza")]] },
    { id: "base-ficha", tipo: "base", nombre: "Ficha de herramientas y propuesta", que: "Documento para el dueño: qué se usó, qué no y por qué, con costos. Va en la carpeta del cliente (HERRAMIENTAS.md) y en su propuesta.", visto: [["El Yuca (entrega)", P("el-yuca")], ["Cantina Real (plan)", P("cantina-real")]] },

    { id: "carta", tipo: "sitio", nombre: "Carta o lista de precios", que: "La carta completa, por categorías, con extras y alérgenos. Sin carta real no se publican precios: dice «precio en barra».", sirve: "Comida y bebida, o cualquier lista de precios real.", noSirve: "Negocios que cotizan cada trabajo.", visto: [["Cantina Real", P("cantina-real")], ["The Crunchy Corner", P("crunchy-corner")], ["El Yuca", P("el-yuca")]] },
    { id: "pedido-wa", tipo: "sitio", nombre: "Carrito con ticket de WhatsApp", que: "El cliente arma su pedido y llega a WhatsApp como ticket ordenado, con total y forma de pago. Sin comisión.", sirve: "Para llevar, domicilio y tiendas.", noSirve: "Solo servicio en mesa (ahí manda Rojo 87).", visto: [["Sabrosos Pizza", P("sabrosos-pizza")], ["JkJ Stock", P("jkj-stock")]] },
    { id: "pedido-grupo", tipo: "sitio", nombre: "Pedido en grupo por enlace", que: "Un enlace para que la oficina o la fiesta agregue lo suyo y llegue un solo pedido.", sirve: "Comida para llevar que piden grupos.", noSirve: "Todo lo demás.", visto: [["Sabrosos Pizza", P("sabrosos-pizza")]] },
    { id: "mesa", tipo: "sitio", nombre: "«Mi orden» y cuenta dividida", que: "En la mesa cada quien marca lo suyo y se lo enseña al mesero; al final se divide la cuenta.", sirve: "Mesas sin Rojo 87 de servicio.", noSirve: "Si ya hay comanda de Rojo 87 o no hay mesas.", visto: [["El Yuca", P("el-yuca")], ["Cantina Real", P("cantina-real")]] },
    { id: "promo-dia", tipo: "sitio", nombre: "Promo de cada día", que: "Muestra la promo de hoy con la hora local (antes de las 2 a. m. cuenta como el día anterior).", sirve: "Comida, bebida y ofertas que cambian por día.", noSirve: "Servicios con precio fijo.", visto: [["Cantina Real", P("cantina-real")], ["The Crunchy Corner", P("crunchy-corner")], ["El Yuca", P("el-yuca")]] },
    { id: "reservas-wa", tipo: "sitio", nombre: "Reserva o cita por WhatsApp", que: "Formulario corto (día, hora, personas o servicio) que llega armado a WhatsApp. Sin agenda en línea.", sirve: "Pocas reservas o mientras no hay Sillaviva o Agenda de Rojo 87.", noSirve: "Si ya hay agenda en línea.", visto: [["Cantina Real", P("cantina-real")]] },
    { id: "catalogo", tipo: "sitio", nombre: "Catálogo con ficha, filtros y comparador", que: "Productos con fotos, precio, filtros, favoritos y ficha completa.", sirve: "Tiendas y lotes con productos sueltos.", noSirve: "Comida (usa carta) o servicios.", visto: [["Car Kings", P("alan-kibsaim")], ["JkJ Stock", P("jkj-stock")]] },
    { id: "calculadora", tipo: "sitio", nombre: "Calculadora del giro", que: "La pregunta que todos hacen, resuelta: ¿cuánta pizza pido?, cochinita por kilo, presupuesto de contado, cotizador a medida.", sirve: "Casi todos los giros.", noSirve: "Cuando no hay una pregunta de números que repitan los clientes.", visto: [["Sabrosos Pizza", P("sabrosos-pizza")], ["El Yuca", P("el-yuca")], ["MiCarpintero", P("micarpintero")]] },
    { id: "juego", tipo: "sitio", nombre: "Ruleta, quiz o diccionario", que: "Algo para jugar en la mesa o al elegir: ruleta de salsas, quiz de qué auto te queda, diccionario de la casa.", sirve: "Comida, bebida y autos.", noSirve: "Salud y despachos (se ve poco serio).", visto: [["The Crunchy Corner", P("crunchy-corner")], ["El Yuca", P("el-yuca")], ["Car Kings", P("alan-kibsaim")]] },
    { id: "sucursales", tipo: "sitio", nombre: "Selector de sucursal", que: "Cada sucursal con su horario, mapa, WhatsApp y QR propios.", sirve: "Dos o más sucursales.", noSirve: "Una sola.", visto: [["El Yuca", P("el-yuca")]] },
    { id: "urgencias", tipo: "sitio", nombre: "Botón de urgencias", que: "Acceso directo a llamada o WhatsApp de guardia, separado de las consultas normales.", sirve: "Salud y despachos que atienden urgencias.", noSirve: "Si no hay guardia.", visto: [["MK Abogados", P("mk-abogados")]] },
    { id: "tarjeta", tipo: "sitio", nombre: "Tarjeta digital del dueño", que: "Página de contacto con QR para compartir en persona y guardar el contacto. Se diseña en Clabeo (clabeo/personal/) o a la medida.", sirve: "Quien vende en persona: autos, despachos, oficios, salud.", noSirve: "Negocios donde el cliente no trata con el dueño.", visto: [["MK Abogados", P("mk-abogados/tarjeta")], ["Car Kings", P("alan-kibsaim")]] },
    { id: "qr", tipo: "sitio", nombre: "Kit de QR con código de origen", que: "QR distintos para mesa, mostrador, bolsa, sticker e Instagram: el mensaje de WhatsApp dice de cuál llegó.", sirve: "Lugares con mesas, mostrador, bolsas o impresos.", noSirve: "Negocios que solo atienden en línea.", visto: [["El Yuca", P("el-yuca")], ["Sabrosos Pizza", P("sabrosos-pizza")]] },
    { id: "impresos", tipo: "sitio", nombre: "PDF de imprenta", que: "Tarjetas de mesa, posters de mostrador, volantes, stickers y parabrisas, con medidas reales y QR verificados.", sirve: "Quien tiene mostrador, mesas o lonas.", noSirve: "Negocios solo en línea.", visto: [["El Yuca", P("el-yuca")], ["Car Kings", P("alan-kibsaim")]] },
    { id: "redes", tipo: "sitio", nombre: "Kit para redes", que: "Posters, historias y reels generados con los datos del sitio, listos para publicar.", sirve: "Quien publica o quiere publicar con constancia.", noSirve: "Si nadie va a subirlos.", visto: [["Cantina Real", P("cantina-real")], ["Sabrosos Pizza", P("sabrosos-pizza")]] },
    { id: "pwa", tipo: "sitio", nombre: "Instalable y sin señal", que: "Service worker: el sitio abre aunque se caiga el internet y se instala como app.", sirve: "Mala señal, carta en mesa o clientes que regresan.", noSirve: "Sitios que se visitan una vez.", visto: [["El Yuca", P("el-yuca")], ["Sabrosos Pizza", P("sabrosos-pizza")]] },

    { id: "rojo87", tipo: "servicio", nombre: "Rojo 87", que: "La luz roja del restaurante: carta, comanda, Luz Roja, agenda y regreso.", sirve: "Restaurantes, bares, cafés y antros.", noSirve: "Otros giros.", href: "https://lukoffmon.github.io/LKMLPR/rojo87/", precio: "Carta $290 · Servicio $690 · Completo $1,290 · Cadena $990 por sucursal al mes. Primer mes $20." },
    { id: "clabeo", tipo: "servicio", nombre: "Clabeo", que: "Tarjeta de transferencia con tu logo: CLABE validada, botones de copiar y QR.", sirve: "Quien cobra por transferencia.", noSirve: "Quien no recibe transferencias.", href: P("clabeo"), precio: "Por cotizar." },
    { id: "veraspei", tipo: "servicio", nombre: "Veraspei", que: "Verifica el pago contra el CEP de Banxico antes de entregar.", sirve: "Quien entrega después de una transferencia.", noSirve: "Quien no recibe transferencias.", href: P("veraspei"), precio: "$149 al mes sobre Clabeo · $249 con Clabeo." },
    { id: "voztrella", tipo: "servicio", nombre: "Voztrella", que: "Reseñas de Google dictadas por voz desde una placa.", sirve: "Pocas reseñas y clientes en persona.", noSirve: "Quien ya tiene muchas reseñas.", href: P("voztrella"), precio: "$490 de alta + $190 al mes." },
    { id: "sillaviva", tipo: "servicio", nombre: "Sillaviva", que: "Agenda por silla con apartado verificado y lista de espera.", sirve: "Barberías, uñas, spas, dentistas, tatuadores.", noSirve: "Restaurantes (Rojo 87) y negocios sin citas.", href: P("sillaviva"), precio: "$290 al mes + $90 por silla extra." },
    { id: "vitrinalo", tipo: "servicio", nombre: "Vitrinalo", que: "Catálogo que se actualiza solo, con «avísame cuando llegue» y apartado.", sirve: "Inventario que entra y sale.", noSirve: "Catálogos fijos (basta el del sitio).", href: P("vitrinalo"), precio: "$1,500 a $2,500 de alta + $290 al mes · Lotes de autos $490 al mes." },
    { id: "alumbria", tipo: "servicio", nombre: "Alumbria", que: "Mide qué dicen las IA del negocio y corrige los datos falsos.", sirve: "Negocios que la gente compara antes de ir.", noSirve: "Quien vive de clientes de paso.", href: P("alumbria"), precio: "$1,500 + $390 al mes." },
    { id: "veladin", tipo: "servicio", nombre: "Veladín", que: "Recepcionista de WhatsApp de noche: separa urgencias y reporta en la mañana.", sirve: "Salud, despachos y servicios con cita.", noSirve: "Restaurantes (Concierge de Rojo 87).", href: P("veladin"), precio: "$990 al mes básico · $1,990 con IA." }
  ];

  /* Estado real de cada servicio (revisado contra el código, dic. 2026). disponible = se entrega hoy completo;
     asistido = se entrega hoy con parte manual o por WhatsApp; desarrollo = no se vende todavía.
     hoy = lo que el cliente recibe hoy; falta = lo que aún no existe. Cambiar aquí cuando avance cada producto. */
  var ESTADOS = {
    rojo87: { estado: "asistido", hoy: "Carta por mesa con pedidos, Luz Roja y reservas que llegan al WhatsApp del local (fase 0), y lealtad con tarjeta en Google Wallet.", falta: "Pantalla de cocina y mapa del salón en tiempo real, recordatorio automático, Apple Wallet y Concierge con IA." },
    clabeo: { estado: "disponible", hoy: "Tarjeta de transferencia publicada con QR, PNG para WhatsApp y placa de mostrador.", falta: "Precio público." },
    veraspei: { estado: "asistido", hoy: "Verificador que valida la CLABE y el banco, guía la consulta en el CEP de Banxico y lleva el registro para el corte de caja.", falta: "Consulta automática del CEP (Banxico no la permite desde una página)." },
    voztrella: { estado: "disponible", hoy: "Página de reseña por voz con los datos del negocio, placa con QR para imprimir y enlace directo a Google.", falta: "Respuesta sugerida por WhatsApp y marcador vivo (los arma LKM’r a mano cada mes)." },
    sillaviva: { estado: "desarrollo", hoy: "Mientras tanto: reserva por WhatsApp desde el sitio y anticipo con Clabeo.", falta: "Agenda en línea, lista de espera automática y recordatorios." },
    vitrinalo: { estado: "disponible", hoy: "Catálogo web con fotos reales, filtros, apartado y «avísame» por WhatsApp; LKM’r lo actualiza cuando le mandas cambios.", falta: "Que el dueño edite el catálogo él solo." },
    alumbria: { estado: "disponible", hoy: "Diagnóstico mensual hecho por LKM’r (preguntas a las IA) y corrección de datos: schema.org, llms.txt y perfil de Google.", falta: "Tablero automático." },
    veladin: { estado: "asistido", hoy: "Plan básico: mensajes automáticos, respuestas rápidas y menú de WhatsApp Business configurados por LKM’r.", falta: "Agente con IA, notas de voz y reporte automático de la mañana." }
  };
  var ESTADO_TXT = { disponible: "Disponible", asistido: "Asistido", desarrollo: "En desarrollo" };
  HERRAMIENTAS.forEach(function (h) { var x = ESTADOS[h.id]; if (x) { h.estadoReal = x.estado; h.hoy = x.hoy; h.falta = x.falta; } });

  var COMIDA = { restaurante: 1, "comida-llevar": 1 };
  var fmt = function (n) { return "$" + Math.round(n).toLocaleString("es-MX"); };

  /* Cada regla recibe el entorno (e) y lo ya decidido (d) y devuelve [estado, razón, mensual, altaMin, altaMax, detalle]. */
  function reglas(e) {
    var si = function (k) { return e[k] === "si"; };
    var nose = function (k) { return e[k] === "" || e[k] == null; };
    var giro = e.giro || "otro";
    var comida = !!COMIDA[giro];
    var conMesas = giro === "restaurante" || (comida && si("mesas"));
    var suc = Math.max(1, parseInt(e.sucursales, 10) || 1);
    var bajo = e.tecnologia === "bajo" || e.marco === "papel";

    return {
      rojo87: function () {
        if (!comida) return ["no", "Rojo 87 es para restaurantes, bares, cafés y antros."];
        if (!conMesas) return ["despues", "Sin mesas, el carrito del sitio ya manda pedidos a WhatsApp sin mensualidad. Rojo 87 Carta ($290) conviene si quiere marcar agotados y cambiar precios él solo.", 0];
        if (suc >= 3) return ["aplica", "Tiene " + suc + " sucursales: Cadena da el panel comparativo.", 990 * suc, 0, 0, "Cadena"];
        if (e.marco === "sistema") return ["aplica", "Ya usa un sistema: se empieza con Carta (QR con fotos e idiomas) sin duplicar su punto de venta; la comanda se ve después.", 290, 0, 0, "Carta"];
        if (si("equipo") && (si("citas") || si("clientes_regresan") || si("whatsapp_fuera_horario")))
          return ["aplica", "Tiene equipo y además reservas, clientes que regresan o WhatsApp sin contestar: Completo trae agenda, Concierge, reseñas y lealtad.", 1290, 0, 0, "Completo"];
        if (si("equipo")) return ["aplica", "Tiene meseros y cocina: Servicio conecta la mesa con la cocina (comanda y Luz Roja).", 690, 0, 0, "Servicio"];
        return ["aplica", bajo ? "Lo opera el dueño y prefiere lo simple: Carta, que manda los pedidos a su WhatsApp." : "Sin equipo que use el celular, Carta basta: QR con fotos, idiomas y pedidos a WhatsApp.", 290, 0, 0, "Carta"];
      },
      clabeo: function () {
        if (si("transferencias")) return ["aplica", "Cobra por transferencia: la tarjeta evita CLABE mal copiadas y se ve profesional. Precio por cotizar.", 0];
        if (nose("transferencias")) return ["despues", "Falta saber si cobra por transferencia.", 0];
        return ["no", "No recibe transferencias."];
      },
      veraspei: function (d) {
        if (!si("transferencias")) return ["no", "No recibe transferencias (o falta confirmarlo)."];
        if (si("para_llevar") || /tienda|autos|citas|oficio/.test(giro) || si("citas"))
          return ["aplica", "Entrega o aparta después de una transferencia: verificar el CEP antes evita comprobantes falsos.", 149];
        return ["despues", "Cobra por transferencia pero en persona, con el cliente enfrente; conviene si empieza a entregar o apartar antes de ver el dinero.", 149];
      },
      sillaviva: function (d) {
        if (!si("citas")) return ["no", "No trabaja con citas."];
        if (comida) return ["no", "Las reservas de mesa las cubre la Agenda de Rojo 87 (o la reserva por WhatsApp del sitio)."];
        if (!/citas|salud/.test(giro)) return ["despues", "Da citas, pero no por silla: basta la reserva por WhatsApp del sitio mientras el volumen sea bajo.", 290];
        var s = Math.max(1, parseInt(e.sillas, 10) || 1);
        return ["aplica", "Trabaja por silla o consultorio: el apartado verificado y la lista de espera llenan las cancelaciones." + (bajo ? " Se maneja desde WhatsApp." : ""), 290 + 90 * (s - 1), 0, 0, s + (s === 1 ? " silla" : " sillas")];
      },
      vitrinalo: function () {
        if (e.catalogo !== "cambia") return ["no", e.catalogo === "fijo" ? "El catálogo casi no cambia: basta el catálogo del sitio, sin mensualidad." : "No vende inventario suelto."];
        if (giro === "autos") return ["aplica", "Lote con autos que entran y salen: «avísame cuando llegue» y apartado con anticipo. El alta para lotes está por cotizar.", 490, 0, 0, "Lote de autos"];
        return ["aplica", "Inventario que cambia cada semana: el catálogo se actualiza sin rehacer el sitio.", 290, 1500, 2500, "Tienda"];
      },
      voztrella: function (d) {
        if (!si("resenas_pocas")) return ["no", nose("resenas_pocas") ? "Falta revisar cuántas reseñas tiene en Google." : "Ya tiene buenas reseñas en Google."];
        if (d.rojo87 && d.rojo87.estado === "aplica" && /Completo|Cadena/.test(d.rojo87.detalle)) return ["despues", "Rojo 87 " + d.rojo87.detalle + " ya pide reseñas; Voztrella suma la placa de voz si hacen falta más.", 190, 490, 490];
        if (giro === "profesional") return ["despues", "En un despacho pocas personas dejan reseña en el momento; conviene una invitación por WhatsApp al cerrar el caso.", 190, 490, 490];
        return ["aplica", "Tiene pocas reseñas y atiende en persona: la placa de voz las pide a todos, sin filtrar las negativas.", 190, 490, 490];
      },
      veladin: function (d) {
        if (!si("whatsapp_fuera_horario")) return ["no", "No pierde mensajes fuera de horario (o falta confirmarlo)."];
        if (comida) return d.rojo87 && /Completo|Cadena/.test(d.rojo87.detalle || "") ? ["no", "Lo cubre el Concierge de WhatsApp de Rojo 87 " + d.rojo87.detalle + "."] : ["despues", "En restaurantes esto lo hace el Concierge de Rojo 87 Completo."];
        var ia = !bajo && (si("urgencias") || e.tecnologia === "alto");
        return ["aplica", "Le escriben cuando no puede contestar: Veladín responde, separa urgencias y deja el reporte en la mañana." + (ia ? " Con IA por el volumen de texto libre." : ""), ia ? 1990 : 990, 0, 0, ia ? "Con IA" : "Básico"];
      },
      alumbria: function () {
        if (!si("lo_buscan")) return ["no", nose("lo_buscan") ? "Falta saber si sus clientes lo comparan en Google o en IA." : "Vive de clientes de paso; no lo comparan antes de ir."];
        return ["aplica", "Sus clientes comparan antes de ir: medir y corregir lo que dicen las IA protege esas visitas. Mejor una vez publicado el sitio.", 390, 1500, 1500];
      },

      carta: function () {
        if (!comida && !si("carta_con_precios")) return ["no", "No vende con lista de precios fija."];
        if (!si("carta_con_precios")) return ["aplica", "Sin carta real aún: se publica con «precio en barra» hasta tener la foto o el PDF de la carta."];
        return ["aplica", comida ? "La carta es lo primero que buscan." : "Tiene lista de precios real: se publica completa."];
      },
      "pedido-wa": function () {
        if (si("para_llevar") || giro === "tienda") return ["aplica", "Vende para llevar o por pedido: el ticket llega ordenado a WhatsApp, sin comisión."];
        return ["no", "No vende para llevar ni por pedido."];
      },
      "pedido-grupo": function () {
        return comida && si("para_llevar") ? ["aplica", "Comida para llevar: los pedidos de oficina y fiestas llegan en uno."] : ["no", "Solo sirve en comida para llevar."];
      },
      mesa: function (d) {
        if (!conMesas) return ["no", "No hay servicio en mesa."];
        if (d.rojo87 && d.rojo87.estado === "aplica" && d.rojo87.detalle !== "Carta") return ["no", "La comanda de Rojo 87 " + d.rojo87.detalle + " ya lleva el pedido de la mesa."];
        return ["aplica", "Mesas sin comanda digital: «Mi orden» y la cuenta dividida ayudan al mesero."];
      },
      "promo-dia": function () { return comida ? ["aplica", "La promo de hoy da una razón para ir hoy."] : (giro === "tienda" ? ["despues", "Útil si maneja ofertas por día."] : ["no", "Precios fijos: no hay promo diaria."]); },
      "reservas-wa": function (d) {
        if (!si("citas")) return ["no", "No toma reservas ni citas."];
        var r = d.rojo87, s = d.sillaviva;
        if ((r && r.estado === "aplica" && /Completo|Cadena/.test(r.detalle)) || (s && s.estado === "aplica")) return ["no", "La agenda en línea (" + (s && s.estado === "aplica" ? "Sillaviva" : "Rojo 87") + ") ya la cubre."];
        return ["aplica", "Toma reservas y aún no hay agenda en línea: el formulario llega armado a WhatsApp."];
      },
      catalogo: function () { return e.catalogo === "fijo" || e.catalogo === "cambia" ? ["aplica", "Vende productos sueltos: ficha, filtros y comparador."] : ["no", "No vende productos sueltos."]; },
      calculadora: function () {
        var ej = { restaurante: "¿cuánto pido para N personas?", "comida-llevar": "¿cuánto pido para N personas?", tienda: "elige por presupuesto", autos: "presupuesto de contado y auto a cuenta", citas: "¿cuánto tarda y cuánto cuesta mi servicio?", salud: "¿qué llevo a mi primera cita?", profesional: "¿qué documentos necesito?", oficio: "cotizador por medidas" }[giro];
        return ej ? ["aplica", "La pregunta que repiten sus clientes: " + ej + (/[?.]$/.test(ej) ? "" : ".")] : ["despues", "Primero ubicar qué pregunta de números repiten sus clientes."];
      },
      juego: function () { return comida || giro === "autos" ? ["aplica", "Da tema en la mesa o al elegir y hace que vuelvan al sitio."] : ["no", "En este giro se vería poco serio."]; },
      sucursales: function () { return suc >= 2 ? ["aplica", "Tiene " + suc + " sucursales: cada una con su horario, mapa y QR."] : ["no", "Una sola sucursal."]; },
      urgencias: function () { return si("urgencias") ? ["aplica", "Atiende urgencias: van separadas de las consultas normales."] : ["no", "No atiende urgencias."]; },
      tarjeta: function () { return /autos|profesional|oficio|salud/.test(giro) ? ["aplica", "Vende en persona: el contacto del dueño se comparte con un QR."] : ["no", "El cliente no trata directo con el dueño."]; },
      qr: function () { return conMesas || si("impresos") || si("para_llevar") || giro === "tienda" ? ["aplica", "Tiene mesas, mostrador, bolsas o impresos: cada QR dice de dónde llegó el cliente."] : ["no", "No tiene lugar físico donde poner QR."]; },
      impresos: function () { return si("impresos") || conMesas || giro === "autos" ? ["aplica", "Tiene dónde ponerlos: se entregan con medidas reales y QR verificados."] : ["despues", "Útil si abre mostrador o hace volantes."]; },
      redes: function () { return si("redes") ? ["aplica", "Publica en redes: el contenido sale del mismo sitio, sin diseñador."] : ["no", "Nadie va a publicar con constancia (o falta confirmarlo)."]; },
      pwa: function () { return si("senal_mala") || conMesas || si("clientes_regresan") ? ["aplica", si("senal_mala") ? "La señal falla en el lugar: el sitio abre sin internet." : "Lo abren seguido: se instala y abre al instante."] : ["no", "Lo visitan una vez; no hace falta instalarlo."]; }
    };
  }

  /* Orden de evaluación: los servicios primero (los componentes dependen de ellos); el presupuesto se reparte en este orden. */
  var ORDEN = ["rojo87", "clabeo", "veraspei", "sillaviva", "vitrinalo", "veladin", "voztrella", "alumbria",
    "carta", "pedido-wa", "pedido-grupo", "mesa", "promo-dia", "reservas-wa", "catalogo", "calculadora", "juego", "sucursales", "urgencias", "tarjeta", "qr", "impresos", "redes", "pwa"];

  var ORDEN_TIPO = { servicio: 0, sitio: 1, base: 2 };

  function asignar(e) {
    e = e || {};
    var R = reglas(e), d = {}, mensual = 0, altaMin = 0, altaMax = 0;
    var tope = e.presupuesto === "" || e.presupuesto == null ? Infinity : +e.presupuesto;
    HERRAMIENTAS.forEach(function (h) { if (h.tipo === "base") d[h.id] = { estado: "aplica", razon: "Va en todo sitio de LKM’r.", mes: 0, altaMin: 0, altaMax: 0 }; });
    ORDEN.forEach(function (id) {
      var r = R[id](d), x = { estado: r[0], razon: r[1], mes: r[2] || 0, altaMin: r[3] || 0, altaMax: r[4] || 0, detalle: r[5] || "" };
      var er = ESTADOS[id];
      if (er && er.estado === "desarrollo" && x.estado === "aplica") {
        x.estado = "despues";
        x.razon += " Queda para después: está en desarrollo. " + er.hoy;
      }
      if (x.estado === "aplica" && x.mes && mensual + x.mes > tope) {
        x.estado = "despues";
        x.razon += " Queda para después: se pasa del presupuesto mensual (" + fmt(mensual) + " de " + fmt(tope) + " ya asignados).";
      }
      if (x.estado === "aplica") { mensual += x.mes; altaMin += x.altaMin; altaMax += x.altaMax; }
      d[id] = x;
    });
    var porConfirmar = PREGUNTAS.filter(function (q) { return q.tipo === "sn" && (e[q.k] === "" || e[q.k] == null); }).map(function (q) { return q.texto; });
    if (e.carta_con_precios !== "si" && COMIDA[e.giro]) porConfirmar.push("Foto o PDF de la carta con precios");
    if (e.fotos_reales !== "si") porConfirmar.push("Fotos reales del lugar (no se usan fotos de banco)");
    if (d.vitrinalo.estado === "aplica" && e.giro === "autos") porConfirmar.push("Alta de Vitrinalo para lotes de autos");
    if (d.clabeo.estado === "aplica") porConfirmar.push("Precio de Clabeo");
    return {
      version: VERSION, entorno: e, decision: d, mensual: mensual, altaMin: altaMin, altaMax: altaMax,
      items: HERRAMIENTAS.slice().sort(function (a, b) { return ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo]; }).map(function (h) { var x = d[h.id]; return { id: h.id, nombre: h.nombre, tipo: h.tipo, estadoReal: h.estadoReal || "", hoy: h.hoy || "", estado: x.estado, razon: x.razon, mes: x.mes, altaMin: x.altaMin, altaMax: x.altaMax, detalle: x.detalle || "" }; }),
      porConfirmar: porConfirmar.filter(function (v, i, a) { return a.indexOf(v) === i; })
    };
  }

  function costo(i) {
    var p = [];
    if (i.altaMax) p.push(i.altaMin === i.altaMax ? fmt(i.altaMin) + " de alta" : fmt(i.altaMin) + " a " + fmt(i.altaMax) + " de alta");
    if (i.mes) p.push(fmt(i.mes) + " al mes");
    if (i.tipo === "sitio" || i.tipo === "base") return "Incluido en el sitio";
    return p.join(" + ") || "Por cotizar";
  }

  function respuesta(q, v) {
    if (v === "" || v == null) return "Por confirmar";
    if (q.tipo === "sn") return v === "si" ? "Sí" : "No";
    if (q.op) { var o = q.op.filter(function (x) { return x[0] === String(v); })[0]; return o ? o[1] : v; }
    return String(v);
  }

  var TIPO = { base: "Base", sitio: "Del sitio", servicio: "Servicio" };
  function ficha(r, hoy) {
    var e = r.entorno, L = [];
    var nombre = function (i) { return i.nombre + (i.detalle ? " (" + i.detalle + ")" : ""); };
    L.push("# Herramientas · " + (e.negocio || "Negocio sin nombre"), "");
    L.push("Diagnóstico del " + (hoy || new Date().toISOString().slice(0, 10)) + " con la caja de herramientas de LKM’r (versión " + r.version + "). Precios en MXN, sin impuestos.", "");
    L.push("## Entorno del lugar", "");
    PREGUNTAS.forEach(function (q) { if (q.k !== "negocio" && !(q.k === "sillas" && e.citas !== "si")) L.push("- " + q.texto + ": " + respuesta(q, e[q.k])); });
    var tabla = function (titulo, est, conCosto) {
      var xs = r.items.filter(function (i) { return i.estado === est && i.tipo !== "base"; });
      L.push("", "## " + titulo + " (" + xs.length + ")", "");
      if (!xs.length) { L.push("Ninguna."); return; }
      L.push(conCosto ? "| Herramienta | Tipo | Por qué | Costo | Hoy se entrega |" : "| Herramienta | Tipo | Por qué |", conCosto ? "|---|---|---|---|---|" : "|---|---|---|");
      xs.forEach(function (i) { L.push("| " + nombre(i) + " | " + TIPO[i.tipo] + " | " + i.razon + (conCosto ? " | " + costo(i) + " | " + (i.estadoReal ? ESTADO_TXT[i.estadoReal] + ": " + i.hoy : "Se construye en el sitio") : "") + " |"); });
    };
    L.push("", "## Base (va en todo sitio)", "");
    r.items.filter(function (i) { return i.tipo === "base"; }).forEach(function (i) { L.push("- " + i.nombre); });
    tabla("Aplica", "aplica", true);
    tabla("Conviene después", "despues", true);
    tabla("No aplica", "no", false);
    var alta = r.altaMin === r.altaMax ? fmt(r.altaMin) : fmt(r.altaMin) + " a " + fmt(r.altaMax);
    L.push("", "## Totales de servicios", "", "- Mensual: " + fmt(r.mensual), "- Altas, una sola vez: " + alta, "- El desarrollo del sitio se cotiza aparte.");
    if (r.porConfirmar.length) { L.push("", "## Por confirmar con el dueño", ""); r.porConfirmar.forEach(function (p) { L.push("- [ ] " + p); }); }
    L.push("", "## Cómo quedó en el sitio", "", "Llenar al construir: dónde vive cada herramienta que aplica y qué se decidió.", "");
    r.items.filter(function (i) { return i.estado === "aplica" && i.tipo !== "base"; }).forEach(function (i) { L.push("- [ ] " + nombre(i) + ": "); });
    return L.join("\n") + "\n";
  }

  var api = { VERSION: VERSION, ESTADOS: ESTADOS, ESTADO_TXT: ESTADO_TXT, GIROS: GIROS, SN: SN, PREGUNTAS: PREGUNTAS, HERRAMIENTAS: HERRAMIENTAS, asignar: asignar, ficha: ficha, costo: costo, fmt: fmt };
  raiz.LKMR = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
