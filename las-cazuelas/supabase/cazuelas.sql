-- Las Cazuelas: menú diario de la Cocina Económica, ajustes de los dos locales y panel del dueño.
-- Se corre una vez en el SQL Editor de Supabase (después de grupo.sql). Volver a correrlo no borra datos.
-- Las tablas no se exponen: el sitio solo llama a las funciones de abajo.
-- La clave del panel NO va en este archivo (el repo es público): se pone con la línea del final, aparte.

create extension if not exists pgcrypto with schema extensions;

-- Horario, avisos, agotados y precios de cada local.
create table if not exists public.lc_ajustes (
  local text primary key check (local in ('cocina', 'cenaduria')),
  datos jsonb not null default '{}'::jsonb check (jsonb_typeof(datos) = 'object'),
  actualizado timestamptz not null default now()
);

-- Menú de la Cocina Económica, uno por día.
create table if not exists public.lc_menu (
  fecha date primary key,
  datos jsonb not null check (jsonb_typeof(datos) = 'object'),
  actualizado timestamptz not null default now()
);

-- Clave del panel (solo el hash), sesiones y intentos fallidos.
create table if not exists public.lc_admin (
  id int primary key default 1 check (id = 1),
  hash text not null
);
create table if not exists public.lc_sesion (
  token uuid primary key default gen_random_uuid(),
  expira timestamptz not null default now() + interval '30 days'
);
create table if not exists public.lc_intento (
  origen text not null,
  momento timestamptz not null default now()
);
create index if not exists lc_intento_momento on public.lc_intento (origen, momento);

alter table public.lc_ajustes enable row level security;
alter table public.lc_menu enable row level security;
alter table public.lc_admin enable row level security;
alter table public.lc_sesion enable row level security;
alter table public.lc_intento enable row level security;
revoke all on public.lc_ajustes, public.lc_menu, public.lc_admin, public.lc_sesion, public.lc_intento from anon, authenticated;

-- Día de hoy en Aguascalientes.
create or replace function public.lc_hoy() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Mexico_City')::date;
$$;

-- Lo que ven los clientes: ajustes de los dos locales y el menú de hoy y de mañana.
create or replace function public.lc_publico()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'hoy', public.lc_hoy(),
    'ajustes', coalesce((select jsonb_object_agg(local, datos) from public.lc_ajustes), '{}'::jsonb),
    'menu', (select datos || jsonb_build_object('actualizado', actualizado) from public.lc_menu where fecha = public.lc_hoy()),
    'manana', (select datos from public.lc_menu where fecha = public.lc_hoy() + 1)
  );
$$;

