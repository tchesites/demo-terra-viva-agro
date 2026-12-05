# Supabase — configuração do painel

O site funciona sem Supabase (modo demonstração), mas o painel só compartilha
os produtos entre dispositivos quando o projeto está configurado. Leva uns 10
minutos.

## 1. Criar o projeto

1. Entre em [supabase.com](https://supabase.com) e crie um projeto novo.
2. Região: **South America (São Paulo)**.
3. Guarde a senha do banco (não é usada pelo site, mas é necessária para o
   projeto).

## 2. Rodar o esquema

No menu **SQL Editor**, abra uma consulta nova, cole o conteúdo de
[`supabase/schema.sql`](../supabase/schema.sql) e clique em **Run**.

O script cria:

- a tabela `public.produtos`;
- a lista `public.admins` (quem pode editar);
- as políticas de RLS (visitante lê só produto disponível; admin logado lê,
  cria, edita e exclui);
- o bucket público `produtos` para as fotos, com escrita só para admin.

## 3. Criar o usuário administrador

1. Vá em **Authentication → Users → Add user**.
2. Informe o e-mail e a senha da loja.
3. Marque **Auto Confirm User** (ou confirme pelo e-mail).

O painel usa e-mail + senha; não é necessário login social.

Guia detalhado, incluindo teste e remoção de acesso:
[`criar-usuario-admin.md`](criar-usuario-admin.md).

## 4. Liberar o e-mail na lista de admins

Volte ao **SQL Editor** e rode, trocando pelo e-mail do passo anterior:

```sql
insert into public.admins (email)
values ('dono@terravivaagro.com.br')
on conflict (email) do nothing;
```

Sem essa linha o login funciona, mas o RLS bloqueia qualquer escrita no
catálogo — é a proteção contra um usuário autenticado que não seja da loja.

## 5. Carregar os produtos de exemplo

Rode [`supabase/seed.sql`](../supabase/seed.sql) no SQL Editor. Ele insere os 12
produtos do demo. O `on conflict do nothing` não sobrescreve produtos que já
tenham sido editados.

## 6. Ligar o site ao projeto

Em **Project Settings → API Keys**, copie:

- **Project URL**
- **Publishable key** (`sb_publishable_...`)

Projetos antigos mostram essa chave como **anon public key** (um JWT). Em
projetos novos, a chave legada pode ser recusada pela API; use a publishable.

Crie um `.env` na raiz do projeto (não commite):

```bash
PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

Rode `npm run dev` e abra `/admin/`. O aviso de modo demonstração desaparece e
o login passa a ser o usuário criado no Supabase. Qualquer preço alterado no
painel aparece no catálogo na próxima atualização da página, sem deploy.

## 7. GitHub Pages

No repositório, vá em **Settings → Secrets and variables → Actions →
Variables** e crie as duas variáveis com os mesmos valores:

- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY` (a publishable key)

Elas são **públicas por natureza** (a chave vai no JavaScript do site); a
proteção real é a RLS. Não use a `service_role` key em nenhum lugar do
frontend.

Depois de criar as variáveis, rode o workflow **Deploy no GitHub Pages** de
novo (Actions → Deploy no GitHub Pages → Run workflow).

## Segurança em uma frase

A chave anon só permite **ler produtos disponíveis** e **enviar login**. Quem
não está em `public.admins` não escreve nada, mesmo com a chave em mãos.

## Se algo falhar

| Sintoma | Causa provável |
|---|---|
| “E-mail ou senha incorretos” | Usuário não existe ou senha errada em Authentication → Users |
| “E-mail ainda não confirmado” | Crie o usuário com **Auto Confirm User** |
| “Sem permissão para alterar” | O e-mail do usuário não está em `public.admins` |
| “Tabela de produtos não existe” | O `schema.sql` não foi rodado |
| “permission denied for table produtos” | Rode a seção **Permissões da API** do `schema.sql` (GRANT para `anon`/`authenticated`) |
| “Bucket de imagens não encontrado” | O trecho do Storage do `schema.sql` não rodou; crie o bucket `produtos` público no dashboard |
| Upload falha | O usuário não é admin ou o bucket não é público |
| Site continua em modo demo | As variáveis `PUBLIC_*` não chegaram no build; confira o `.env` ou as variables do Actions |
