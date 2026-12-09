# Catálogo com WhatsApp

Catálogo de produtos em React (Vite) + Firebase. Usa **apenas Firestore e Authentication**, que cabem no plano gratuito (Spark), sem Storage. O botão **"Tenho interesse"** abre o WhatsApp via `wa.me` com uma mensagem que já traz o nome, o preço e o link do produto.

- `/`: catálogo público (só produtos **ativos**), com busca e ordenação
- `/produto/:id`: carrossel de fotos, informações e botão do WhatsApp
- `/admin`: cadastrar, editar, ativar/inativar e excluir produtos, e configurar o nome da loja e o WhatsApp (botão **Loja**)

## 1. Configurar o Firebase (Console)

1. **App Web**: Configurações do projeto → *Seus apps* → adicionar app **Web** (`</>`). Copie `apiKey`, `messagingSenderId` e `appId` para o `.env`.
2. **Authentication** → Sign-in method → ative **E-mail/senha**. Em *Users*, crie o usuário admin e copie o **UID**.
3. **Firestore Database** → crie o banco. Depois crie a coleção `admins` com um documento cujo **ID é o UID** do admin (por exemplo, com o campo `nome: "Admin"`).
4. **Authentication → Settings → Authorized domains** → adicione o domínio da Vercel (ex.: `meu-catalogo.vercel.app`).
5. Entre em `/admin`, clique em **Loja** e informe o nome da loja e o WhatsApp.

## 2. Regras de segurança

Cole o conteúdo de [`firestore.rules`](firestore.rules) em *Firestore → Regras* e clique em **Publicar**.

O que as regras garantem:
- Visitantes só leem produtos (e fotos) com `ativo == true`.
- Só usuários listados em `/admins/{uid}` criam, editam, excluem e veem os inativos.
- Criar uma conta pelo Auth **não** dá acesso de admin.
- Nome da loja e WhatsApp (`config/loja`) têm leitura pública e escrita só do admin.

## 3. Rodar localmente

```bash
cp .env.example .env   # preencha os valores
npm install
npm run dev
```

## 4. Deploy na Vercel

1. Suba o projeto no GitHub e importe na Vercel (o preset **Vite** é detectado sozinho).
2. Em *Settings → Environment Variables*, cadastre as variáveis `VITE_FIREBASE_*` do `.env`.
3. **Depois de adicionar ou alterar variáveis, faça um Redeploy.** O Vite grava os `VITE_*` no momento do build.
4. O `vercel.json` já cuida do redirecionamento das rotas (`/admin`, `/produto/...`).

## Estrutura dos dados

**`products/{id}`**

| campo | tipo | |
|---|---|---|
| `nome` | string | |
| `descricao` | string | |
| `valor` | number | em reais, ex.: `129.9` |
| `ativo` | boolean | inativo = só o admin vê |
| `capa` | string (base64) | miniatura de ~600 px usada no catálogo |
| `qtdFotos` | number | |
| `criadoEm` / `atualizadoEm` | timestamp | |

**`products/{id}/fotos/{fotoId}`**: `{ ordem, data }`, com `data` em base64 (até ~1280 px). Cada foto fica num documento separado por causa do limite de 1 MB por documento do Firestore. O catálogo baixa só as capas, e as fotos grandes são carregadas apenas na página do produto.

**`config/loja`**: `{ nome, whatsapp }`, com o WhatsApp no formato `55DDDNUMERO`.

### Limites do plano gratuito
1 GiB armazenado, 50 mil leituras/dia e 10 GiB de tráfego/mês. As fotos são comprimidas no navegador (WebP) antes de salvar, então o espaço dá para milhares de fotos.

## ⚠️ Segurança

**Nunca** coloque a chave de service account (`firebase-admin`) neste projeto nem na Vercel. Ela ignora todas as regras de segurança. O app usa somente a config Web, que é pública por natureza.
