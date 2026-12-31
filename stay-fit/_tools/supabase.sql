-- STAY fit · panel del dueño. Todo lleva el prefijo stayfit_ porque el proyecto se comparte con otros sitios.
-- Las tablas no tienen políticas a propósito: solo se llega a ellas por las funciones de abajo.
-- La clave no está aquí: se pone aparte (ver LEEME.md, «Si se pierde la clave»).

create table public.stayfit_versiones (
  id bigint generated always as identity primary key,
  datos jsonb not null,
  creado timestamptz not null default now()
);
create table public.stayfit_clave (
  id int primary key default 1 check (id = 1),
  hash text not null,
  cambiada timestamptz not null default now()
);
create table public.stayfit_sesiones (
  token_hash text primary key,
  vence timestamptz not null
);
create table public.stayfit_intentos (
  id bigint generated always as identity primary key,
  ip text not null,
  cuando timestamptz not null default now()
);
create index stayfit_intentos_cuando on public.stayfit_intentos (cuando);

alter table public.stayfit_versiones enable row level security;
alter table public.stayfit_clave enable row level security;
alter table public.stayfit_sesiones enable row level security;
alter table public.stayfit_intentos enable row level security;
revoke all on public.stayfit_versiones, public.stayfit_clave, public.stayfit_sesiones, public.stayfit_intentos from anon, authenticated;

