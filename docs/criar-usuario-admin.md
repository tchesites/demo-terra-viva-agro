# Criar usuário do painel — Terra Viva Agropecuária

O painel em `/admin/` não tem cadastro público. Para alguém editar o catálogo,
são necessárias **duas coisas**:

1. um login em **Authentication → Users** no Supabase;
2. o mesmo e-mail em **public.admins**, que libera a escrita no catálogo.

Sem o item 2 a pessoa até entra, mas o RLS bloqueia salvar, editar e excluir
produtos.

## Se você é o cliente da loja

Não precisa mexer no Supabase. Envie para a Tchê Sites o e-mail que quer usar.
A agência cria o acesso e envia a senha.

## Se você administra o Supabase

### 1. Criar o login

Abra
[Authentication → Users](https://supabase.com/dashboard/project/kpxfpnkubveqxgysthja/auth/users).

1. Clique em **Add user**.
2. Escolha **Create new user** (não use “Send invitation”).
3. Preencha:
   - **Email:** o e-mail da pessoa;
   - **User Password:** uma senha forte;
   - **Auto confirm user?:** ligado.
4. Clique em **Create user**.

O **Auto Confirm** evita depender de e-mail de confirmação. Com ele desligado, o
login retorna “E-mail ainda não confirmado”.

### 2. Liberar como admin

Abra o
[SQL Editor](https://supabase.com/dashboard/project/kpxfpnkubveqxgysthja/sql/new)
e rode, trocando pelo e-mail do passo 1:

```sql
insert into public.admins (email)
values ('pessoa@exemplo.com')
on conflict (email) do nothing;
```

O e-mail precisa ser o mesmo nos dois passos. A comparação é feita sem
diferenciar maiúsculas de minúsculas.

### 3. Testar

1. Abra o painel:
   [tchesites.github.io/demo-terra-viva-agro/admin](https://tchesites.github.io/demo-terra-viva-agro/admin/).
2. Entre com o e-mail e a senha criados.
3. Abra um produto, altere qualquer campo e clique em **Salvar alterações**.

Se salvou, o acesso está completo.

## Trocar a senha

No Supabase, em **Authentication → Users**, abra o usuário e use a opção de
redefinir senha. Se a versão do dashboard não mostrar essa opção, exclua o
usuário e crie de novo com a senha nova; a linha em `public.admins` continua
valendo porque ela usa o e-mail.

O link “Esqueceu a senha?” do painel não dispara e-mail; a troca é feita pelo
Supabase.

## Remover acesso

- **Bloquear edição, mantendo o login:**

  ```sql
  delete from public.admins
  where lower(email) = lower('pessoa@exemplo.com');
  ```

- **Revogar o login também:** em **Authentication → Users**, abra o menu do
  usuário e escolha **Delete user**.

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| “E-mail ainda não confirmado” | Auto Confirm ficou desligado | Confirme o usuário em Authentication → Users |
| “E-mail ou senha incorretos” | Senha errada ou usuário não existe | Confira a senha ou crie o usuário de novo |
| “Sem permissão para alterar” | O e-mail não está em `public.admins` ou foi digitado diferente | Rode o `insert` do passo 2 com o e-mail exato |
| “User already registered” ao criar | O e-mail já tem login | Pule para o passo 2 e libere o e-mail em `public.admins` |
| Login funciona, mas o painel fica vazio | O schema/seed não foi rodado | Veja [`supabase-setup.md`](supabase-setup.md) |

## Segurança

- Use uma senha forte e individual por pessoa.
- Nunca coloque a chave `service_role` no frontend nem no repositório.
- A chave pública do site é a publishable key; quem protege a escrita é o RLS
  somado à lista `public.admins`.
- Para dar acesso a outra pessoa, repita os dois passos — não compartilhe a
  senha de um usuário existente.

## Checklist rápido

- [ ] login criado com **Auto Confirm** ligado;
- [ ] e-mail inserido em `public.admins`;
- [ ] login funcionando no painel;
- [ ] edição de teste salva com sucesso.

## Mensagem pronta para o cliente

> Oi! Para liberar teu acesso ao painel, me manda o e-mail que tu quer usar. Eu
> crio a senha e te envio por aqui.
