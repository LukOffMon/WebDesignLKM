// Partes que comparten los dos sitios (carrito, hojas, compartir). Es marcado fijo:
// el texto que escribe la gente siempre entra después con textContent.
const HTML = /* html */ `
<button type="button" class="flotante" id="flotante" hidden>
  <span class="fl-cant" id="fl-cant">0</span>
  <span class="fl-txt" id="fl-txt">Ver mi pedido</span>
  <span class="fl-total" id="fl-total">$0</span>
</button>

<dialog class="hoja" id="hoja-item" aria-labelledby="hi-nombre">
  <form method="dialog" class="hoja-caja" id="form-item">
    <span class="hoja-asa" aria-hidden="true"></span>
    <p class="hi-cat" id="hi-cat"></p>
    <h2 class="hi-nombre" id="hi-nombre"></h2>
    <p class="hi-detalle" id="hi-detalle"></p>
    <div id="hi-opciones"></div>
    <label class="campo">
      <span>Nota para la cocina (opcional)</span>
      <input type="text" id="hi-nota" maxlength="80" placeholder="Ej. sin cebolla, salsa aparte" autocomplete="off" />
    </label>
    <div class="hi-pie">
      <div class="stepper" role="group" aria-label="Cantidad">
        <button type="button" data-paso="-1" aria-label="Quitar uno">&minus;</button>
        <output id="hi-cant">1</output>
        <button type="button" data-paso="1" aria-label="Agregar uno">+</button>
      </div>
      <button type="submit" class="btn btn-oro hi-agregar" value="agregar" id="hi-agregar">Agregar</button>
    </div>
    <button type="submit" value="cerrar" class="hoja-cerrar" aria-label="Cerrar" formnovalidate>&times;</button>
  </form>
</dialog>

<dialog class="hoja hoja-alta" id="carrito" aria-labelledby="ca-titulo">
  <div class="hoja-caja">
    <span class="hoja-asa" aria-hidden="true"></span>
    <button type="button" class="hoja-cerrar" data-cerrar aria-label="Cerrar">&times;</button>

    <div class="paso" id="paso-1">
      <h2 class="ca-titulo" id="ca-titulo">Tu pedido</h2>
      <ul class="ca-lineas" id="ca-lineas"></ul>
      <p class="ca-vacio" id="ca-vacio">Todavía no agregas nada. Date una vuelta por el menú.</p>

      <div class="grupo" id="grupo">
        <div id="grupo-fuera">
          <p><b>¿Piden varios?</b> Arma un pedido en grupo: cada quien agrega lo suyo desde su celular, lo ven todos en vivo y el ticket sale con la cuenta de cada uno.</p>
          <button type="button" class="btn btn-linea btn-chico" id="btn-grupo"><svg aria-hidden="true"><use href="#i-compartir" /></svg>Pedir en grupo</button>
        </div>
        <div id="grupo-dentro" hidden>
          <p class="grupo-cabeza"><span class="vivo" id="grupo-vivo"><i></i><span>En vivo</span></span><b>Pedido en grupo</b></p>
          <p class="grupo-resumen" id="grupo-resumen"></p>
          <ul class="grupo-personas" id="grupo-personas"></ul>
          <div class="grupo-acciones">
            <button type="button" class="btn btn-wa btn-chico" id="btn-invitar"><svg aria-hidden="true"><use href="#i-compartir" /></svg>Invitar</button>
            <button type="button" class="btn btn-linea btn-chico" id="btn-listo" aria-pressed="false">Ya terminé</button>
            <button type="button" class="enlace" id="btn-salir-grupo">Salir del grupo</button>
          </div>
          <p class="ayuda">Cuando todos estén listos, <b>una sola persona</b> genera el ticket y lo envía. A los demás les avisamos.</p>
        </div>
        <div id="grupo-enviado" class="grupo-enviado" hidden>
          <p id="grupo-enviado-txt"></p>
          <button type="button" class="btn btn-oro btn-chico" id="btn-grupo-ok">Entendido</button>
        </div>
      </div>

      <form class="ca-form" id="form-pedido" novalidate>
        <label class="campo">
          <span>Tu nombre</span>
          <input name="cliente" required autocomplete="name" placeholder="¿A nombre de quién?" maxlength="40" />
        </label>
        <label class="campo">
          <span>Teléfono (opcional)</span>
          <input name="telefono" type="tel" autocomplete="tel" inputmode="tel" placeholder="Por si necesitamos llamarte" maxlength="20" />
        </label>

        <fieldset class="segmento">
          <legend>¿Cómo lo quieres?</legend>
          <label><input type="radio" name="entrega" value="recoger" checked /><span><svg aria-hidden="true"><use href="#i-tienda" /></svg>Recoger</span></label>
          <label><input type="radio" name="entrega" value="domicilio" /><span><svg aria-hidden="true"><use href="#i-moto" /></svg>A domicilio</span></label>
        </fieldset>

        <div class="condicional" data-si="domicilio">
          <label class="campo">
            <span>Dirección de entrega</span>
            <textarea name="direccion" rows="2" autocomplete="street-address" placeholder="Calle, número y colonia" maxlength="160"></textarea>
          </label>
          <label class="campo">
            <span>Referencias (opcional)</span>
            <input name="referencias" placeholder="Color de casa, entre calles..." maxlength="100" />
          </label>
          <button type="button" class="btn btn-linea btn-chico" id="btn-mi-ubicacion"><svg aria-hidden="true"><use href="#i-pin" /></svg><span>Adjuntar mi ubicación</span></button>
          <p class="ayuda">El costo de envío se confirma por WhatsApp.</p>
        </div>

        <fieldset class="segmento">
          <legend>¿Para cuándo?</legend>
          <label><input type="radio" name="cuando" value="ya" checked /><span>Lo antes posible</span></label>
          <label><input type="radio" name="cuando" value="programado" /><span>Programar</span></label>
        </fieldset>
        <div class="condicional" data-si="programado">
          <label class="campo">
            <span id="hora-etiqueta">Hora deseada</span>
            <input name="hora" type="time" step="900" />
          </label>
        </div>

        <fieldset class="segmento">
          <legend>¿Cómo pagas?</legend>
          <label><input type="radio" name="pago" value="efectivo" checked /><span>Efectivo</span></label>
          <label><input type="radio" name="pago" value="transferencia" /><span>Transferencia</span></label>
        </fieldset>
        <div class="condicional" data-si="efectivo">
          <label class="campo">
            <span>¿Con cuánto pagas? (opcional)</span>
            <input name="pagaCon" type="number" inputmode="numeric" min="0" step="1" placeholder="Para llevar tu cambio" />
          </label>
        </div>
        <div class="condicional" data-si="transferencia">
          <div class="mini-banco">
            <p><b data-banco></b> · <span data-titular></span></p>
            <p class="mono" data-clabe></p>
            <p class="mini-total">Total a transferir: <b id="total-transferir">$0</b> <button type="button" class="enlace" id="copiar-total">Copiar monto</button></p>
            <button type="button" class="btn btn-crema btn-chico" data-copiar="clabe"><svg aria-hidden="true"><use href="#i-copiar" /></svg>Copiar CLABE</button>
          </div>
        </div>

        <label class="campo">
          <span>Comentarios (opcional)</span>
          <textarea name="comentarios" rows="2" maxlength="160" placeholder="Algo más que debamos saber"></textarea>
        </label>
        <p class="error" id="error-form" role="alert"></p>
      </form>

      <div class="ca-pie">
        <p class="ca-total"><span>Total</span><b id="ca-total">$0</b></p>
        <button type="button" class="btn btn-oro btn-ancho" id="btn-ticket">Generar mi ticket</button>
      </div>
    </div>

    <div class="paso" id="paso-2" hidden>
      <h2 class="ca-titulo">Tu ticket</h2>
      <p class="ayuda">Así le llega tu pedido a la cocina. Revísalo y envíalo.</p>
      <div class="impresora" aria-hidden="true"><span></span></div>
      <div class="papel-marco">
        <pre class="papel" id="papel" tabindex="0" aria-label="Vista previa del ticket"></pre>
      </div>
      <div class="ca-pie">
        <a class="btn btn-wa btn-ancho" id="btn-enviar" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa" /></svg>Enviar por WhatsApp</a>
        <button type="button" class="btn btn-linea btn-ancho" id="btn-editar">Editar pedido</button>
      </div>
    </div>

    <div class="paso paso-listo" id="paso-3" hidden>
      <div class="listo-sello" aria-hidden="true"><svg viewBox="0 0 260 170"><use href="#logo" /></svg></div>
      <h2 class="ca-titulo">¡Pedido listo!</h2>
      <p class="listo-texto">Tu pedido <b id="listo-folio"></b> se abrió en WhatsApp. Solo dale enviar en el chat.</p>
      <div class="listo-transfer" id="listo-transfer" hidden>
        <p>Transfiere <b id="listo-total"></b> a la CLABE <span class="mono" data-clabe></span> y manda tu comprobante:</p>
        <div class="listo-botones">
          <button type="button" class="btn btn-crema btn-chico" data-copiar="clabe"><svg aria-hidden="true"><use href="#i-copiar" /></svg>Copiar CLABE</button>
          <a class="btn btn-wa btn-chico" id="btn-comprobante" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa" /></svg>Enviar comprobante</a>
        </div>
      </div>
      <div class="ca-pie">
        <a class="btn btn-linea btn-ancho" id="btn-reabrir" target="_blank" rel="noopener">¿No se abrió? Abrir WhatsApp otra vez</a>
        <button type="button" class="btn btn-oro btn-ancho" data-cerrar-listo>Volver al menú</button>
      </div>
    </div>
  </div>
</dialog>

<dialog class="hoja" id="unirse" aria-labelledby="un-titulo">
  <form method="dialog" class="hoja-caja" id="form-unirse">
    <span class="hoja-asa" aria-hidden="true"></span>
    <p class="hi-cat" id="un-cat">Pedido en grupo</p>
    <h2 class="hi-nombre" id="un-titulo">¿Cómo te llamas?</h2>
    <p class="hi-detalle" id="un-detalle">Así sabrán qué pidió cada quien y cuánto le toca pagar.</p>
    <label class="campo">
      <span>Tu nombre</span>
      <input type="text" id="un-nombre" maxlength="30" autocomplete="given-name" placeholder="Ej. Ana" required />
    </label>
    <div class="hi-pie">
      <button type="submit" value="no" class="btn btn-linea" formnovalidate>Ahora no</button>
      <button type="submit" value="si" class="btn btn-oro hi-agregar" id="un-si">Entrar al grupo</button>
    </div>
  </form>
</dialog>

<dialog class="hoja" id="panel-compartir" aria-labelledby="pc-titulo">
  <div class="hoja-caja">
    <span class="hoja-asa" aria-hidden="true"></span>
    <button type="button" class="hoja-cerrar" data-cerrar-panel aria-label="Cerrar">&times;</button>
    <p class="hi-cat" id="pc-cat">Compartir</p>
    <h2 class="hi-nombre" id="pc-titulo">Compartir</h2>
    <div class="pc-vista">
      <p id="pc-texto"></p>
      <p class="pc-url mono" id="pc-url"></p>
    </div>
    <button type="button" class="btn btn-oro btn-ancho" id="pc-copiar"><svg aria-hidden="true"><use href="#i-copiar" /></svg><span>Copiar enlace</span></button>
    <p class="pc-sub">O mándalo por</p>
    <div class="pc-apps">
      <a class="pc-app" data-app="whatsapp" target="_blank" rel="noopener"><span class="pc-ico pc-wa"><svg aria-hidden="true"><use href="#i-wa" /></svg></span>WhatsApp</a>
      <a class="pc-app" data-app="telegram" target="_blank" rel="noopener"><span class="pc-ico pc-tg">T</span>Telegram</a>
      <a class="pc-app" data-app="messenger" target="_blank" rel="noopener"><span class="pc-ico pc-ms">M</span>Messenger</a>
      <a class="pc-app" data-app="sms"><span class="pc-ico pc-sms">SMS</span>Mensaje</a>
      <a class="pc-app" data-app="correo"><span class="pc-ico pc-mail">@</span>Correo</a>
      <button type="button" class="pc-app" data-app="mas" hidden><span class="pc-ico pc-mas">&middot;&middot;&middot;</span>Más apps</button>
    </div>
  </div>
</dialog>

<dialog class="hoja" id="contacto" aria-labelledby="co-titulo">
  <form method="dialog" class="hoja-caja" id="form-contacto">
    <span class="hoja-asa" aria-hidden="true"></span>
    <button type="submit" value="cerrar" class="hoja-cerrar" aria-label="Cerrar" formnovalidate>&times;</button>
    <p class="hi-cat">LKM’r · Diseño web en Aguascalientes</p>
    <h2 class="hi-nombre" id="co-titulo">¿Quieres un sitio así para tu negocio?</h2>
    <p class="hi-detalle">Llena esto y te llega como ticket a WhatsApp <b>449 209 4034</b>.</p>
    <label class="campo"><span>Tu nombre</span><input name="nombre" maxlength="40" autocomplete="name" required /></label>
    <label class="campo"><span>Tu negocio</span><input name="negocio" maxlength="60" placeholder="Nombre y giro, ej. Taquería El Güero" /></label>
    <fieldset class="hi-opciones">
      <legend>¿Qué te interesa?</legend>
      <div class="hi-chips">
        <label><input type="checkbox" name="necesita" value="Menú digital con QR" /><span>Menú digital con QR</span></label>
        <label><input type="checkbox" name="necesita" value="Pedidos por WhatsApp" /><span>Pedidos por WhatsApp</span></label>
        <label><input type="checkbox" name="necesita" value="Menú que cambio cada día" /><span>Menú que cambio cada día</span></label>
        <label><input type="checkbox" name="necesita" value="Página para mi negocio" /><span>Página para mi negocio</span></label>
        <label><input type="checkbox" name="necesita" value="Catálogo o tienda" /><span>Catálogo o tienda</span></label>
        <label><input type="checkbox" name="necesita" value="Citas o reservas" /><span>Citas o reservas</span></label>
      </div>
    </fieldset>
    <label class="campo"><span>Mensaje (opcional)</span><textarea name="mensaje" rows="2" maxlength="200"></textarea></label>
    <pre class="papel papel-mini" id="co-ticket" aria-label="Vista previa del ticket"></pre>
    <div class="hi-pie">
      <button type="submit" value="enviar" class="btn btn-wa hi-agregar"><svg aria-hidden="true"><use href="#i-wa" /></svg>Enviar por WhatsApp</button>
    </div>
  </form>
</dialog>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

export const montarPlantillas = () => document.body.insertAdjacentHTML('beforeend', HTML);