-- Mayúsculas, espacios y guiones no cuentan: el teclado del celular los mete solo.
create function public.stayfit_norma(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(lower(coalesce(p, '')), '[^a-z0-9ñ]', '', 'g')
$$;

create function public.stayfit_hora(p text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p ~ '^(([01][0-9]|2[0-3]):[0-5][0-9]|24:00)$', false)
$$;

create function public.stayfit_fecha(p text) returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p is null or p !~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' then return false; end if;
  return to_char(make_date(left(p, 4)::int, substr(p, 6, 2)::int, right(p, 2)::int), 'YYYY-MM-DD') = p;
exception when others then return false;
end $$;

create function public.stayfit_entero(p jsonb, p_max int) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(case when jsonb_typeof(p) = 'number' and p::text ~ '^[0-9]{1,6}$' then p::text::int <= p_max else false end, false)
$$;

create function public.stayfit_texto(p jsonb, p_min int, p_max int) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(jsonb_typeof(p) = 'string' and length(btrim(p #>> '{}')) between p_min and p_max, false)
$$;

create function public.stayfit_llaves(p jsonb, variadic p_ok text[]) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'object'
    then (select count(*) from jsonb_object_keys(p)) = cardinality(p_ok) and p ?& p_ok
    else false end
$$;

-- Promoción opcional: { precio, hasta }. Siempre más barata que el precio normal.
create function public.stayfit_promo_ok(p jsonb, p_min int, p_normal int) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(case when public.stayfit_llaves(p, 'precio', 'hasta') and public.stayfit_entero(p->'precio', 20000)
    then (p->>'precio')::int >= p_min and (p->>'precio')::int < p_normal and public.stayfit_fecha(p->>'hasta') else false end, false)
$$;

-- Devuelve null si el documento sirve; si no, qué está mal, en palabras del dueño.
create function public.stayfit_error(d jsonb) returns text language plpgsql immutable set search_path = '' as $$
declare x jsonb; ids text[] := '{}';
begin
  if d is null or length(d::text) > 40000 then return 'Son demasiados datos.'; end if;
  if jsonb_typeof(d) <> 'object' then return 'Faltan datos.'; end if;
  if not public.stayfit_llaves(d - 'inscripcionPromo' - 'proximo', 'planes', 'inscripcion', 'estudiante', 'horario', 'especiales', 'aviso', 'telefono', 'whatsapp') then return 'Faltan datos.'; end if;

  if jsonb_typeof(d->'planes') <> 'array' or jsonb_array_length(d->'planes') not between 3 and 8 then return 'Puede haber entre 3 y 8 planes.'; end if;
  for x in select * from jsonb_array_elements(d->'planes') loop
    if jsonb_typeof(x) <> 'object' or not public.stayfit_llaves(case when jsonb_typeof(x) = 'object' then x - 'promo' end, 'id', 'nombre', 'precio', 'detalle', 'visible') or jsonb_typeof(x->'visible') <> 'boolean'
      or coalesce(x->>'id', '') !~ '^[a-z0-9]{1,20}$' or not public.stayfit_texto(x->'nombre', 1, 30) or not public.stayfit_texto(x->'detalle', 0, 80)
      then return 'Revisa el nombre de los planes.'; end if;
    if not public.stayfit_entero(x->'precio', 20000) or (x->>'precio')::int < 1 then return 'Revisa el precio de «' || (x->>'nombre') || '».'; end if;
    if x ? 'promo' and not public.stayfit_promo_ok(x->'promo', 1, (x->>'precio')::int) then return 'La promoción de «' || (x->>'nombre') || '» debe costar menos que el precio normal y llevar fecha.'; end if;
    ids := ids || (x->>'id');
  end loop;
  if not ids @> array['visita', 'semana', 'mensualidad'] or cardinality(ids) <> (select count(distinct i) from unnest(ids) i) then return 'Faltan los planes de siempre.'; end if;

  if not public.stayfit_entero(d->'inscripcion', 20000) then return 'Revisa la inscripción.'; end if;
  if d ? 'inscripcionPromo' and not public.stayfit_promo_ok(d->'inscripcionPromo', 0, (d->>'inscripcion')::int) then return 'La promoción de inscripción debe costar menos que la normal y llevar fecha.'; end if;
  x := d->'estudiante';
  if not public.stayfit_llaves(x, 'activa', 'precio') or jsonb_typeof(x->'activa') <> 'boolean' or not public.stayfit_entero(x->'precio', 20000) or (x->>'precio')::int < 1
    then return 'Revisa la promo de estudiante.'; end if;

  if jsonb_typeof(d->'horario') <> 'array' or jsonb_array_length(d->'horario') <> 7 then return 'El horario necesita los 7 días.'; end if;
  for x in select * from jsonb_array_elements(d->'horario') loop
    if jsonb_typeof(x) = 'null' then continue; end if;
    if jsonb_typeof(x) <> 'array' or jsonb_array_length(x) <> 2 or not public.stayfit_hora(x->>0) or not public.stayfit_hora(x->>1) or (x->>0) collate "C" >= (x->>1) collate "C"
      then return 'La hora de cerrar debe ser después de la de abrir.'; end if;
  end loop;

  if jsonb_typeof(d->'especiales') <> 'array' or jsonb_array_length(d->'especiales') > 40 then return 'Son demasiados días especiales.'; end if;
  for x in select * from jsonb_array_elements(d->'especiales') loop
    if not public.stayfit_llaves(x, 'id', 'tipo', 'nombre', 'desde', 'hasta', 'abre', 'cierra', 'nota') or coalesce(x->>'id', '') !~ '^[a-z0-9]{1,20}$'
      or coalesce(x->>'tipo', '') not in ('cerrado', 'horario', 'evento') or not public.stayfit_texto(x->'nombre', 1, 50) or not public.stayfit_texto(x->'nota', 0, 140)
      then return 'Revisa el nombre del día especial.'; end if;
    if not public.stayfit_fecha(x->>'desde') or not public.stayfit_fecha(x->>'hasta') or (x->>'hasta') collate "C" < (x->>'desde') collate "C"
      or (x->>'hasta')::date - (x->>'desde')::date > 60 then return 'Revisa las fechas de «' || (x->>'nombre') || '».'; end if;
    if x->>'tipo' = 'cerrado' then
      if x->>'abre' <> '' or x->>'cierra' <> '' then return 'Un día cerrado no lleva horas.'; end if;
    elsif not public.stayfit_hora(x->>'abre') or not public.stayfit_hora(x->>'cierra') or (x->>'abre') collate "C" >= (x->>'cierra') collate "C" then
      return 'Revisa las horas de «' || (x->>'nombre') || '».';
    end if;
  end loop;
  if exists (
    select 1 from jsonb_array_elements(d->'especiales') with ordinality a(v, n) join jsonb_array_elements(d->'especiales') with ordinality b(v, n) on a.n < b.n
    where a.v->>'tipo' <> 'evento' and b.v->>'tipo' <> 'evento'
      and (a.v->>'desde')::date <= (b.v->>'hasta')::date and (b.v->>'desde')::date <= (a.v->>'hasta')::date
  ) then return 'Hay dos cierres u horarios distintos para el mismo día.'; end if;

  x := d->'aviso';
  if not public.stayfit_llaves(x, 'texto', 'hasta') or not public.stayfit_texto(x->'texto', 0, 140) or (coalesce(x->>'hasta', '') <> '' and not public.stayfit_fecha(x->>'hasta'))
    then return 'Revisa el aviso.'; end if;
  if jsonb_typeof(d->'telefono') <> 'string' or d->>'telefono' !~ '^[0-9]{10}$' then return 'El teléfono lleva 10 números.'; end if;
  if jsonb_typeof(d->'whatsapp') <> 'string' or d->>'whatsapp' !~ '^([0-9]{10})?$' then return 'El WhatsApp lleva 10 números.'; end if;
  -- Precios programados: el documento que resultaría ese día tiene que pasar estas mismas reglas.
  if d ? 'proximo' then
    x := d->'proximo';
    if not public.stayfit_llaves(x, 'desde', 'planes', 'inscripcion', 'estudiante') or not public.stayfit_fecha(x->>'desde') then return 'Revisa el día en que empiezan los precios nuevos.'; end if;
    return 'Precios nuevos: ' || public.stayfit_error((d - 'proximo' - 'inscripcionPromo') || (x - 'desde'));
  end if;
  return null;
end $$;

create function public.stayfit_sesion_ok(p_token text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stayfit_sesiones where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and vence > now())
$$;

-- 1. Lo que lee el sitio.
create function public.stayfit_publico() returns jsonb language sql stable security definer set search_path = '' as $$
  select datos from public.stayfit_versiones order by id desc limit 1
$$;

-- 2. Entrar. Contesta con ok:false en vez de error para que el intento fallido sí quede contado.
create function public.stayfit_entrar(p_clave text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  v_ip text := left(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '?'), 60);
  v_token text;
begin
  perform pg_advisory_xact_lock(hashtext('stayfit_entrar'));
  delete from public.stayfit_intentos where cuando < now() - interval '1 day';
  if (select count(*) from public.stayfit_intentos where ip = v_ip and cuando > now() - interval '15 minutes') >= 8
    or (select count(*) from public.stayfit_intentos where cuando > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'motivo', 'espera');
  end if;
  if length(coalesce(p_clave, '')) > 100 or not exists (select 1 from public.stayfit_clave where hash = extensions.crypt(public.stayfit_norma(p_clave), hash)) then
    insert into public.stayfit_intentos (ip) values (v_ip);
    return jsonb_build_object('ok', false, 'motivo', 'clave');
  end if;
  delete from public.stayfit_intentos where ip = v_ip;
  delete from public.stayfit_sesiones where vence < now();
  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.stayfit_sesiones values (encode(sha256(convert_to(v_token, 'UTF8')), 'hex'), now() + interval '180 days');
  return jsonb_build_object('ok', true, 'token', v_token);
end $$;

-- 3. Lo que ve el panel: versión actual y las 20 anteriores.
create function public.stayfit_panel(p_token text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.stayfit_sesion_ok(p_token) then return jsonb_build_object('ok', false, 'motivo', 'sesion'); end if;
  return jsonb_build_object('ok', true, 'versiones', (
    select jsonb_agg(jsonb_build_object('id', id, 'datos', datos, 'creado', creado) order by id desc)
    from (select * from public.stayfit_versiones order by id desc limit 21) v));
end $$;

-- 4. Guardar: siempre una fila nueva. p_base es la versión sobre la que se editó.
create function public.stayfit_guardar(p_token text, p_datos jsonb, p_base bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_error text;
begin
  if not public.stayfit_sesion_ok(p_token) then return jsonb_build_object('ok', false, 'motivo', 'sesion'); end if;
  v_error := public.stayfit_error(p_datos);
  if v_error is not null then return jsonb_build_object('ok', false, 'motivo', 'datos', 'mensaje', v_error); end if;
  perform pg_advisory_xact_lock(hashtext('stayfit_guardar'));
  select max(id) into v_id from public.stayfit_versiones;
  if v_id is distinct from p_base then return jsonb_build_object('ok', false, 'motivo', 'cambio'); end if;
  insert into public.stayfit_versiones (datos) values (p_datos) returning id into v_id;
  delete from public.stayfit_versiones where id <= v_id - 200;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- 5. Cambiar la clave cierra la sesión en todos los demás teléfonos.
create function public.stayfit_cambiar_clave(p_token text, p_nueva text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.stayfit_sesion_ok(p_token) then return jsonb_build_object('ok', false, 'motivo', 'sesion'); end if;
  if length(public.stayfit_norma(p_nueva)) not between 10 and 60 then return jsonb_build_object('ok', false, 'motivo', 'datos', 'mensaje', 'La clave necesita al menos 10 letras o números.'); end if;
  update public.stayfit_clave set hash = extensions.crypt(public.stayfit_norma(p_nueva), extensions.gen_salt('bf', 10)), cambiada = now() where id = 1;
  delete from public.stayfit_sesiones where token_hash <> encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  return jsonb_build_object('ok', true);
end $$;

create function public.stayfit_salir(p_token text) returns jsonb language sql security definer set search_path = '' as $$
  delete from public.stayfit_sesiones where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  select jsonb_build_object('ok', true);
$$;

revoke all on function public.stayfit_norma(text), public.stayfit_hora(text), public.stayfit_fecha(text), public.stayfit_entero(jsonb, int),
  public.stayfit_texto(jsonb, int, int), public.stayfit_promo_ok(jsonb, int, int), public.stayfit_llaves(jsonb, text[]), public.stayfit_error(jsonb), public.stayfit_sesion_ok(text) from public, anon, authenticated;
revoke all on function public.stayfit_publico(), public.stayfit_entrar(text), public.stayfit_panel(text), public.stayfit_guardar(text, jsonb, bigint),
  public.stayfit_cambiar_clave(text, text), public.stayfit_salir(text) from public, authenticated;
grant execute on function public.stayfit_publico(), public.stayfit_entrar(text), public.stayfit_panel(text), public.stayfit_guardar(text, jsonb, bigint),
  public.stayfit_cambiar_clave(text, text), public.stayfit_salir(text) to anon;

insert into public.stayfit_versiones (datos) values ('{
  "planes": [
    {"id": "visita", "nombre": "Visita", "precio": 50, "detalle": "Acceso por un día", "visible": true},
    {"id": "semana", "nombre": "Semana", "precio": 150, "detalle": "7 días de acceso", "visible": true},
    {"id": "mensualidad", "nombre": "Mensualidad", "precio": 450, "detalle": "Acceso ilimitado por 30 días", "visible": true}
  ],
  "inscripcion": 100,
  "estudiante": {"activa": true, "precio": 400},
  "horario": [["08:00", "14:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["06:00", "23:00"], ["08:00", "16:00"]],
  "especiales": [],
  "aviso": {"texto": "", "hasta": ""},
  "telefono": "4494128353",
  "whatsapp": ""
}');
