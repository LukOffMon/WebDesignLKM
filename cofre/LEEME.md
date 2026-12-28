# Cofre

Bitácora de carros en el navegador. La abre alguien parado junto a su carro, con el cofre arriba y el teléfono en la mano: quiere anotar cómo están los niveles y saber qué sigue.

Idea central: **la línea de mínimo**. Todos los depósitos van juntos y las marcas MAX y MIN los cruzan de orilla a orilla. En el teléfono caben en la primera pantalla, y los de la portada se pueden mover.

## Archivos

| Archivo | Qué trae |
|---|---|
| `datos/plan.js` | Líquidos, tareas con sus intervalos y notas por modelo. Aquí se cambian. |
| `datos/indice.json` | Índice de vehículos. No se edita: lo escribe `_tools/indice.py`. |
| `app.js`, `estilos.css` | Lógica y diseño. |
| `index.html` | No se edita: lo escribe `_tools/construir.mjs`, donde viven las guías, los testigos y sus dibujos (SVG propios). |
| `_tools/extra.json` | Modelos agregados a mano, con su artículo fuente. |

Al cambiar algo: `node cofre/_tools/construir.mjs`, sube `VERSION` en `sw.js` y corre `node cofre/_tools/probar.mjs` y `node desarrollo-web/_tools/revisar.mjs cofre`.

## Cómo decide

- Los niveles van de 0 a 100; MIN es 20 y MAX es 80. Solo se guarda el líquido que la persona movió o ya tenía lectura.
- Una tarea vence por kilómetros o por meses, lo que ocurra primero. «Pronto» es a partir del 85 % del intervalo; en trámites, 30 días antes.
- La fecha estimada por kilómetros necesita dos lecturas con al menos 14 días entre ellas.
- El rendimiento va de tanque lleno a tanque lleno: las cargas parciales se suman y «me faltó anotar una» corta la cuenta. El promedio es kilómetros totales entre litros totales.
- «Poner al día» guarda fechas aproximadas sin inventar el kilometraje; lo que solo va por kilómetros no aparece ahí.
- El aviso de respaldo sale con 4 registros o más y 45 días sin descargar; «Ahora no» lo calla 14 días.
- Sin registro no se marca como vencido: se pregunta cuándo fue la última vez.

## Datos

Viven en `localStorage` (`cofre.v1`), solo en ese navegador. El respaldo es un `.json` que se reconstruye campo por campo al cargarlo. No hay avisos automáticos del sistema (harían falta servidor y permisos): para eso está «Llevar a mi calendario».

## Fuentes del índice

- EPA y DOE de Estados Unidos (fueleconomy.gov), dominio público. Hoy se usa la copia del paquete R `fueleconomy` 1.0.0 (CC0), que llega a 2015. `indice.py` también acepta el `vehicles.csv` oficial, con años más nuevos.
- Fichas por generación armadas con datos de Wikipedia en inglés (CC BY-SA 4.0), con enlace al artículo en cada una.
- BMW Serie 1 F20: potencia, par y motores de la tabla de su artículo.

## Por confirmar

- Aceite del B38 (118i 2015 a 2019): catálogos de lubricantes dicen 4.25 L y otras fuentes 4.5 L. El sitio lo advierte. Falta el dato del manual, igual que la norma del aceite y la presión de llantas.
- Los intervalos de `plan.js` son generales, no de un fabricante.
