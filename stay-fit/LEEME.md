# STAY fit Gym

Blvd. El Chichimeco 1103, El Barreno, Jesús María, Ags. Ficha de herramientas: [HERRAMIENTAS.md](HERRAMIENTAS.md), de [entorno.json](entorno.json). Plan completo: [`prompts/stay-fit.md`](../prompts/stay-fit.md).

| Enlace | Qué es |
|---|---|
| [`/stay-fit/`](https://lukoffmon.github.io/WebDesignLKM/stay-fit/) | Sitio nuevo. Indexable. |
| [`/stay-fit/panel/`](https://lukoffmon.github.io/WebDesignLKM/stay-fit/panel/) | Panel del dueño. Con [`?demo`](https://lukoffmon.github.io/WebDesignLKM/stay-fit/panel/?demo) se practica sin clave y sin publicar. |
| [`/stay-fit/original/`](https://lukoffmon.github.io/WebDesignLKM/stay-fit/original/) | Copia 1:1 del sitio anterior. `noindex`. |

## Para que Google enseñe este sitio y no el anterior

En orden de importancia. Los pasos 1 a 3 no se pueden hacer desde el repositorio.

Lo que sí hace GitHub solo: cada vez que se publica en `gh-pages`, `indexnow.yml` avisa a Bing, Yahoo y DuckDuckGo. Google no usa IndexNow.

1. **Redirección 301** de `stayfitgym.jmaguascalientes.com` a la dirección nueva. Es lo que le dice a Google «se mudó». La pone quien administre `jmaguascalientes.com` (está en Cloudflare): Rules → Redirect Rules → hostname igual a `stayfitgym.jmaguascalientes.com`, destino la dirección nueva, código 301. Déjala al menos un año. Un aviso en la página vieja no basta y borrarla sin redirigir desperdicia lo que ya tiene ganado.
2. **Google Business Profile** (la ficha de Maps): cambiar el campo «Sitio web». Es el enlace que más gente toca. Lo hace el dueño de la ficha.
3. **Search Console**: con la cuenta que ya verificó `lukoffmon.github.io`, enviar `https://lukoffmon.github.io/WebDesignLKM/sitemap.xml` y pedir la indexación de `/stay-fit/` en «Inspección de URLs». Si también se verifica el sitio viejo, ahí se ve cómo baja.
4. Cambiar el enlace en Facebook, Instagram y donde esté el viejo.

**Mejor todavía: dominio propio.** Con uno del gimnasio, la dirección ya no depende de quién haga el sitio. Al ponerlo, cambia la dirección en `index.html` (canonical, Open Graph, JSON-LD), `datos.js` (`sitio`), `panel/index.html` y `sitemap.xml`, y apunta ahí la redirección del paso 1.

## Panel

Precios, horario de siempre, días especiales y eventos, aviso, teléfono y clave. Nada se publica sin confirmar una lista de cambios; se puede deshacer y volver a cualquiera de las últimas 20 versiones.

**Entregar al dueño:** abrir el panel en su teléfono, entrar con la clave y «Agregar a pantalla de inicio». La clave no está en el repositorio.

**Si se pierde la clave:** en el editor SQL de Supabase (proyecto «LukOffMon's Project»). También cierra la sesión en todos los teléfonos.

```sql
update public.stayfit_clave set hash = extensions.crypt(public.stayfit_norma('LA CLAVE NUEVA'), extensions.gen_salt('bf', 10)), cambiada = now();
delete from public.stayfit_sesiones;
```

Además del precio normal, cada plan y la inscripción aceptan una **promoción con último día**: el sitio tacha el precio normal y al día siguiente lo regresa solo. «Ver cómo quedaría» abre el sitio con el borrador sin publicarlo (`?previa`). Precios, avisos y días especiales tienen «Imagen para historias» (1080 × 1920), que se dibuja en el teléfono.

**Precios programados** (Precios → «Programar precios nuevos»): se dejan listos con su día de inicio; el sitio lo avisa desde 15 días antes y los cambia solo a la medianoche. En los datos es `proximo`. El HTML sin JavaScript ya trae los del 2 de enero de 2027, con esa fecha escrita.

## Archivos

| Archivo | Qué es |
|---|---|
| `datos.js` | Conexión y datos de respaldo. Los vivos están en Supabase. |
| `logica.js` | Reglas que comparten sitio y panel: abierto o cerrado, plan más barato, cambios. |
| `app.js`, `estilos.css` | Sitio. |
| `panel/` | Panel. |
| `sw.js` | Sin señal. **Sube `VERSION` en cada cambio.** |
| `_tools/supabase.sql` | Tablas y funciones, ya aplicadas. |
| `_tools/probar.mjs` | Pruebas de las reglas. |
| `_tools/practica.cjs` | Recorrido del panel en modo de práctica. No publica nada: es la que se corre normalmente. |
| `_tools/recorrido.cjs` | Recorrido real del panel. Publica y al final deja los datos como estaban, pero suma versiones al historial: el sitio ya es público, así que las pruebas se verían unos segundos. |

Si el dueño cambia precios, conviene copiar los nuevos a `datos.js` y al HTML de vez en cuando: es lo que se ve sin JavaScript o si Supabase no contesta en la primera visita. Los proyectos gratuitos de Supabase se pausan si pasan días sin uso.

## Avisos del revisor que se quedan

- «Pide algo a un tercero»: es Supabase, de donde salen los precios. Sin él, el sitio funciona con lo último conocido.
- «Sin JSON-LD» en el panel: es privado y no se indexa.
- La copia 1:1 no se pasa por el revisor: conserva a propósito los defectos del original.

## Por confirmar con el dueño

- [x] Teléfono 449 412 8353, precios (desde el 2 ene. 2027) y horario: cartel del gimnasio, 30 dic. 2026.
- [ ] **Número de la calle.** El cartel dice 1103 y el sitio anterior 1104. Se usa el del cartel; revisar que Google Maps diga lo mismo.
- [ ] A dónde manda el **QR del cartel** (en la foto no se alcanza a leer). Si es el sitio viejo, la redirección 301 también lo arregla.
- [ ] Número de WhatsApp. Al ponerlo en el panel aparecen los botones.
- [ ] Horario del 31 de diciembre y del 1 de enero.
- [ ] Fotos reales. Las cinco del sitio anterior eran de banco; hoy las zonas van dibujadas.
- [ ] Si sus discos son en kilos o en libras.
- [ ] Archivo original del logo (el hombre con la barra, «Est. 2024»): en la foto del cartel sale con brillo y baja calidad.
