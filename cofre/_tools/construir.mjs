// Escribe index.html desde las guías de este archivo. Uso: node cofre/_tools/construir.mjs
import fs from 'node:fs';
const C = new URL('..', import.meta.url), URLP = 'https://lukoffmon.github.io/WebDesignLKM/cofre/';
const d = JSON.parse(fs.readFileSync(new URL('datos/indice.json', C)));
const nMod = d.modelos.length, nConf = d.modelos.reduce((s, m) => s + m[2].length, 0), nf = (n) => n.toLocaleString('es-MX');
const pasos = (...p) => `<ol>${p.map((x) => `<li>${x}</li>`).join('')}</ol>`, lista = (...p) => `<ul>${p.map((x) => `<li>${x}</li>`).join('')}</ul>`, checar = (...p) => `<ul class="checar">${p.map((x) => `<li>${x}</li>`).join('')}</ul>`, alto = (t) => `<p class="alto">${t}</p>`;
const G = [
['mensual', 'Revisión del mes', 'Diez minutos, con el motor frío y en piso plano.', checar('Nivel de aceite entre las dos marcas', 'Anticongelante entre MIN y MAX', 'Líquido de frenos entre MIN y MAX', 'Limpiaparabrisas lleno', 'Presión de las cuatro llantas y la refacción', 'Llantas sin cortes, bultos ni clavos', 'Faros, cuartos, direccionales, freno y reversa', 'Plumas que limpian sin dejar rayas', 'Sin manchas nuevas en el piso donde se estaciona', 'Ningún testigo encendido con el motor en marcha')],
['carretera', 'Antes de salir a carretera', 'Hazla un par de días antes, para que dé tiempo de arreglar.', checar('Los cuatro niveles bajo el cofre', 'Presión de llantas ajustada a la carga que llevas', 'Refacción con aire, gato, llave y birlo de seguridad', 'Frenos sin rechinido, vibración ni pedal esponjoso', 'Luces completas', 'Plumas y limpiaparabrisas', 'Batería que arranca a la primera', 'Señales reflejantes, linterna y cables pasacorriente', 'Póliza de seguro vigente y su teléfono a la mano', 'Licencia y tarjeta de circulación')],
['aceite', 'Medir el aceite', 'Con varilla o en la pantalla.', pasos('Estaciona en plano. Con el motor caliente, apágalo y espera de 5 a 10 minutos para que el aceite baje al cárter.', 'Saca la varilla, límpiala con un trapo, métela hasta el fondo y vuelve a sacarla.', 'Lee la marca del aceite: debe quedar entre MIN y MAX.', 'Si falta, agrega un cuarto de litro, espera unos minutos y vuelve a medir. Nunca pases de MAX.') + '<p>Algunos motores no traen varilla, entre ellos muchos BMW. En esos el nivel se mide desde la pantalla o el tablero, con el motor caliente y en plano. Sigue el procedimiento de tu manual.</p>' + alto('Si se enciende el testigo rojo de aceite, detente y apaga el motor. Es falta de presión y puede dañarlo en minutos.')],
['refrigerante', 'Medir el anticongelante', 'Siempre con el motor frío.', alto('Nunca abras el tapón con el motor caliente. El sistema está a presión y el líquido quema.') + pasos('Con el motor frío, busca el depósito translúcido con las marcas MIN y MAX.', 'Mira el nivel desde afuera; no hace falta abrirlo.', 'Si falta, abre despacio y rellena con el tipo que indica tu manual. No te guíes solo por el color ni mezcles tipos.', 'Cierra bien y revisa otra vez en unos días.') + '<p>El agua sola es para una emergencia: baja la protección contra corrosión y hervor. Si el nivel baja una y otra vez, hay fuga.</p>'],
['frenos', 'Líquido de frenos y balatas', 'El nivel también habla del desgaste.', pasos('Busca el depósito pequeño, casi siempre del lado del conductor y pegado a la pared del motor.', 'Mira el nivel desde afuera: entre MIN y MAX.', 'Si está bajo, pide revisar balatas y fugas. Rellenar sin revisar solo esconde el problema.', 'Al rellenar usa el DOT que viene grabado en el tapón, de un envase nuevo y cerrado.') + '<p>El líquido absorbe humedad con el tiempo. Por eso se cambia por fecha, por lo común cada dos años, aunque hayas manejado poco.</p>' + alto('Si el pedal se va hasta el fondo, se siente esponjoso o enciende el testigo rojo de frenos, no manejes el carro.')],
['limpiaparabrisas', 'Limpiaparabrisas y plumas', 'El más fácil de todos.', pasos('Busca el tapón con el dibujo de un parabrisas y un chorro.', 'Rellena con líquido limpiaparabrisas hasta casi el cuello.', 'Prueba el chorro. Si sale débil, destapa la boquilla con un alfiler.', 'Levanta las plumas y límpialas con un trapo húmedo. Si dejan rayas o brincan, cámbialas.') + '<p>Evita el jabón de trastes: hace espuma, deja película y tapa las boquillas.</p>'],
['direccion', 'Líquido de dirección hidráulica', 'Solo si tu carro la tiene.', pasos('Revisa el manual. Si la dirección es eléctrica no lleva líquido y puedes saltarte esta guía.', 'Busca el depósito con el dibujo de un volante.', 'Mide como diga el tapón: algunos traen marcas para frío y para caliente.', 'Rellena solo con el fluido indicado.') + '<p>Un zumbido al girar el volante suele avisar que falta líquido.</p>'],
['llantas', 'Presión y desgaste de llantas', 'En frío: antes de manejar o tras tres horas parado.', pasos('Busca la etiqueta en el marco de la puerta del conductor. Ahí viene la presión correcta. El número en el costado de la llanta es el máximo, no el recomendado.', 'Quita el tapón de la válvula, presiona el manómetro y lee.', 'Ajusta aire. Si vas cargado, usa el valor para carga de la misma etiqueta.', 'Revisa los indicadores: son puentecitos de hule en el fondo de los canales. Si el dibujo ya llegó a ellos, quedan 1.6 mm y hay que cambiar la llanta.', 'Mira el desgaste. En las orillas suele ser poca presión, en el centro exceso y de un solo lado alineación.') + '<p>La fecha de fabricación son los cuatro dígitos del código DOT: 2318 quiere decir semana 23 de 2018.</p>'],
['bateria', 'Batería de 12 volts', 'Cómo saber si está por fallar.', pasos('Fíjate en el arranque: si gira lento o las luces bajan mucho, ya está débil.', 'Con el carro apagado varias horas, mide con un multímetro. Cerca de 12.6 V está cargada; 12.2 V o menos, descargada.', 'Con el motor encendido, muchos carros marcan entre 13.5 y 14.8 V. Los de alternador inteligente pueden variar.', 'Limpia el sarro de las terminales con el carro apagado, guantes y lentes.') + '<p>Algunos carros, entre ellos muchos BMW con Start-Stop, piden registrar la batería nueva con escáner. Pregunta antes de comprarla.</p>'],
['filtros', 'Filtros de aire y de cabina', 'Se revisan a simple vista.', pasos('El filtro de aire del motor va en una caja con broches o tornillos, con el motor apagado.', 'Sácalo y míralo a contraluz. Si casi no pasa la luz, toca cambiarlo.', 'El de cabina suele ir detrás de la guantera o bajo el parabrisas.', 'Respeta la flecha de flujo de aire al poner el nuevo.') + '<p>Si manejas en terracería o con mucho polvo, revísalos al doble de frecuencia.</p>'],
['calienta', 'Si se calienta el motor', 'Qué hacer en los primeros minutos.', pasos('Apaga el aire acondicionado y oríllate en un lugar seguro.', 'Apaga el motor y pon las intermitentes.', 'No abras el cofre si sale vapor. Espera a que pare.', 'Deja enfriar al menos 30 minutos antes de mirar el depósito, sin abrir el tapón.', 'Si falta líquido o hay fuga, pide grúa. Seguir manejando puede deformar la cabeza del motor.')],
];
const T = [
['Aceitera con gota', 'mal', 'Detente', 'Falta presión de aceite. Apaga el motor de inmediato y no lo enciendas hasta revisarlo.'],
['Termómetro sobre olas', 'mal', 'Detente', 'Motor muy caliente. Oríllate, apágalo y sigue la guía «Si se calienta el motor».'],
['Círculo con signo de exclamación', 'mal', 'Detente', 'Freno de mano puesto o falla de frenos. Si ya lo quitaste y sigue encendido, no manejes.'],
['Batería', 'mal', 'Al taller hoy', 'No está cargando. Apaga lo que no necesites: el carro puede quedarse sin corriente en camino.'],
['Silueta de motor, fija', 'ojo', 'Revisar pronto', 'Falla en motor o emisiones. Pide que lean el código con escáner.'],
['Silueta de motor, parpadeando', 'mal', 'Baja la velocidad', 'El motor está fallando al encender y puede dañar el catalizador. Detente en cuanto puedas.'],
['Llanta con signo de exclamación', 'ojo', 'Revisar pronto', 'Presión baja en alguna llanta. Mide las cuatro en frío.'],
['ABS', 'ojo', 'Revisar pronto', 'El freno normal funciona, pero las llantas se pueden bloquear al frenar fuerte.'],
['Persona con círculo al frente', 'ojo', 'Revisar pronto', 'Falla en bolsas de aire: podrían no abrir en un choque.'],
];
const guia = ([id, t, s, h]) => `<details class="guia" id="g-${id}"><summary><div><h3>${t}</h3><p>${s}</p></div></summary><div class="cuerpo">${h}</div></details>`;
const ic = { cochera: '<path d="M3 11 12 4l9 7v9H3zM7 20v-6h10v6M7 17h10"/>', guias: '<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>', indice: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', respaldo: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M4 19h16"/>' };
const marca = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 4h18v18a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" fill="#fff" fill-opacity=".18" stroke="#eaf3f1" stroke-width="2"/><path d="M8 17h16v5a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" fill="#cf8a22"/><path d="M3 10h26M3 21h26" stroke="#ffc61a" stroke-width="2.5"/></svg>';
const desc = `Lleva en tu navegador los niveles, servicios y vencimientos de uno o varios carros. ${G.length} guías de revisión y un índice de ${nf(nMod)} modelos. Gratis y sin cuenta.`;
const html = `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Cofre: control de niveles y mantenimiento de tu carro</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${URLP}">
<meta name="theme-color" content="#0d3a42">
<meta name="author" content="LKM’r Company">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="Cofre">
<meta property="og:title" content="Cofre: control de niveles y mantenimiento de tu carro">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${URLP}">
<meta property="og:image" content="${URLP}img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Cuatro depósitos cruzados por las líneas MAX y MIN; al limpiaparabrisas le falta líquido.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/icono-192.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="preload" href="fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="estilos.css">
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Cofre', url: URLP, description: desc, inLanguage: 'es-MX', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Cualquiera con navegador', offers: { '@type': 'Offer', price: 0, priceCurrency: 'MXN' }, publisher: { '@type': 'Organization', name: 'LKM’r Company', url: 'https://lukoffmon.github.io/LKMLPR/', telephone: '+524492094034' } }, null, 1)}
</script>
</head>
<body>
<a class="salta" href="#contenido">Saltar al contenido</a>
<header class="barra"><div class="ancho">
  <a class="marca" href="#cochera">${marca}Cofre</a>
  <nav class="menu" aria-label="Secciones">${[['cochera', 'Cochera'], ['guias', 'Guías'], ['indice', 'Índice'], ['respaldo', 'Respaldo']].map(([i, n]) => `<a href="#${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic[i]}</svg>${n}</a>`).join('')}</nav>
