create table rooms (
  code text primary key,
  status text not null default 'lobby',
  world text,
  round integer not null default 0,
  start_at double precision,
  end_at double precision,
  created_at double precision not null,
  expires_at double precision not null
);

create table room_players (
  room_code text not null references rooms (code) on delete cascade,
  slot integer not null check (slot in (1, 2)),
  token_hash text not null,
  look text not null,
  damage double precision not null default 0,
  emote text,
  emote_at double precision,
  last_seen double precision not null,
  primary key (room_code, slot)
);

create index rooms_expires_at on rooms (expires_at);
