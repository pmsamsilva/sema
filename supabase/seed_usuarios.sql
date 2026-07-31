-- Usuários iniciais do painel. Execute depois de
-- supabase/migrations/004_usuarios_auth.sql (ou depois de schema.sql, se for
-- uma instalação nova).
--
-- As senhas são convertidas para hash bcrypt no próprio banco, via
-- pgcrypto's crypt()/gen_salt('bf') — nunca ficam em texto puro na tabela.
-- Esse hash é 100% compatível com o bcryptjs usado pelo login da aplicação.
--
-- IMPORTANTE: "andmat2008" é só a senha do primeiro acesso do admin. Assim
-- que o sistema estiver publicado, faça login como admin, abra o painel de
-- administração de usuários e troque essa senha por uma definitiva.

insert into public.usuarios (usuario, senha_hash, nome_exibicao, nivel_acesso, ativo)
values
  ('admin', crypt('andmat2008', gen_salt('bf', 10)), 'Administrador', 'admin', true),
  ('bemestar', crypt('semabe', gen_salt('bf', 10)), 'Bem-Estar Animal', 'edicao', true)
on conflict (usuario) do nothing;
