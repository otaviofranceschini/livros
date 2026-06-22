# 📚 Jesse entre livros — sua estante de leitura

App web pessoal de catálogo e acompanhamento de leitura, inspirado no Skoob/Bookshelf. Cadastre seus livros, organize por status, registre leituras, sorteie o próximo título e acompanhe suas metas. **Mobile-first**, responsivo no desktop.

- **Stack:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + Supabase (Postgres, Auth e Storage).
- **Login:** single-user via Supabase Auth (e-mail/senha), com **RLS** filtrando tudo por `user_id = auth.uid()`.

---

## ✋ Importante

Este repositório contém **apenas o código**. Nenhuma infraestrutura foi criada ou automatizada. Você roda toda a parte de infra manualmente seguindo o passo a passo abaixo. Os SQLs estão prontos em [`supabase/migrations`](supabase/migrations) para você colar no painel do Supabase.

---

## 🚀 Passo a passo (manual)

### 1. Instalar dependências

```bash
npm install
```

### 2. Criar o projeto no Supabase

1. Acesse [app.supabase.com](https://app.supabase.com) e crie um novo projeto.
2. Guarde a senha do banco (você não vai precisar dela para o app, mas o Supabase pede).
3. Em **Project Settings → API**, anote:
   - **Project URL** → vai em `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / publishable key** → vai em `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Rodar as migrações SQL

No painel do Supabase, vá em **SQL Editor → New query** e rode, **nesta ordem**:

1. [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) — cria os enums, a tabela `livros`, os índices, os *checks* de validação e as policies de **RLS**.
2. [`supabase/migrations/0002_storage.sql`](supabase/migrations/0002_storage.sql) — cria o bucket **`capas`** (público para leitura) e as policies de escrita por usuário.
3. [`supabase/migrations/0003_favorito.sql`](supabase/migrations/0003_favorito.sql) — adiciona a coluna `favorito` (usada para sortear só entre os prioritários).

> O bucket também pode ser criado pela UI: **Storage → New bucket → nome `capas` → marque _Public bucket_**. Mesmo assim, rode o `0002` para aplicar as policies de escrita.

### 4. Configurar autenticação

Em **Authentication → Providers → Email**, garanta que **Email** está habilitado.

- Para uso pessoal, você pode **desligar "Confirm email"** (em *Authentication → Sign In / Providers* ou *Email Auth*), assim o cadastro já entra direto.
- Se mantiver a confirmação ligada, confirme pelo link enviado por e-mail antes do primeiro login.

Crie sua conta diretamente pela tela de **/login** do app (botão "Cadastre-se"), ou em **Authentication → Users → Add user**.

### 5. Variáveis de ambiente locais

Copie o exemplo e preencha com os seus valores:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
```

### 6. Rodar localmente

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). Você será redirecionado para `/login`.

> 💡 **Modo demo (sem login/Supabase):** para só visualizar o layout, crie um `.env.local` com `NEXT_PUBLIC_DEMO_MODE=true` e rode `npm run dev`. O app abre direto na estante com livros de exemplo, sem exigir login. **Remova essa variável antes de subir para produção** para reativar login + Supabase.

### 7. Subir na Vercel (manual)

1. Suba este projeto para um repositório Git (à sua escolha).
2. Em [vercel.com](https://vercel.com), **New Project → Import** o repositório.
3. Em **Environment Variables**, adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (os mesmos do `.env.local`).
4. **Deploy.** (Build command e output são detectados automaticamente — é um app Next.js padrão.)
5. **Opcional:** em *Supabase → Authentication → URL Configuration*, adicione a URL da Vercel em **Site URL / Redirect URLs**.

---

## 🗂️ Estrutura

```
src/
├── app/
│   ├── login/                  # tela de login/cadastro (fora do layout autenticado)
│   ├── auth/signout/           # route handler de logout
│   ├── api/books/search/       # proxy do Google Books (autopreenchimento)
│   └── (app)/                  # área autenticada (header + navegação inferior)
│       ├── page.tsx            # Estante (grid + filtros + busca)
│       ├── sorteio/            # Sorteio / TBR
│       ├── estatisticas/       # Metas e estatísticas
│       └── livros/
│           ├── novo/           # adicionar
│           └── [id]/           # detalhe + /editar
├── actions/livros.ts           # Server Actions: criar / atualizar / excluir / upload
├── components/                 # Client e Server Components da UI
├── lib/
│   ├── supabase/               # clients (browser, server, middleware)
│   ├── types.ts                # tipos do domínio
│   ├── constants.ts            # opções e cores de status/local/formato
│   └── google-books.ts         # integração opcional Google Books
└── middleware.ts               # renova sessão e protege rotas
supabase/migrations/            # SQL para rodar manualmente
```

---

## ✨ Funcionalidades

- **Estante:** grid de capas estilo Skoob, etiqueta de status colorida, filtros combináveis (status + localização + formato), busca por título/autor/editora/série, ordenação e contador de "X itens encontrados".
- **Sorteio / TBR:** sorteia **apenas** livros `não lido` **e** `na estante` (nunca emprestado nem já lido), com animação de "pote" e atalho para o detalhe.
- **Detalhe:** todos os campos, etiquetas coloridas, nota em estrelas (com meia estrela) e botões de editar/excluir.
- **Adicionar/Editar:** formulário completo, upload de capa para o Storage **ou** URL, validações (título obrigatório, nota 0–5, `data_fim >= data_inicio`) e **autopreenchimento via Google Books**.
- **Metas/Estatísticas:** livros e páginas lidos no ano (com troca de ano), total gasto, nota média e distribuição por gênero/formato.

## 🎨 Identidade

Tema "papel & tinta": fundo creme, acento em terracota (clay) e títulos em serifa. Cores de status: **verde** = lido, **amarelo** = lendo, **cinza** = não lido, **vermelho** = abandonado. Tudo definido em [`tailwind.config.ts`](tailwind.config.ts) e [`src/lib/constants.ts`](src/lib/constants.ts) — fácil de ajustar.

## 🔒 Segurança

- **RLS** habilitado em `livros` com policies de `select/insert/update/delete` restritas a `auth.uid() = user_id`.
- Storage: leitura pública das capas; escrita restrita à pasta `capas/<user_id>/`.
- O middleware protege todas as rotas (exceto `/login` e `/auth`) e renova a sessão.
