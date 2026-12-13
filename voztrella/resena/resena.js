/* Voztrella · página de reseña. Lee negocios/<slug>.json (?n=slug). Sin servidor, sin cookies, sin guardar nada. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var slug = (q.get("n") || "ejemplo").replace(/[^a-z0-9-]/gi, "").toLowerCase() || "ejemplo";
  var negocio = null;
  var texto = $("texto"), estado = $("estado");

  function contar() { var n = (texto.value.trim().match(/\S+/g) || []).length; $("cuenta").textContent = n + (n === 1 ? " palabra" : " palabras"); }
  texto.addEventListener("input", contar);

  fetch("negocios/" + slug + ".json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("no existe");
    return r.json();
  }).then(function (n) {
    negocio = n;
    document.title = "Reseña de " + n.nombre + " · Voztrella";
    $("titulo").textContent = "¿Cómo te fue en " + n.nombre + "?";
    if (n.color) document.documentElement.style.setProperty("--c", n.color);
    if (n.ejemplo) $("aviso-ejemplo").hidden = false;
    var msg = "Hola, estuve en " + n.nombre + " y quiero contarles algo en privado: ";
    if (n.placeId) $("publicar").href = "https://search.google.com/local/writereview?placeid=" + encodeURIComponent(n.placeId);
    $("privado").href = "https://wa.me/" + String(n.whatsapp || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
  }).catch(function () {
    $("titulo").textContent = "No encontramos este negocio";
    $("sub").textContent = "Revisa el código QR o pide ayuda en el mostrador.";
    $("publicar").hidden = true;
    $("privado").hidden = true;
  });

  /* Dictado con el reconocimiento de voz del navegador. */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, base = "", escuchando = false;
  var mic = $("mic"), micTxt = $("mic-txt"), nota = $("mic-nota");
  if (!SR) {
    micTxt.textContent = "Escribe o usa el micrófono de tu teclado";
    mic.disabled = true;
    nota.textContent = "Tu navegador no permite dictar aquí. Toca el cuadro de abajo y usa el micrófono del teclado.";
  } else {
    rec = new SR();
    rec.lang = "es-MX"; rec.continuous = true; rec.interimResults = true;
    rec.onresult = function (ev) {
      var fin = "", prov = "";
      for (var i = 0; i < ev.results.length; i++) { var t = ev.results[i][0].transcript; if (ev.results[i].isFinal) fin += t + " "; else prov += t; }
      texto.value = (base + " " + fin + prov).replace(/\s+/g, " ").trim();
      if (texto.value) texto.value = texto.value.charAt(0).toUpperCase() + texto.value.slice(1);
      contar();
    };
    rec.onerror = function (ev) {
      nota.textContent = ev.error === "not-allowed" ? "Sin permiso de micrófono. Puedes escribir tu reseña abajo." : "No se pudo escuchar. Intenta de nuevo o escribe abajo.";
    };
    rec.onend = function () { escuchando = false; mic.setAttribute("aria-pressed", "false"); micTxt.textContent = texto.value ? "Seguir dictando" : "Toca y habla"; };
    mic.addEventListener("click", function () {
      if (escuchando) { rec.stop(); return; }
      base = texto.value; escuchando = true;
      mic.setAttribute("aria-pressed", "true"); micTxt.textContent = "Te escucho… toca para terminar";
      nota.textContent = "Habla con calma. Al terminar, revisa el texto.";
      try { rec.start(); } catch (e) { escuchando = false; }
    });
  }

  function copiar(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function (ok, mal) {
      texto.select();
      try { document.execCommand("copy") ? ok() : mal(); } catch (e) { mal(e); }
    });
  }

  $("publicar").addEventListener("click", function (ev) {
    if (!negocio) { ev.preventDefault(); return; }
    if (rec && escuchando) rec.stop();
    var t = texto.value.trim();
    if (!negocio.placeId) {
      ev.preventDefault();
      if (t) copiar(t).catch(function () {});
      estado.textContent = t ? "Texto copiado. Como es un negocio de ejemplo, no abrimos Google." : "Negocio de ejemplo: no abrimos Google.";
      return;
    }
    if (!t) { estado.textContent = "Abrimos Google: ahí puedes escribir tu reseña."; return; }
    /* Se copia dentro del mismo toque para que el navegador no bloquee la apertura de Google. */
    copiar(t).then(function () {
      estado.textContent = "Copiado. En Google elige tus estrellas, mantén presionado el cuadro y toca «Pegar».";
    }, function () {
      estado.textContent = "No se pudo copiar solo: selecciona tu texto, cópialo y pégalo en Google.";
    });
  });
})();
