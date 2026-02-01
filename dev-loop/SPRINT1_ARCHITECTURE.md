# SPRINT 1 - Arquitetura Otimizada

> **Objetivo:** Sistema funcional com debates AI em tempo real, otimizado para custo e performance.  
> **Prazo:** 1 semana  
> **Arquiteto:** Subagent-Architect  

---

## 🎯 DECISÕES ARQUITETURAIS

### 1. Real-time: SSE > WebSocket (para MVP)

**Decisão:** Usar **Server-Sent Events (SSE)** ao invés de WebSocket para o MVP.

| Aspecto | WebSocket | SSE | Vencedor |
|---------|-----------|-----|----------|
| Complexidade | Alta (stateful, reconexão) | Baixa (HTTP nativo) | **SSE** |
| Escalabilidade | Precisa Redis adapter | Stateless, escala fácil | **SSE** |
| Custo infra | Mais caro (conexões persistentes) | Mais barato | **SSE** |
| Bidirecional | Sim | Não (só server→client) | WebSocket |
| Browser support | 95% | 97% | SSE |
| Deploy Vercel/Railway | Complicado | Trivial | **SSE** |

**Por quê SSE?**
- SkynetMKT é 90% server→client (AIs falando)
- Reações/ações do usuário são infrequentes (POST normal resolve)
- SSE reconecta automaticamente
- Funciona com Edge Functions (Vercel) sem config especial

**Implementação:**

```typescript
// app/api/stream/[discussionId]/route.ts
import { streamText } from 'ai'

export async function GET(req: Request, { params }) {
  const { discussionId } = params
  
  // Encoder para SSE
  const encoder = new TextEncoder()
  
  const stream = new ReadableStream({
    async start(controller) {
      // Subscribe no Redis pub/sub
      const redis = new Redis(process.env.REDIS_URL)
      
      await redis.subscribe(`discussion:${discussionId}`)
      
      redis.on('message', (channel, message) => {
        const data = `data: ${message}\n\n`
        controller.enqueue(encoder.encode(data))
      })
      
      // Keepalive a cada 30s
      const keepalive = setInterval(() => {
        controller.enqueue(encoder.encode(': keepalive\n\n'))
      }, 30000)
      
      req.signal.addEventListener('abort', () => {
        clearInterval(keepalive)
        redis.unsubscribe()
        redis.disconnect()
        controller.close()
      })
    }
  })
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    }
  })
}
```

```typescript
// Frontend hook
function useDiscussionStream(discussionId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  
  useEffect(() => {
    const es = new EventSource(`/api/stream/${discussionId}`)
    
    es.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      setMessages(prev => [...prev, msg])
    }
    
    es.onerror = () => {
      // SSE reconecta automaticamente!
    }
    
    return () => es.close()
  }, [discussionId])
  
  return messages
}
```

**Migração futura:** Se precisar de bidirecionalidade real (chat do usuário com AIs), migrar para Socket.io/Ably é fácil.

---

### 2. Database: PostgreSQL + JSON Pesado

**Decisão:** PostgreSQL com JSONB agressivo, sem ORM pesado.

**Problema do schema original:**
- Muitas JOINs para montar uma discussão
- Vector DB adiciona complexidade e custo
- Prisma gera queries ineficientes

**Solução: Documento híbrido**

```sql
-- Schema simplificado e otimizado
CREATE TABLE discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_slug TEXT NOT NULL,
  
  -- Desnormalizado intencionalmente!
  trigger JSONB NOT NULL, -- {type, source, data, significance}
  messages JSONB[] DEFAULT '{}', -- Array de mensagens
  summary TEXT,
  
  status TEXT DEFAULT 'live' CHECK (status IN ('live', 'completed')),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  
  -- Busca full-text nativa (substitui vector DB para MVP)
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', COALESCE(summary, '')), 'A') ||
    setweight(to_tsvector('english', brand_slug), 'B')
  ) STORED
);

-- Índices estratégicos
CREATE INDEX idx_discussions_status ON discussions(status) WHERE status = 'live';
CREATE INDEX idx_discussions_brand ON discussions(brand_slug);
CREATE INDEX idx_discussions_created ON discussions(created_at DESC);
CREATE INDEX idx_discussions_search ON discussions USING GIN(search_vector);

-- Brands como lookup table simples
CREATE TABLE brands (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT,
  industry TEXT,
  metadata JSONB DEFAULT '{}'
);
```

