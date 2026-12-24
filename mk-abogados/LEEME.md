# MK Firma de Abogados

Sitio de la firma y tarjeta digital de Markos Tiberio Macías Ponce. HTML, CSS y JS estáticos: sin frameworks, sin CDN, sin cookies ni analítica.

- Sitio: https://lukoffmon.github.io/WebDesignLKM/mk-abogados/
- Tarjeta: https://lukoffmon.github.io/WebDesignLKM/mk-abogados/tarjeta/
- Encargo completo: [`../prompts/mk-firma-de-abogados.md`](../prompts/mk-firma-de-abogados.md)
- Qué herramientas lleva y por qué: [`HERRAMIENTAS.md`](HERRAMIENTAS.md)

## Cambiar algo

Todo el contenido está en `_tools/datos.mjs`. **No edites a mano `index.html`, `guias/` ni `avisos/`: se regeneran.**

```
node mk-abogados/_tools/construir.mjs      # genera las páginas
python3 -m http.server 8765                # en otra terminal, desde la raíz del repo
node mk-abogados/_tools/og.cjs             # imagen para compartir
node mk-abogados/_tools/probar.cjs         # pruebas
```

La tarjeta se arma aparte: `python3 mk-abogados/tarjeta/_tools/construir.py` y `node mk-abogados/tarjeta/_tools/entrega.cjs`. Al cambiar sus archivos, sube `VERSION` en `tarjeta/sw.js`.

`assets/sello-mk.jpg` es la foto original del sello; se usa como logo en los datos estructurados.

## Por confirmar con Markos

- [ ] **Teléfono de oficina.** Su tarjeta impresa dice 449 536 1752 y el sitio anterior decía 449 963 5475. Se usa el de la tarjeta.
- [ ] Que el 449 415 9466 de verdad se contesta las 24 horas. El sitio lo promete en varios lugares.
- [ ] Horario de citas: lunes a viernes de 9 a 19, sábados de 10 a 14 (viene del sitio anterior).
- [ ] Que el costo de la consulta se informa al agendar (viene del sitio anterior).
- [ ] Que el registro de la SEP muestra la cédula 4104522 a su nombre y si «C. Dr.» debe ir así. No se pudo consultar el registro.
- [ ] Su correo personal, impreso en la tarjeta de papel, no se publicó. ¿Lo quiere en la digital?
- [ ] Retrato profesional. Hoy ese lugar lo ocupa su tarjeta.
- [ ] Dominio propio y ficha de Google Business.
- [ ] Aprobar la tarjeta; después, quitar su `noindex` y agregarla a `sitemap.xml`.

## Revisión legal (la hace Markos antes de publicar)

Los textos citan artículos que **no se pudieron cotejar con el texto oficial** (los sitios de la Cámara y la Corte no abrían al escribirlos). Buscadores confirmaron el fondo de los dos primeros; lo demás está escrito de memoria y con cautela.

- [ ] 48 horas de retención ante el Ministerio Público, y su duplicación en delincuencia organizada. Art. 16 constitucional. Es la base del reloj.
- [ ] Cateo: orden escrita de un juez, acta y dos testigos propuestos por el ocupante. Art. 16 constitucional; CNPP 282 a 290. Y las excepciones de entrada sin orden.
- [ ] Derecho a guardar silencio y a un abogado desde la detención. Art. 20 constitucional.
- [ ] Citatorios: obligación de acudir y medidas de apremio (multa, presentación con la policía). CNPP 90, 91 y 104.
- [ ] Acceso a la carpeta cuando se cita al imputado para entrevistarlo; el testigo no está obligado a incriminarse.
- [ ] Orden de aprehensión: alcance de la suspensión en el amparo según el delito, y que salir del estado o cambiar de domicilio pese en la prisión preventiva.
- [ ] Responsabilidad penal de empresas. CNPP 421 a 425. Acuerdos reparatorios en delitos patrimoniales.
- [ ] Sentencia: recursos con plazo desde la notificación; requisitos de libertad condicionada y anticipada; cómputo de la prisión preventiva.
- [ ] Etapas del proceso en «Dónde está su caso y qué sigue».
- [ ] Enlace al Registro Nacional de Detenciones (`https://consultasdetenciones.sspc.gob.mx/`): probar que abre y que se busca por nombre.
- [ ] Aviso de privacidad, secreto profesional y aviso legal.

Cuando lo apruebe, cambia `REVISADO` a `true` en `_tools/construir.mjs`.

## Lo que no se puso, y por qué

- «El mejor de Aguascalientes», garantías, casos ganados o testimonios: no hay con qué comprobarlos. El sitio lo demuestra ayudando antes de cobrar.
- El folio y la «huella SHA-256» del sitio anterior: parecían seguridad sin serlo.
