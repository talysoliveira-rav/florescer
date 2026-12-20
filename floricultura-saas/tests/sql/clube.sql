-- Testes do Clube de Flores (banco descartável com as migrações aplicadas). Termina com "CLUBE: OK".
begin;
set search_path = public, extensions;
insert into organizations (id, name, slug) values
  ('00000000-0000-0000-0000-0000000001a0', 'A', 'clube-a'), ('00000000-0000-0000-0000-0000000001b0', 'B', 'clube-b');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000001aa', 'a@c.com'), ('00000000-0000-0000-0000-0000000001bb', 'b@c.com');
insert into memberships (org_id, user_id, role) values
  ('00000000-0000-0000-0000-0000000001a0', '00000000-0000-0000-0000-0000000001aa', 'owner'),
  ('00000000-0000-0000-0000-0000000001b0', '00000000-0000-0000-0000-0000000001bb', 'owner');
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000001aa';
insert into club_simulations (org_id, state) values ('00000000-0000-0000-0000-0000000001a0', '{"step":2}');
do $$ begin
  insert into club_simulations (org_id, state) values ('00000000-0000-0000-0000-0000000001b0', '{}');
  raise exception 'FALHOU: gravou na loja B';
exception when insufficient_privilege then raise notice 'ok - loja A não grava na loja B';
end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000001bb';
do $$ begin
  if (select count(*) from club_simulations) <> 0 then raise exception 'FALHOU: loja B leu a loja A'; end if;
  update club_simulations set state = '{}' where org_id = '00000000-0000-0000-0000-0000000001a0';
  if (select count(*) from club_simulations) <> 0 then raise exception 'FALHOU'; end if;
  raise notice 'ok - loja B não lê nem altera a simulação da loja A';
end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000001aa';
do $$ begin
  if (select state->>'step' from club_simulations) <> '2' then raise exception 'FALHOU: loja A perdeu o progresso'; end if;
  raise notice 'ok - loja A lê o próprio progresso';
end $$;
reset role;
select 'CLUBE: OK';
rollback;