</div></header>
<main class="ancho" id="contenido" tabindex="-1">

<section class="vista activa" id="cochera" aria-label="Cochera">
  <p class="aviso" id="sin-guardar" role="status" hidden>Este navegador no deja guardar datos, quizá por navegación privada o falta de espacio. Descarga un <a href="#respaldo">respaldo</a> antes de cerrar o abre Cofre en otro navegador.</p>
  <p class="aviso" id="datos-danados" role="status" hidden>Los datos guardados estaban dañados y no se pudieron abrir. Si tienes un <a href="#respaldo">respaldo</a>, cárgalo.</p>
  <div id="entrada">
    <div class="entrada">
      <div>
        <h1>Anota los niveles. Cofre te dice qué sigue.</h1>
        <p class="lead">Aceite, anticongelante, frenos, limpiaparabrisas, llantas, servicios y vencimientos de uno o varios carros, guardados en tu navegador.</p>
        <div id="alta"><noscript><p class="aviso">Para guardar tu carro hace falta activar JavaScript. Las guías de abajo se leen sin él.</p></noscript></div>
      </div>
      <div class="niveles" aria-hidden="true"><div class="depositos"><div class="marcas"><span class="max"><b>MAX</b></span><span class="min"><b>MIN</b></span></div>${[['Aceite', 62, '#cf8a22', 'Bien'], ['Anti&shy;congelante', 70, '#2fb894', 'Bien'], ['Frenos', 55, '#f0dc86', 'Bien'], ['Limpia&shy;parabrisas', 11, '#6fc3ee', 'Rellena']].map(([n, v, c, e]) => `<div class="dep" style="--n:${v};--c:${c}"><span class="tubo"><span class="liq"></span></span><span><span class="nom">${n}</span><span class="est${v < 20 ? ' mal' : ''}">${e}</span></span></div>`).join('')}</div></div>
    </div>
    <ul class="promesas bloque">
      <li><h2>Una línea para todos</h2><p>Los depósitos van juntos y las marcas MAX y MIN los cruzan de lado a lado. Lo que quedó abajo salta a la vista.</p></li>
      <li><h2>Kilómetros o meses</h2><p>Cada servicio avisa por lo que ocurra primero. Con tu ritmo de uso calcula la fecha y la lleva a tu calendario.</p></li>
      <li><h2>Tus datos, contigo</h2><p>Nada sale de tu dispositivo. No hay cuenta ni anuncios, y funciona sin señal después de abrirlo una vez.</p></li>
    </ul>
  </div>
  <div id="carro" hidden></div>
