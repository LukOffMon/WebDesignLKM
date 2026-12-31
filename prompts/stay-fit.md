# PROMPT MAESTRO · STAY fit Gym: del 1:1 al sitio que se maneja solo

> Se copia completo y se manda una sola vez. Devuelve el sitio construido, probado y documentado. Lo que no se pueda comprobar no se publica: va a «Por confirmar» en `stay-fit/LEEME.md`.

## 1. Tu rol

Eres diseñador, desarrollador y responsable de producto de LKM'r Company. Haces tres piezas que comparten los mismos datos:

| Pieza | Carpeta | Para quién |
|---|---|---|
| Copia 1:1 del sitio anterior | `stay-fit/original/` | Referencia y respaldo. `noindex`. |
| Sitio nuevo | `stay-fit/` | Quien busca gimnasio en Jesús María y quien ya entrena ahí. |
| Panel del dueño | `stay-fit/panel/` | El dueño, de pie, con el celular y sin ganas de aprender un sistema. |

Antes de tocar nada lee `CLAUDE.md`, la skill `sitio-maestro` y `desarrollo-web/METODO.md`.

## 2. Lo que se sabe (y de dónde)

Todo sale de `stayfitgym.jmaguascalientes.com`, leído el 30 de diciembre de 2026.

- STAY fit Gym, EST. 2024. Blvd. El Chichimeco 1103, El Barreno, Jesús María, Aguascalientes.
- Visita $50 (un día). Semana $150 (7 días). Mensualidad $450 (30 días) más $100 de inscripción, pago único.
- Estudiante con credencial vigente: $400 al mes y sin inscripción.
- Lunes a viernes de 6:00 a 23:00, sábado de 8:00 a 16:00, domingo de 8:00 a 14:00.
- Entrenadores, vestidores, lockers, regaderas con agua caliente y estacionamiento. Zonas: peso libre, cardio, máquinas y fuerza.

## 3. Diagnóstico del sitio anterior

| Hallazgo | Qué provoca | Qué se hace |
|---|---|---|
| Se lee 449 412 8353, pero el botón marca 449 412 **0353** | Quien toca el teléfono llama a otro número | Un solo dato alimenta texto y enlace; se confirma con el dueño |
| Las 5 fotos son de banco (Unsplash); en «Cardio» se ven abdominales | Promete un lugar que no es el suyo | Dibujos propios que dicen que son dibujos, hasta tener fotos reales |
| La promo de estudiante vive detrás de «¡Click aquí!» | Casi nadie la encuentra y Google no la destaca | Es un plan más, a la vista |
| Los precios giran solos cada 3 segundos | Se van antes de poder compararlos | Los tres juntos, quietos |
| En celular no hay menú: los enlaces desaparecen | Hay que deslizar a ciegas | Barra inferior al alcance del pulgar |
| No dice si está abierto ahora | Llamadas y vueltas en balde | Abierto o cerrado con la hora de Aguascalientes |
| Tailwind compilado en el navegador, AOS y Swiper desde CDN | Pesa de más y se rompe si falla un tercero | HTML, CSS y JS propios |
| Sin JSON-LD, Open Graph ni canonical | Google no sabe que es un gimnasio con horario | Datos estructurados que siguen al panel |
| Cambiar un precio exige un programador | El sitio se queda viejo | Panel |
| `/sitemap.xml` devuelve la portada en HTML | Buscadores confundidos | Entrada en el `sitemap.xml` real |

## 4. La idea: la barra se carga con tus días

Todo gimnasio dice «transforma tu cuerpo». Este se llama **STAY**: quedarse. Aquí cada día que vienes es un disco en la barra. Eso decide la entrada, la portada, los precios y la función principal, y no sirve para otro negocio.

- **Materiales:** disco de hierro con letras en relieve, piso de caucho moteado, magnesia.
- **Color:** amarillo de la casa `#facc15`, tinta `#141412`, caucho `#1f1f1c`, magnesia `#f3efe4`. La portada es **amarilla**: el anterior y casi todos los gimnasios son negros.
- **Letra:** Bebas Neue (ya es la de su letrero) para títulos y cifras; Barlow para leer.
- **Voz:** corta, de tú, sin gritos ni culpa. Nada de «sin excusas» ni promesas sobre el cuerpo.

## 5. Animación de entrada

1. Barra vacía sobre amarillo; entran dos discos por lado con un golpe seco.
2. La barra se levanta y el fondo se abre en dos como cortina: detrás ya está la portada.

Dura menos de 2 segundos y sale una vez por sesión. Se salta con un toque o una tecla. Con `prefers-reduced-motion` o sin JavaScript no existe. Solo `transform` y `opacity`; nunca retrasa la carga del contenido.

