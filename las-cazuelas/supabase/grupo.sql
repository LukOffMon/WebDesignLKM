-- Pedido en grupo en vivo de Las Cazuelas.
-- Cada persona guarda solo sus propias líneas con un token secreto que vive en su teléfono;
-- todos leen el grupo por su código. La tabla no se expone: solo estas tres funciones.

create table if not exists public.lc_grupo (
  grupo text not null check (grupo ~ '^[a-z0-9]{8}$'),
  token uuid not null,
  nombre text not null check (char_length(nombre) between 1 and 30),
  lineas jsonb not null default '[]'::jsonb check (jsonb_typeof(lineas) = 'array'),
  actualizado timestamptz not null default now(),
  primary key (grupo, token)
);
create index if not exists lc_grupo_actualizado on public.lc_grupo (actualizado);

alter table public.lc_grupo enable row level security;
revoke all on public.lc_grupo from anon, authenticated;

-- Guarda (o actualiza) las líneas de una persona. Limpia grupos de más de 24 h.
create or replace function public.lc_guardar(p_grupo text, p_token uuid, p_nombre text, p_lineas jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_grupo !~ '^[a-z0-9]{8}$' then raise exception 'grupo invalido'; end if;
  if p_nombre is null or char_length(btrim(p_nombre)) not between 1 and 30 then raise exception 'nombre invalido'; end if;
  if jsonb_typeof(p_lineas) <> 'array' or jsonb_array_length(p_lineas) > 60 or pg_column_size(p_lineas) > 8000 then
    raise exception 'lineas invalidas';
  end if;
  if not exists (select 1 from public.lc_grupo where grupo = p_grupo and token = p_token)
     and (select count(*) from public.lc_grupo where grupo = p_grupo) >= 20 then
    raise exception 'grupo lleno';
  end if;

  insert into public.lc_grupo as g (grupo, token, nombre, lineas, actualizado)
  values (p_grupo, p_token, btrim(p_nombre), p_lineas, now())
  on conflict (grupo, token) do update
    set nombre = excluded.nombre, lineas = excluded.lineas, actualizado = now();

  delete from public.lc_grupo where actualizado < now() - interval '24 hours';
end;
$$;

-- Lee el grupo sin exponer tokens; marca cuál fila es la de quien pregunta.
create or replace function public.lc_leer(p_grupo text, p_token uuid default null)
returns table (nombre text, lineas jsonb, actualizado timestamptz, yo boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select g.nombre, g.lineas, g.actualizado, g.token = p_token
  from public.lc_grupo g
  where g.grupo = p_grupo and g.actualizado > now() - interval '24 hours'
  order by g.actualizado;
$$;

-- Sale del grupo (borra solo la fila de ese token).
create or replace function public.lc_salir(p_grupo text, p_token uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.lc_grupo where grupo = p_grupo and token = p_token;
$$;

revoke all on function public.lc_guardar(text, uuid, text, jsonb) from public;
revoke all on function public.lc_leer(text, uuid) from public;
revoke all on function public.lc_salir(text, uuid) from public;
grant execute on function public.lc_guardar(text, uuid, text, jsonb) to anon, authenticated;
grant execute on function public.lc_leer(text, uuid) to anon, authenticated;
grant execute on function public.lc_salir(text, uuid) to anon, authenticated;
