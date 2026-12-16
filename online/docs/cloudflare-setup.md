# Multdesk Online — implantação Cloudflare

A hospedagem de produção é na Cloudflare. O GitHub é somente repositório opcional de código/backup; não é servidor nem requisito para executar o produto.

## Componentes

- **Workers**: API, autenticação, regras de negócio e webhooks da Meta.
- **D1**: banco relacional multiempresa.
- **Durable Objects**: presença e atualização em tempo real/WebSocket.
- **R2**: arquivos e mídias.
- **Queues**: processamento assíncrono de webhooks e envios.
- **KV**: cache e configurações não críticas.
- **Pages ou Workers Static Assets**: frontend React.

## 1. Pré-requisitos locais

Instale Node.js 22 ou superior e Wrangler:

```bash
npm install
npm install -g wrangler
wrangler login
```

O comando `wrangler login` abre a autenticação oficial no navegador. Não compartilhe tokens ou chaves no chat.

## 2. Criar recursos no painel Cloudflare ou pelo Wrangler

Na pasta `online/apps/api`, crie o banco:

```bash
wrangler d1 create multdesk-production
```

Guarde o `database_id` retornado e configure-o no binding D1 do arquivo `wrangler.jsonc`. Não publique com um ID fictício.

Crie também o bucket de mídia:

```bash
wrangler r2 bucket create multdesk-media
```

A fila de processamento:

```bash
wrangler queues create multdesk-jobs
```

KV:

```bash
wrangler kv namespace create MULTDESK_CACHE
```

Associe os IDs reais retornados aos bindings correspondentes no Wrangler antes do deploy. Durable Objects usam a migration já declarada no Worker.

## 3. Aplicar o schema D1

A partir da raiz do repositório:

```bash
wrangler d1 execute multdesk-production --remote --file=online/database/migrations/0001_initial.sql
```

Para desenvolvimento local, remova `--remote`.

## 4. Segredos

Configure segredos no Worker, nunca em arquivos versionados:

```bash
wrangler secret put META_APP_SECRET
wrangler secret put META_WEBHOOK_VERIFY_TOKEN
wrangler secret put SESSION_SIGNING_KEY
wrangler secret put TOKEN_ENCRYPTION_KEY
```

Os valores são definidos por você diretamente no terminal/painel Cloudflare. Nunca os envie em mensagens.

## 5. Deploy inicial da API

Depois de configurar os IDs e bindings reais:

```bash
cd online/apps/api
npx wrangler deploy
```

Teste a rota `/health` no endereço *.workers.dev* gerado.

## Segurança e multiempresa

- Toda consulta operacional deve filtrar por `tenant_id`; nunca confiar no tenant enviado pelo navegador.
- A autorização deve validar a associação do usuário em `team_members` em cada requisição.
- Tokens da Meta devem ser criptografados e guardados server-side; `token_secret_ref` guarda somente a referência ao segredo, nunca o token puro.
- Não registrar tokens, códigos de autorização ou conteúdo sensível nos logs.
- O schema usa chaves estrangeiras compostas para impedir que conversas/mensagens referenciem registros de outra empresa.
- A tabela `users` é identidade global; permissões e papéis por empresa ficam em `team_members`.

## Integração WhatsApp

A conexão comercial será pela WhatsApp Business Platform oficial (Meta Cloud API), com onboarding/Embedded Signup. Não usar automação de WhatsApp Web/QR como base do SaaS. Antes de abrir cadastro para clientes externos, concluir configuração do app Meta, permissões, webhooks e revisões exigidas pela Meta.

## Estado desta fundação

Esta pasta contém a estrutura inicial do produto. A criação de recursos na conta Cloudflare, o preenchimento dos IDs, autenticação real, conexão Meta e deploy ainda precisam ser executados e testados. Não considere o produto publicado até o endpoint de produção responder e os testes de isolamento multiempresa passarem.