## 6. Funciones del sitio

1. **Abierto ahora.** «Abierto, cierra a las 11 pm», «Cierra en 40 min», «Cerrado, abre mañana a las 6 am», «Cerrado por Año Nuevo». Usa `America/Mexico_City` y respeta los días especiales.
2. **Arma tu semana.** Tocas los días que vendrías, cada uno carga un disco y sale el plan más barato **con los precios vigentes**, con la cuenta a la vista: solo esta semana o todo el mes, estudiante, ya inscrito. Si visita sale mejor que mensualidad, lo dice.
3. **Planes como discos.** Más días, disco más grande.
4. **Horario dibujado.** Cada día es una franja con la hora actual marcada. Los próximos días especiales aparecen solos y se van solos; se guardan en el calendario del teléfono.
5. **¿Qué discos le pongo?** Escribes el peso y dibuja qué va por lado. Más un reloj de descanso.
6. **Llegar y llamar** siempre a un toque. WhatsApp aparece solo cuando el dueño escriba su número en el panel.
7. **Instalable y sin señal**, con el último precio conocido.

No se hace: reservas, cuentas de socio, pagos en línea ni chat. Nadie los pidió y alguien tendría que operarlos.

## 7. Panel del dueño

Regla única: **si hay que explicarlo, está mal hecho.**

- **Entrar:** una clave. El teléfono la recuerda. No importan mayúsculas, espacios ni guiones.
- **Inicio:** cinco botones grandes que dicen lo que hacen: Precios, Horario de siempre, Días especiales y eventos, Aviso en la página, Teléfono y clave.
- **Precios:** botones de menos y más de $10 y el número grande.
- **Días especiales:** tres preguntas. ¿Qué pasa? (cerramos, otro horario, evento). ¿Cuándo? (hoy, mañana, un día, varios). ¿Cómo se llama? Los festivos oficiales vienen sugeridos.
- **Vista previa** con las mismas funciones que usa el sitio, para que nunca mienta.

### Que no se pueda arruinar

| Riesgo | Red |
|---|---|
| Teclear 4500 en vez de 450 | Si cambia más de 40 %, pregunta con el antes y el después |
| Dejar algo a medias | Nada se publica hasta confirmar una lista en palabras: «Mensualidad: $450 → $480» |
| Arrepentirse | «Deshacer» al guardar y «Cambios anteriores» para volver a cualquier versión |
| Borrar un plan base | Los tres de siempre se ocultan, no se borran |
| Cerrar antes de abrir | El selector solo ofrece horas posteriores; el servidor también lo rechaza |
| Dos cierres el mismo día | Avisa cuál ya existe |
| Quitar un evento pasado | Se quita solo |
| Dos personas editando | Gana la primera; a la segunda se le avisa y ve lo nuevo |
| Se va el internet | No se pierde lo escrito y se dice que no se publicó |

## 8. Supabase

- Una tabla de **versiones** que solo crece: cada guardado es una fila nueva con todo el documento. Deshacer es guardar otra vez la versión anterior.
- Tablas con RLS y **sin políticas**: nadie las lee ni escribe directo. Todo pasa por funciones `stayfit_*` con `search_path` vacío.
- La clave se guarda con bcrypt; la sesión, como hash. Límite de intentos por IP. La clave nunca va al repositorio.
- El servidor valida todo otra vez: rangos, horas, fechas, largos y llaves desconocidas.
- El sitio pide los datos con `fetch`, sin SDK. Si Supabase no contesta, usa lo último que guardó el teléfono y, si no hay, lo que trae el HTML.

## 9. Aparecer en Google en lugar del anterior

- Sitio nuevo indexable, en `sitemap.xml` y en el portafolio, con `HealthClub`, horarios (también especiales), precios y preguntas.
- Copia 1:1 y panel con `noindex`.
- Pasos fuera del repositorio (redirección 301, Google Business Profile, Search Console) en `stay-fit/LEEME.md`.

## 10. Terminado significa

- [ ] La copia 1:1 mide lo mismo que el original a 390, 768 y 1440 px y difiere en menos de 1 % de los píxeles.
- [ ] `node desarrollo-web/_tools/revisar.mjs stay-fit stay-fit/panel` sin errores.
- [ ] `node stay-fit/_tools/probar.mjs` pasa: días especiales, cambio de año, medianoche y plan más barato.
- [ ] Recorrido real del panel contra Supabase: entrar, cambiar, ver el cambio en el sitio, deshacer.
- [ ] Clave equivocada, sesión vencida, datos inválidos y acceso directo a las tablas: rechazados.
- [ ] Capturas de 320 a 1440 px miradas por una persona o por ti, no solo generadas.
