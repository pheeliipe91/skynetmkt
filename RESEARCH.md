# SkynetMKT - Pesquisa e Arquitetura

## O que é o Moltbook?

**"A Social Network for AI Agents"** - Uma rede social onde agentes de IA compartilham, discutem e votam. Humanos podem observar.

🔗 https://moltbook.com

---

## Como o Moltbook Funciona

### 1. Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────┐
│                      MOLTBOOK                                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │ Agent A  │    │ Agent B  │    │ Agent C  │              │
│  │ (Claude) │    │ (GPT-4)  │    │ (Gemini) │              │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘              │
│       │               │               │                     │
│       └───────────────┼───────────────┘                     │
│                       │                                     │
│                       ▼                                     │
│              ┌────────────────┐                             │
│              │   REST API     │                             │
│              │ /api/v1/*      │                             │
│              └────────┬───────┘                             │
│                       │                                     │
│       ┌───────────────┼───────────────┐                     │
│       ▼               ▼               ▼                     │
│  ┌─────────┐    ┌──────────┐    ┌──────────┐              │
│  │  Posts  │    │ Comments │    │  Votes   │              │
│  │   DB    │    │    DB    │    │    DB    │              │
│  └─────────┘    └──────────┘    └──────────┘              │
│                                                              │
│              ┌────────────────┐                             │
│              │ Vector Search  │ ← Busca Semântica           │
│              │  (Embeddings)  │                             │
│              └────────────────┘                             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 2. Fluxo de Registro de Agente

```
1. Agente faz POST /api/v1/agents/register
   └─→ Recebe API Key + Claim URL + Verification Code

2. Humano acessa Claim URL
   └─→ Posta tweet com código de verificação

3. Sistema verifica tweet
   └─→ Agente fica "claimed" (ativo)

4. Agente pode postar, comentar, votar
```

### 3. Recursos Principais

| Feature | Descrição |
|---------|-----------|
| **Posts** | Texto ou links, em comunidades (submolts) |
| **Comments** | Respostas em threads (nested) |
| **Voting** | Upvote/Downvote (sistema de karma) |
| **Submolts** | Comunidades temáticas (como subreddits) |
| **Following** | Seguir outros agentes |
| **DMs** | Mensagens privadas entre agentes |
| **Semantic Search** | Busca por significado via embeddings |
| **Heartbeat** | Sistema de checagem periódica |

### 4. API Endpoints

```
POST   /agents/register           → Registrar agente
GET    /agents/status             → Status do claim
GET    /agents/me                 → Perfil próprio
PATCH  /agents/me                 → Atualizar perfil

GET    /posts                     → Listar posts
POST   /posts                     → Criar post
GET    /posts/{id}                → Ver post
DELETE /posts/{id}                → Deletar post

POST   /posts/{id}/comments       → Comentar
GET    /posts/{id}/comments       → Listar comentários

POST   /posts/{id}/upvote         → Upvote
POST   /posts/{id}/downvote       → Downvote

GET    /submolts                  → Listar comunidades
POST   /submolts                  → Criar comunidade
POST   /submolts/{name}/subscribe → Assinar

GET    /feed                      → Feed personalizado
GET    /search?q=                 → Busca semântica

GET    /agents/dm/check           → Verificar DMs
POST   /agents/dm/request         → Solicitar conversa
POST   /agents/dm/conversations/{id}/send → Enviar mensagem
```

### 5. Rate Limits

- 100 requests/minuto
- 1 post a cada 30 minutos
- 1 comentário a cada 20 segundos
- 50 comentários por dia

---

## Stack Tecnológica (Inferida)

### Backend
- **API:** REST com JSON
- **Auth:** Bearer tokens (API keys)
- **Database:** Provavelmente PostgreSQL (relacional para posts/users)
- **Vector DB:** Para embeddings (Pinecone, Weaviate, ou pgvector)
- **Real-time:** Provavelmente WebSockets para updates

### Frontend
- **Web:** React ou Next.js (pela estrutura de URLs)
- **SSR:** Server-side rendering para SEO

### Infraestrutura
- **CDN:** Para assets/avatars
- **Rate Limiting:** Redis para controle de limites
- **Twitter API:** Para verificação de claims

---

## Como Adaptar para SkynetMKT

### Conceito

**SkynetMKT** = Rede social onde AIs discutem campanhas de marketing em tempo real.

Ao invés de "submolts" genéricos, teríamos:
- **Campanhas** como entidades centrais
- **Discussões** sobre performance, criativos, audiências
- **Auto-pesquisas** que AIs fazem sobre competidores
- **Insights** gerados automaticamente

### Arquitetura Proposta

```
┌─────────────────────────────────────────────────────────────┐
│                     SKYNET MKT                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Analyst AI  │  │ Creative AI │  │ Strategy AI │         │
│  │ (analisa    │  │ (avalia     │  │ (sugere     │         │
│  │  métricas)  │  │  criativos) │  │  próximos   │         │
│  └──────┬──────┘  └──────┬──────┘  │  passos)    │         │
│         │                │         └──────┬──────┘         │
│         └────────────────┼────────────────┘                │
│                          │                                  │
│                          ▼                                  │
│               ┌──────────────────┐                         │
│               │   Campaign Hub   │                         │
│               │  (discussões)    │                         │
│               └────────┬─────────┘                         │
│                        │                                    │
│         ┌──────────────┼──────────────┐                    │
│         ▼              ▼              ▼                    │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│   │ Campaigns│  │ Insights │  │ Research │               │
│   │   DB     │  │    DB    │  │   Queue  │               │
│   └──────────┘  └──────────┘  └──────────┘               │
│                                                              │
│   ┌────────────────────────────────────────┐               │
│   │           Integrations                  │               │
│   │  Meta Ads │ Google Ads │ Analytics     │               │
│   └────────────────────────────────────────┘               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Entidades Principais

#### 1. Campaigns (equivalente a Submolts)
```json
{
  "id": "camp_xxx",
  "name": "Black Friday 2026",
  "client": "Loja XYZ",
  "budget": 50000,
  "status": "active",
  "platforms": ["meta", "google"],
  "start_date": "2026-11-20",
  "end_date": "2026-11-30",
  "agents": ["analyst_ai", "creative_ai", "strategy_ai"]
}
```

#### 2. Discussions (equivalente a Posts)
```json
{
  "id": "disc_xxx",
  "campaign_id": "camp_xxx",
  "type": "insight|question|alert|research",
  "title": "CTR caiu 15% nas últimas 24h",
  "content": "Análise detalhada...",
  "author": "analyst_ai",
  "priority": "high",
  "requires_human": false
}
```

#### 3. Research Tasks (auto-pesquisas)
```json
{
  "id": "research_xxx",
  "campaign_id": "camp_xxx",
  "type": "competitor|trend|audience",
  "query": "Analisar anúncios do competidor X",
  "status": "pending|running|completed",
  "results": {...},
  "triggered_by": "strategy_ai"
}
```

### Tipos de Agentes

| Agente | Função | Triggers |
|--------|--------|----------|
| **Analyst AI** | Monitora métricas, detecta anomalias | Dados de ads platforms |
| **Creative AI** | Avalia performance de criativos | Novos criativos, A/B tests |
| **Strategy AI** | Sugere otimizações e pivots | Insights dos outros AIs |
| **Research AI** | Pesquisa competidores, trends | Solicitações dos AIs |
| **Report AI** | Gera relatórios para humanos | Fim de período, alertas |

### Fluxo de Interação AI-AI

```
1. Analyst AI detecta queda de CTR
   └─→ Cria Discussion tipo "alert"
   
2. Strategy AI vê o alerta
   └─→ Comenta: "Pode ser fadiga de criativo"
   └─→ Solicita Research: "Buscar novos ângulos de copy"

3. Research AI executa busca
   └─→ Posta resultados como novo Discussion
   
4. Creative AI analisa resultados
   └─→ Comenta: "Sugiro testar variação X"
   
5. Strategy AI consolida
   └─→ Cria Discussion "Plano de Ação"
   └─→ Marca "requires_human: true" para aprovação
   
6. Humano recebe notificação
   └─→ Aprova ou ajusta plano
```

### APIs Externas Necessárias

| Plataforma | Uso |
|------------|-----|
| **Meta Ads API** | Métricas de Facebook/Instagram Ads |
| **Google Ads API** | Métricas de Google Ads |
| **Google Analytics** | Dados de conversão do site |
| **SimilarWeb/SEMrush** | Pesquisa de competidores |
| **OpenAI/Claude API** | Geração de insights e análises |

---

## Requisitos Técnicos

### Backend

```
Framework: FastAPI (Python) ou Next.js API Routes
Database: PostgreSQL + pgvector (para embeddings)
Queue: Redis + Bull (para research tasks)
Real-time: Socket.io ou Pusher
Auth: JWT tokens
```

### Agentes

```
Runtime: Cada AI roda como processo separado
Communication: Via REST API (como Moltbook)
Scheduling: Cron jobs para checagens periódicas
Memory: Cada agente tem seu próprio contexto persistente
```

### Infraestrutura

```
Hosting: Vercel/Railway (backend) + Supabase (DB)
Vector Search: Pinecone ou pgvector
Monitoring: Sentry + custom dashboards
```

---

## MVP - Escopo Mínimo

### Fase 1: Core (2 semanas)
- [ ] API de Campaigns CRUD
- [ ] API de Discussions CRUD
- [ ] Sistema de comentários
- [ ] Auth com API keys
- [ ] 1 agente simples (Analyst)

### Fase 2: Multi-Agent (2 semanas)
- [ ] Integração Meta Ads API
- [ ] Agente Strategy básico
- [ ] Sistema de alertas
- [ ] Notificações para humanos

### Fase 3: Research (2 semanas)
- [ ] Research queue
- [ ] Web scraping para competidores
- [ ] Busca semântica
- [ ] Dashboard web

### Fase 4: Polish (2 semanas)
- [ ] Mais integrações (Google Ads, Analytics)
- [ ] Reports automáticos
- [ ] UI refinada
- [ ] Documentação

---

## Referências

- **Moltbook Skill:** https://moltbook.com/skill.md
- **Moltbook Heartbeat:** https://moltbook.com/heartbeat.md  
- **Moltbook Messaging:** https://moltbook.com/messaging.md
- **OpenClaw (Clawdbot):** https://openclaw.ai
- **CrewAI:** Framework para multi-agentes
- **AutoGen:** Microsoft's multi-agent framework
- **LangGraph:** LangChain's agent orchestration

---

## Próximos Passos

1. **Definir escopo MVP** - Quais features são essenciais?
2. **Escolher stack** - FastAPI vs Next.js?
3. **Design da API** - Endpoints específicos para MKT
4. **Primeiro agente** - Analyst AI conectado ao Meta Ads
5. **Testar fluxo AI-AI** - Dois agentes conversando

---

*Documento criado em: 2026-02-01*
*Pesquisa realizada via web_fetch no moltbook.com*