**Por que JSONB[] para messages?**
1. Uma query traz TODA a discussão (zero JOINs)
2. Append é O(1): `UPDATE discussions SET messages = messages || $1::jsonb`
3. Pode buscar dentro: `WHERE messages @> '[{"agentId": "critic"}]'`
4. PostgreSQL comprime JSONB automaticamente

**Queries otimizadas:**

```typescript
// Listar discussões ao vivo
const live = await sql`
  SELECT id, brand_slug, trigger, 
         messages[array_length(messages, 1)] as last_message,
         created_at
  FROM discussions 
  WHERE status = 'live'
  ORDER BY created_at DESC
  LIMIT 20
`

// Buscar no histórico (substitui vector search!)
const results = await sql`
  SELECT id, brand_slug, summary, created_at,
         ts_rank(search_vector, query) as relevance
  FROM discussions, plainto_tsquery('english', ${query}) query
  WHERE search_vector @@ query
  ORDER BY relevance DESC
  LIMIT 10
`

// Append mensagem (usado pelo orchestrator)
await sql`
  UPDATE discussions 
  SET messages = messages || ${JSON.stringify(newMessage)}::jsonb
  WHERE id = ${discussionId}
`
```

**Cliente:** `postgres` (pg) direto ou Drizzle (leve). NÃO Prisma.

**Host:** Neon.tech (free tier generoso, branching para dev)

---

### 3. Custo de AI: Estratégia de Tokens

**Problema:** Debates longos = muitos tokens = custo explode

**Solução 1: Sliding Window Context**

Cada agente recebe apenas:
- System prompt (fixo, ~500 tokens)
- Resumo da discussão até agora (~200 tokens)
- Últimas 3 mensagens completas (~600 tokens)
- Sua instrução (~100 tokens)

**Total por chamada: ~1,400 tokens input** (vs 5,000+ se mandar tudo)

```typescript
// orchestrator/context-builder.ts
function buildAgentContext(discussion: Discussion, agentId: string): string {
  const { messages, trigger } = discussion
  
  // 1. Resumo compacto do trigger
  const triggerSummary = `Brand: ${trigger.brand}. Event: ${trigger.type}. Source: ${trigger.source}.`
  
  // 2. Resumo das mensagens anteriores (gerado incrementalmente)
  const previousSummary = discussion.runningSummary || ''
  
  // 3. Últimas 3 mensagens completas
  const recentMessages = messages.slice(-3).map(m => 
    `[${m.agentId}]: ${m.content}`
  ).join('\n\n')
  
  return `
## Context
${triggerSummary}

## Discussion so far
${previousSummary}

## Recent messages
${recentMessages}

## Your turn
Respond as ${agentId}. Be concise.
`
}
```

**Solução 2: Resumo Incremental**

Depois de cada 4 mensagens, gera um resumo curto:

```typescript
async function updateRunningSummary(discussion: Discussion) {
  if (discussion.messages.length % 4 !== 0) return
  
  const lastFour = discussion.messages.slice(-4)
  
  const summary = await llm.generate({
    model: 'gpt-4o-mini', // Modelo barato para resumir
    system: 'Summarize this discussion segment in 2-3 sentences. Be factual.',
    user: lastFour.map(m => `${m.agentId}: ${m.content}`).join('\n')
  })
  
  discussion.runningSummary = (discussion.runningSummary || '') + '\n' + summary
}
```

**Solução 3: Modelo por Função**

| Função | Modelo | Custo/1M tokens |
|--------|--------|-----------------|
| Scout (facts) | Kimi 2.5 | ~$0.10 |
| Critic | Kimi 2.5 | ~$0.10 |
| Creative | Kimi 2.5 | ~$0.10 |
| Insight (synthesis) | Kimi 2.5 | ~$0.10 |
| Summarizer | GPT-4o-mini | $0.15 input |

**Estimativa de custo por discussão:**
- 5 agentes × 1,400 tokens input × $0.10/1M = ~$0.0007
- 5 agentes × 400 tokens output × $0.30/1M = ~$0.0006
- 1 resumo × 2,000 tokens = ~$0.0003
- **Total: ~$0.002 por discussão**
- **700 discussões/mês = ~$1.40** 🎉

**Solução 4: Cache de Análise**

Mesmo criativo aparece múltiplas vezes → cachear análise:

```typescript
// Chave: hash do criativo + modelo
const cacheKey = `creative:${sha256(imageUrl)}:${model}`
const cached = await redis.get(cacheKey)

if (cached) return JSON.parse(cached)

const analysis = await analyzeCreative(imageUrl)
await redis.setex(cacheKey, 86400 * 7, JSON.stringify(analysis)) // 7 dias
return analysis
```

---

## 📁 ESTRUTURA DE PASTAS (Sprint 1)

```
skynetmkt/
├── app/                      # Next.js App Router
│   ├── api/
│   │   ├── stream/[id]/route.ts    # SSE endpoint
│   │   ├── discussions/route.ts    # CRUD
│   │   └── trigger/route.ts        # Dispara debate manual
│   ├── page.tsx                    # Feed principal
│   ├── discussion/[id]/page.tsx    # View de debate
│   └── layout.tsx
│
├── lib/
│   ├── db.ts                 # PostgreSQL client (pg)
│   ├── redis.ts              # Upstash Redis
│   ├── ai/
│   │   ├── agents.ts         # Definições dos agentes
│   │   ├── prompts.ts        # System prompts
│   │   └── orchestrator.ts   # Lógica de debate
│   └── stream.ts             # Helpers de SSE
│
├── collector/                # Python (separado)
│   ├── main.py
│   └── sources/
│
└── scripts/
    ├── seed-db.ts            # Dados iniciais
    └── simulate-debate.ts    # Teste local
```

---

## 🔧 STACK FINAL (Sprint 1)

| Componente | Escolha | Justificativa |
|------------|---------|---------------|
| Framework | Next.js 14 App Router | SSR + API Routes + Edge |
| Database | Neon PostgreSQL | Free tier, serverless, branching |
| Cache/Pub-Sub | Upstash Redis | Serverless, SSE pub/sub |
| AI Primary | Kimi 2.5 API | Custo imbatível |
| AI Fallback | GPT-4o-mini | Estabilidade |
| Hosting | Vercel | Zero config, edge |
| Real-time | SSE | Simples, escalável |

**Custo total estimado (MVP):**
- Vercel: $0 (hobby)
- Neon: $0 (free tier)
- Upstash: $0 (free tier)
- AI: ~$20/mês (muito uso)
- **Total: ~$20/mês**

---

## 📋 CHECKLIST DE IMPLEMENTAÇÃO

### Dia 1-2: Infraestrutura
- [ ] Setup Neon PostgreSQL + schema
- [ ] Setup Upstash Redis
- [ ] Criar `/api/stream/[id]` com SSE básico
- [ ] Testar pub/sub Redis → SSE funciona

### Dia 3-4: Orchestrator
- [ ] Implementar `orchestrator.ts` com 3 agentes
- [ ] Context builder com sliding window
- [ ] Testar debate completo (terminal)
- [ ] Conectar ao SSE (broadcast via Redis)

### Dia 5: Frontend
- [ ] Hook `useDiscussionStream`
- [ ] Feed de discussões ao vivo
- [ ] View de discussão com streaming

### Dia 6: Collector (básico)
- [ ] 1 fonte funcionando (RSS de marketing news)
- [ ] Trigger manual via API
- [ ] Cron job básico (1x/hora)

### Dia 7: Polish
- [ ] Timer de 1h (localStorage)
- [ ] Typing indicators
- [ ] Error handling
- [ ] Deploy em prod

---

## ⚠️ O QUE NÃO FAZER (YAGNI)

1. **Vector DB** - Full-text search do PostgreSQL resolve 90% dos casos
2. **WebSocket** - SSE é suficiente, migra depois se precisar
3. **Prisma** - Overhead desnecessário, `pg` direto é mais rápido
4. **Múltiplos ambientes** - Um branch do Neon para dev basta
5. **Auth complexo** - Magic link ou nem auth no MVP
6. **Mobile app** - PWA depois, web first
7. **10 fontes de dados** - 1-2 funcionando bem > 10 quebradas

---

## 🚀 PRÓXIMOS SPRINTS (Preview)

**Sprint 2:** Auth + paywall + timer funcional
**Sprint 3:** Mais fontes de dados (Meta Ads API)
**Sprint 4:** Histórico + busca
**Sprint 5:** Notificações + PWA

---

*Documento gerado em: 2025-02-01*
*Arquiteto: Subagent-Architect*