</section>

<section class="vista" id="guias" aria-labelledby="t-guias">
  <h2 id="t-guias">Guías de revisión</h2>
  <p class="suave">Lo que puedes revisar tú, sin taller. Si algo aquí contradice el manual de tu carro, manda el manual.</p>
  <div class="guias">
${G.map(guia).join('\n')}
  </div>
  <section class="bloque" aria-labelledby="t-testigos">
    <h2 id="t-testigos">Testigos del tablero</h2>
    <p class="suave">Regla rápida: rojo es detenerse, ámbar es revisar pronto, verde o azul solo informa.</p>
    <table class="testigos"><thead><tr><th scope="col">Dibujo</th><th scope="col">Qué significa</th></tr></thead><tbody>
${T.map(([d, c, s, t]) => `<tr><th scope="row">${d}<br><span class="sello ${c}">${s}</span></th><td>${t}</td></tr>`).join('\n')}
    </tbody></table>
  </section>
</section>

<section class="vista" id="indice" aria-labelledby="t-indice">
  <h2 id="t-indice">Índice de vehículos</h2>
  <p class="suave">${nf(nMod)} modelos de ${nf(d.marcas.length)} marcas, con ${nf(nConf)} configuraciones de motor, transmisión y años.</p>
  <form class="filtros" role="search" onsubmit="return false">
    <label class="campo">Buscar<input id="i-q" type="search" autocomplete="off" placeholder="118i, Tsuru, Jetta" maxlength="80"></label>
    <label class="campo">Marca<select id="i-marca"><option value="">Todas</option></select></label>
    <label class="campo">Año<input id="i-anio" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="2016"></label>
  </form>
  <p class="cuenta" id="i-cuenta" role="status"></p>
  <ul class="res" id="i-res"></ul>
  <p style="margin-top:1rem"><button class="btn" id="i-mas" type="button" hidden>Mostrar más</button></p>
  <p class="nota-f">${d.nota}</p>
