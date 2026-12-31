-- Only aggregate numbers. No per-event rows, browser fields or session keys.
create schema kart;
revoke all on schema kart from public, anon, authenticated;
create table kart.owner (
  singleton boolean primary key default true check (singleton),
  since date not null default (now() at time zone 'Asia/Shanghai')::date,
  verifier text not null check (verifier ~ '^[0-9a-f]{64}$')
);
create table kart.days (
  day date primary key,
  opens bigint not null, qr bigint not null, downloads bigint not null,
  updates bigint not null, installs bigint not null, launches bigint not null,
  races bigint not null, rides bigint not null, race_finishes bigint not null,
  ride_finishes bigint not null, metres bigint not null
);
-- Two rotating slots cover this minute and the last completed minute.
create table kart.live (
  slot smallint primary key check (slot in (0, 1)),
  minute_no bigint not null,
  pages bigint not null
);
alter table kart.owner enable row level security;
alter table kart.days enable row level security;
alter table kart.live enable row level security;
revoke all on all tables in schema kart from public, anon, authenticated;

create function public.kart_add(kind text, distance int, counted boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  now_at timestamptz := statement_timestamp();
  today date := (now_at at time zone 'Asia/Shanghai')::date;
  m bigint := floor(extract(epoch from now_at)/60);
begin
  if kind is null or distance is null or counted is null or
     kind not in ('open','qr','launch','download','update','install','race','ride','raceFinish','rideFinish','pulse') or
     distance not between 0 and 700000 or
     (kind in ('open','qr','launch','download','update','install') and (distance<>0 or counted)) or
     (kind='pulse' and distance=0 and not counted) then
    raise exception 'invalid count' using errcode='22023';
  end if;
  insert into kart.days as d values (
    today,(kind in ('open','qr','launch'))::int,(kind='qr')::int,(kind='download')::int,
    (kind='update')::int,(kind='install')::int,(kind='launch')::int,
    (kind='race')::int,(kind='ride')::int,(kind='raceFinish')::int,(kind='rideFinish')::int,distance)
  on conflict(day) do update set
    opens=d.opens+excluded.opens, qr=d.qr+excluded.qr, downloads=d.downloads+excluded.downloads,
    updates=d.updates+excluded.updates, installs=d.installs+excluded.installs, launches=d.launches+excluded.launches,
    races=d.races+excluded.races, rides=d.rides+excluded.rides,
    race_finishes=d.race_finishes+excluded.race_finishes, ride_finishes=d.ride_finishes+excluded.ride_finishes,
    metres=d.metres+excluded.metres;
  if counted then
    insert into kart.live as l values (m%2,m,1)
    on conflict(slot) do update set minute_no=m,
      pages=case when l.minute_no=m then l.pages+1 else 1 end
    where l.minute_no<=m;
  end if;
end
$$;

-- The server sends a derived proof. Only its verifier lives in Postgres.
create function public.kart_summary(proof text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  now_at timestamptz := statement_timestamp();
  today date := (now_at at time zone 'Asia/Shanghai')::date;
  since_day date;
  result jsonb;
begin
  select since into since_day from kart.owner
    where length(proof)=64 and verifier=encode(sha256(convert_to(proof,'UTF8')),'hex');
  if since_day is null then
    raise exception 'access denied' using errcode='42501';
  end if;
  select jsonb_build_object(
    'asOf',now_at,'since',since_day,
    'active',coalesce((select pages from kart.live where minute_no=floor(extract(epoch from now_at)/60)-1),0),
    'days',jsonb_agg(jsonb_build_object(
      'day',today-n,'open',coalesce(opens,0),'qr',coalesce(qr,0),
      'download',coalesce(downloads,0),'update',coalesce(updates,0),
      'install',coalesce(installs,0),'launch',coalesce(launches,0),
      'race',coalesce(races,0),'ride',coalesce(rides,0),
      'raceFinish',coalesce(race_finishes,0),'rideFinish',coalesce(ride_finishes,0),
      'metres',coalesce(metres,0)) order by n desc)
  ) into result
  from generate_series(0,29) n left join kart.days on day=today-n;
  return result;
end
$$;
revoke all on function public.kart_add(text,int,boolean), public.kart_summary(text) from public, anon, authenticated;
grant execute on function public.kart_add(text,int,boolean), public.kart_summary(text) to anon;
