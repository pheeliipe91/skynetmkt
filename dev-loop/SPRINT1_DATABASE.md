# Sprint 1 - Database Layer

## Status: ✅ COMPLETE

## Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                      Neon PostgreSQL                        │
│  (Serverless, auto-scaling, free tier 0.5GB)               │
├─────────────────────────────────────────────────────────────┤
│  brands       │  discussions  │  users      │  alerts       │
│  (lookup)     │  (main data)  │  (auth)     │  (notifs)     │
└───────────────┴───────────────┴─────────────┴───────────────┘
                              ▲
                              │ pg pool (SSL)
                              │
┌─────────────────────────────────────────────────────────────┐
│                     app/src/lib/db.ts                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Discussions │  │   Brands    │  │    Users    │         │
│  │ - get       │  │ - get       │  │ - getOrCreate│        │
│  │ - create    │  │ - list      │  │ - rateLimit  │        │
│  │ - append    │  │             │  │              │        │
│  │ - complete  │  │             │  │              │        │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## Setup Neon (5 min)

1. Vá para https://neon.tech
2. Crie conta (GitHub login)
3. Novo projeto: `skynetmkt`
4. Copie a connection string
5. Cole no `.env`:

```bash
DATABASE_URL=postgresql://user:pass@ep-xxx.region.aws.neon.tech/skynetmkt?sslmode=require
```

## Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `app/src/lib/db.ts` | Cliente PostgreSQL + helpers tipados |
| `app/scripts/seed.ts` | Seed data para desenvolvimento |
| `app/lib/db/schema.sql` | Schema completo (já existia) |
| `app/.env.example` | Template de variáveis |

## Comandos

```bash
# Aplicar schema e seed
cd app
cp .env.example .env  # edite com suas credenciais
npx tsx scripts/seed.ts

# Testar conexão
npx tsx -e "import db from './src/lib/db'; db.healthCheck().then(console.log)"
```

## API do db.ts

### Discussions

```typescript
import db from '@/lib/db';

// Listar discussões live
const discussions = await db.getDiscussions('live', 20);

// Buscar uma discussão
const discussion = await db.getDiscussion('uuid-here');

// Criar nova discussão
const newDiscussion = await db.createDiscussion({
  brand_slug: 'nike',
  trigger: {
    type: 'campaign_spike',
    source: 'meta_ads',
    significance: 0.85,
    data: { spend_increase: 340 }
  }
});

// Adicionar mensagem
await db.appendMessage(discussionId, {
  id: 'msg-uuid',
  agentId: 'strategist',
  agentName: 'Strategic Mind',
  emoji: '🎯',
  content: 'Nike increased spend by 340%!',
  timestamp: new Date().toISOString()
});

// Completar discussão
await db.completeDiscussion(discussionId, 
  'Summary of the debate...',
  { 
    opportunities: ['...'], 
    threats: ['...'], 
    watchlist: ['...'] 
  }
);
```

### Brands

```typescript
// Todas as brands
const allBrands = await db.getBrands();

// Só free tier (tier 1)
const freeBrands = await db.getBrands(1);

// Uma brand específica
const nike = await db.getBrand('nike');
```

### Users

```typescript
// Get or create
const user = await db.getOrCreateUser('user@email.com', 'Name');

// Rate limiting
const canCreate = await db.canUserCreateDiscussion(userId);
if (canCreate) {
  // cria discussão
  await db.incrementUserDiscussions(userId);
}
```

## Types Exportados

```typescript
import type {
  Brand,
  Discussion,
  DiscussionListItem,
  DiscussionMessage,
  DiscussionTrigger,
  DiscussionInsights,
  User,
  CreateDiscussionInput
} from '@/lib/db';
```

## Rate Limits por Tier

| Tier | Discussões/dia |
|------|----------------|
| free | 5 |
| pro | 50 |
| team | 200 |
| enterprise | 1000 |

## Performance

- **Connection pooling**: 10 connections max
- **SSL**: Auto-enabled for Neon
- **JSONB arrays**: Mensagens denormalizadas para O(1) append
- **Indexes**: 
  - `status = 'live'` (partial index)
  - `brand_slug`
  - `created_at DESC`
  - Full-text search via `search_vector`

## Seed Data Criado

- 16 brands (8 free, 6 pro, 2 enterprise)
- 4 discussões de exemplo:
  - Nike: campaign spike (4 mensagens)
  - Nubank: viral moment (2 mensagens)
  - Apple: competitor move (1 mensagem)
  - Netflix: completed with insights
- 1 test user (test@skynetmkt.com)

## Próximos Passos

- [ ] API routes: `/api/discussions`
- [ ] Real-time via Socket.io
- [ ] Auth com NextAuth
- [ ] Webhook para triggers externos