</section>

<section class="vista" id="respaldo" aria-labelledby="t-respaldo">
  <h2 id="t-respaldo">Respaldo</h2>
  <p style="max-width:42rem;margin-top:.5rem">Tus carros viven solo en este navegador. Si borras los datos de navegación o cambias de teléfono, se pierden. Descarga el archivo de vez en cuando y cárgalo donde quieras seguir.</p>
  <p id="d-estado" class="suave" style="margin-block:1rem"></p>
  <div class="btns"><button class="btn si" id="d-bajar" type="button">Descargar respaldo</button><label class="btn" for="d-subir">Cargar respaldo</label><input class="solo-lector" id="d-subir" type="file" accept=".json,application/json"></div>
  <p class="nota-f">Al cargar, los carros del archivo reemplazan a los mismos que ya tengas; los demás se quedan.</p>
</section>
</main>
<footer><div class="ancho"><p>Los intervalos y consejos son generales. No sustituyen el manual de tu carro ni a un mecánico.</p><p>Hecho por <a href="https://lukoffmon.github.io/LKMLPR/">LKM’r Company</a>, Aguascalientes. ¿Falta algo? <a href="https://wa.me/524492094034?text=${encodeURIComponent('Hola, tengo una sugerencia para Cofre: ')}">Escríbenos por WhatsApp al 449 209 4034</a>.</p></div></footer>
<dialog id="dialogo" aria-labelledby="dlg-t"></dialog>
<datalist id="marcas"></datalist>
<div class="tosta" id="tosta" role="status"></div>
<script src="datos/plan.js"></script>
<script src="app.js"></script>
</body>
</html>
`;
fs.writeFileSync(new URL('index.html', C), html);
console.log(`index.html: ${nMod} modelos, ${nConf} configuraciones, ${d.marcas.length} marcas`);
