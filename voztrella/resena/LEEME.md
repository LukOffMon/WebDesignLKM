# Voztrella · cómo dar de alta un negocio

Página de reseña: `voztrella/resena/?n=<slug>`. Placa para imprimir: `voztrella/resena/placa.html?n=<slug>`. Las dos son `noindex`.

1. **Place ID de Google.** Búscalo en el «Place ID Finder» de Google (Maps Platform) con el nombre del negocio. Empieza con `ChIJ…`. Revisa que el enlace `https://search.google.com/local/writereview?placeid=<ID>` abra la ventana de reseña del negocio correcto.
2. **Archivo del negocio.** Copia `negocios/ejemplo.json` a `negocios/<slug>.json` (slug en minúsculas, con guiones) y llena:
   - `nombre`: como aparece en Google.
   - `placeId`: el de arriba.
   - `whatsapp`: número del dueño con 52 adelante (para «Escribirle al dueño»).
   - `color`: color de su marca (opcional).
   - Borra `"ejemplo": true`.
3. **Prueba** en un celular Android y en un iPhone: dictar, copiar, abrir Google y pegar.
4. **Placa.** Abre `placa.html?n=<slug>`, imprime al 100 % (10 × 15 cm) y escanea el QR impreso antes de entregarla.
5. Publica en `gh-pages` (ver `CLAUDE.md`).

## Reglas (política de Google)

- El botón de Google se muestra a **todos**, sin preguntar antes si les gustó. Nunca se filtran ni se esconden reseñas negativas.
- No se ofrecen descuentos ni regalos a cambio de reseñas.
- La reseña la escribe y la publica el cliente desde su propia cuenta.
- La página no guarda nada: el dictado usa el reconocimiento de voz del navegador (en Chrome lo procesa Google).

## Lo que todavía es manual

La respuesta sugerida a cada reseña y el marcador del mes los prepara LKM’r a mano con lo que ve en el Perfil de Negocio del cliente.