-- Revisa la sesión del panel; si no sirve, error 'sesion'.
create or replace function public.lc_validar(p_token uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_token is null or not exists (select 1 from public.lc_sesion where token = p_token and expira > now()) then
    raise exception 'sesion';
  end if;
end; $$;

-- Entrar al panel. Máximo 8 intentos fallidos cada 15 min por conexión.
create or replace function public.lc_admin_entrar(p_clave text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_origen text := coalesce(split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1), 'x');
  v_token uuid;
begin
  delete from public.lc_intento where momento < now() - interval '1 day';
  delete from public.lc_sesion where expira < now();
  if (select count(*) from public.lc_intento where origen = v_origen and momento > now() - interval '15 minutes') >= 8 then
    raise exception 'espera';
  end if;
  if p_clave is null or not exists (select 1 from public.lc_admin where id = 1 and hash = extensions.crypt(p_clave, hash)) then
    insert into public.lc_intento (origen) values (v_origen);
    raise exception 'clave';
  end if;
  insert into public.lc_sesion default values returning token into v_token;
  return v_token;
end; $$;

create or replace function public.lc_admin_salir(p_token uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.lc_sesion where token = p_token;
$$;

-- Todo lo que el panel necesita: ajustes y menús de los últimos 60 días y los que vienen.
create or replace function public.lc_admin_leer(p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.lc_validar(p_token);
  return jsonb_build_object(
    'hoy', public.lc_hoy(),
    'ajustes', coalesce((select jsonb_object_agg(local, datos) from public.lc_ajustes), '{}'::jsonb),
    'menus', coalesce((
      select jsonb_agg(jsonb_build_object('fecha', fecha, 'datos', datos, 'actualizado', actualizado) order by fecha)
      from public.lc_menu where fecha >= public.lc_hoy() - 60
    ), '[]'::jsonb)
  );
end; $$;

-- Publica (o borra, con p_datos nulo) el menú de un día. Lo de hace más de 90 días se borra solo.
create or replace function public.lc_admin_menu(p_token uuid, p_fecha date, p_datos jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare v_cuando timestamptz := now();
begin
  perform public.lc_validar(p_token);
  if p_fecha < public.lc_hoy() - 7 or p_fecha > public.lc_hoy() + 60 then raise exception 'fecha'; end if;
  if p_datos is null then
    delete from public.lc_menu where fecha = p_fecha;
  else
    if jsonb_typeof(p_datos) <> 'object' or pg_column_size(p_datos) > 30000 then raise exception 'menu'; end if;
    insert into public.lc_menu (fecha, datos, actualizado) values (p_fecha, p_datos, v_cuando)
    on conflict (fecha) do update set datos = excluded.datos, actualizado = excluded.actualizado;
  end if;
  delete from public.lc_menu where fecha < public.lc_hoy() - 90;
  return v_cuando;
end; $$;

-- Guarda horario, avisos, agotados y precios de un local.
create or replace function public.lc_admin_ajustes(p_token uuid, p_local text, p_datos jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.lc_validar(p_token);
  if p_local not in ('cocina', 'cenaduria') then raise exception 'local'; end if;
  if jsonb_typeof(p_datos) <> 'object' or pg_column_size(p_datos) > 60000 then raise exception 'ajustes'; end if;
  insert into public.lc_ajustes (local, datos, actualizado) values (p_local, p_datos, now())
  on conflict (local) do update set datos = excluded.datos, actualizado = excluded.actualizado;
end; $$;

-- Cambia la clave (pide la actual) y cierra las demás sesiones.
create or replace function public.lc_admin_clave(p_token uuid, p_actual text, p_nueva text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.lc_validar(p_token);
  if not exists (select 1 from public.lc_admin where id = 1 and hash = extensions.crypt(p_actual, hash)) then
    raise exception 'clave';
  end if;
  if char_length(coalesce(p_nueva, '')) < 8 then raise exception 'corta'; end if;
  update public.lc_admin set hash = extensions.crypt(p_nueva, extensions.gen_salt('bf')) where id = 1;
  delete from public.lc_sesion where token <> p_token;
end; $$;

revoke all on function public.lc_hoy() from public;
revoke all on function public.lc_publico() from public;
revoke all on function public.lc_validar(uuid) from public;
revoke all on function public.lc_admin_entrar(text) from public;
revoke all on function public.lc_admin_salir(uuid) from public;
revoke all on function public.lc_admin_leer(uuid) from public;
revoke all on function public.lc_admin_menu(uuid, date, jsonb) from public;
revoke all on function public.lc_admin_ajustes(uuid, text, jsonb) from public;
revoke all on function public.lc_admin_clave(uuid, text, text) from public;
grant execute on function public.lc_publico() to anon, authenticated;
grant execute on function public.lc_admin_entrar(text) to anon, authenticated;
grant execute on function public.lc_admin_salir(uuid) to anon, authenticated;
grant execute on function public.lc_admin_leer(uuid) to anon, authenticated;
grant execute on function public.lc_admin_menu(uuid, date, jsonb) to anon, authenticated;
grant execute on function public.lc_admin_ajustes(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.lc_admin_clave(uuid, text, text) to anon, authenticated;

-- Clave inicial del panel: cambia TU_CLAVE y corre solo esta línea (no la guardes en el repo).
-- insert into public.lc_admin (id, hash) values (1, extensions.crypt('TU_CLAVE', extensions.gen_salt('bf')))
--   on conflict (id) do update set hash = excluded.hash;

-- ---------- Pedido en grupo, versión 2 (requiere grupo.sql) ----------
-- Cada quien marca «Ya terminé» y, cuando alguien envía el pedido, el grupo queda cerrado
-- para que nadie lo mande dos veces.
alter table public.lc_grupo add column if not exists listo boolean not null default false;
create table if not exists public.lc_grupo_envio (
  grupo text primary key,
  nombre text not null,
  folio text not null,
  momento timestamptz not null default now()
);
alter table public.lc_grupo_envio enable row level security;
revoke all on public.lc_grupo_envio from anon, authenticated;

create or replace function public.lc_grupo_guardar(p_grupo text, p_token uuid, p_nombre text, p_lineas jsonb, p_listo boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.lc_grupo_envio where grupo = p_grupo) then raise exception 'enviado'; end if;
  perform public.lc_guardar(p_grupo, p_token, p_nombre, p_lineas);
  update public.lc_grupo set listo = coalesce(p_listo, false) where grupo = p_grupo and token = p_token;
end; $$;

create or replace function public.lc_grupo_leer(p_grupo text, p_token uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'personas', coalesce((
      select jsonb_agg(jsonb_build_object('nombre', g.nombre, 'lineas', g.lineas, 'listo', g.listo, 'yo', g.token = p_token) order by g.actualizado)
      from public.lc_grupo g
      where g.grupo = p_grupo and g.actualizado > now() - interval '24 hours'
    ), '[]'::jsonb),
    'enviado', (select jsonb_build_object('nombre', e.nombre, 'folio', e.folio, 'momento', e.momento)
                from public.lc_grupo_envio e where e.grupo = p_grupo)
  );
$$;

-- Marca el grupo como enviado. Solo lo puede hacer alguien que esté dentro.
create or replace function public.lc_grupo_enviar(p_grupo text, p_token uuid, p_folio text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_nombre text;
begin
  select nombre into v_nombre from public.lc_grupo where grupo = p_grupo and token = p_token;
  if v_nombre is null then raise exception 'fuera'; end if;
  if char_length(coalesce(p_folio, '')) not between 1 and 20 then raise exception 'folio'; end if;
  insert into public.lc_grupo_envio (grupo, nombre, folio) values (p_grupo, v_nombre, p_folio)
  on conflict (grupo) do nothing;
  delete from public.lc_grupo_envio where momento < now() - interval '24 hours';
end; $$;

revoke all on function public.lc_grupo_guardar(text, uuid, text, jsonb, boolean) from public;
revoke all on function public.lc_grupo_leer(text, uuid) from public;
revoke all on function public.lc_grupo_enviar(text, uuid, text) from public;
grant execute on function public.lc_grupo_guardar(text, uuid, text, jsonb, boolean) to anon, authenticated;
grant execute on function public.lc_grupo_leer(text, uuid) to anon, authenticated;
grant execute on function public.lc_grupo_enviar(text, uuid, text) to anon, authenticated;
