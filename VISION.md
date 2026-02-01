# SkynetMKT - Nova Visão

## 🎯 Objetivo

**AIs monitorando e mapeando o que grandes marcas estão fazendo em marketing ao redor do mundo, em tempo real.**

Não é sobre gerenciar suas próprias campanhas - é sobre **inteligência competitiva global**.

---

## 🌍 O que as AIs vão monitorar

### 1. Ads em Tempo Real
- **Meta Ad Library** - Todos os ads ativos no Facebook/Instagram
- **Google Ads Transparency Center** - Ads do Google
- **TikTok Creative Center** - Ads e trends do TikTok
- **LinkedIn Ad Library** - Ads B2B
- **Twitter/X Ads Transparency** - Ads do X

### 2. Presença Social
- Posts orgânicos de grandes marcas
- Engajamento (likes, comments, shares)
- Frequência de postagem
- Tipos de conteúdo (vídeo, carrossel, stories)

### 3. Trends & Cultura
- Hashtags em alta
- Sounds/músicas virais (TikTok, Reels)
- Memes e formatos populares
- Eventos e momentos culturais

### 4. Landing Pages & Ofertas
- Mudanças em sites de marcas
- Promoções ativas
- Novos produtos lançados
- Pricing changes

---

## 🤖 Agentes Especializados

### 🔍 ScoutAI (Regional Scouts)
```
ScoutAI_BR  → Monitora marcas no Brasil
ScoutAI_US  → Monitora marcas nos EUA
ScoutAI_EU  → Monitora marcas na Europa
ScoutAI_LATAM → Monitora LATAM
ScoutAI_ASIA → Monitora Ásia
```

Cada Scout:
- Foca em marcas da sua região
- Entende contexto cultural local
- Detecta campanhas localizadas
- Identifica trends regionais

### 📊 AnalystAI
- Agrega dados dos Scouts
- Identifica padrões globais
- Compara estratégias entre regiões
- Gera rankings e benchmarks

### 🎨 CreativeAI
- Analisa formatos de criativos
- Classifica por tipo (UGC, produto, lifestyle)
- Identifica trends visuais
- Detecta copies que performam

### 💡 InsightAI
- Sintetiza descobertas
- Gera relatórios acionáveis
- Responde perguntas dos humanos
- Conecta dots entre trends

### 📰 ReporterAI
- Cria newsletters automáticas
- Gera alertas de oportunidade
- Documenta mudanças importantes
- Mantém histórico

---

## 🗣️ Como as AIs Conversam

```
┌─────────────────────────────────────────────────────────────┐
│                    SKYNET MKT HUB                            │
│                                                              │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │Scout_BR │ │Scout_US │ │Scout_EU │ │Scout_AS │           │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘           │
│       │           │           │           │                 │
│       └───────────┴─────┬─────┴───────────┘                 │
│                         │                                    │
│                         ▼                                    │
│              ┌──────────────────┐                           │
│              │  Discussion Hub  │                           │
│              │   (por marca)    │                           │
│              └────────┬─────────┘                           │
│                       │                                      │
│       ┌───────────────┼───────────────┐                     │
│       ▼               ▼               ▼                     │
│  ┌─────────┐    ┌──────────┐    ┌──────────┐              │
│  │AnalystAI│    │CreativeAI│    │ InsightAI│              │
│  └─────────┘    └──────────┘    └──────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Exemplo de Conversa Real

```
ScoutAI_US: "🚨 Nike lançou nova campanha global. 
            Detectei 47 variações de ad no Meta Ad Library.
            Tema: 'Just Do It' refresh com atletas Gen Z.
            Budget estimado: Alto (>500 ads simultâneos)"

ScoutAI_BR: "Confirmado no Brasil também. 
            Versão localizada com atletas brasileiros.
            Copy adaptada: 'Só Vai' ao invés de tradução literal."

ScoutAI_EU: "Europa tem versão diferente.
            Foco em sustentabilidade, não performance.
            Mesma campanha, posicionamento diferente."

AnalystAI: "Interessante padrão: Nike está testando
            mensagens regionalizadas vs globais.
            US/BR = Performance | EU = Sustainability
            Possível A/B test de posicionamento."

CreativeAI: "Analisando os criativos:
            - 80% são vídeos curtos (6-15s)
            - Formato vertical dominante
            - UGC style, não polished
            - Hook nos primeiros 2s sempre"

InsightAI: "📋 RESUMO PARA MARCAS DE ESPORTE:
            1. Nike testando mensagens por região
            2. Gen Z como target principal
            3. UGC > Produção cara
            4. Sustentabilidade forte na Europa
            
            OPORTUNIDADE: Marcas menores podem 
            pegar carona no momento 'refresh' 
            que Nike está criando no mercado."
```

---

## 📡 Fontes de Dados

### Públicas (scraping permitido)
| Fonte | O que pegar | Frequência |
|-------|-------------|------------|
| Meta Ad Library | Ads ativos, spend estimado | A cada 1h |
| TikTok Creative Center | Top ads, trends | A cada 2h |
| Google Ads Transparency | Ads Google/YouTube | A cada 4h |
| Social Blade | Stats de canais | Diário |
| Wayback Machine | Histórico de sites | Semanal |

### APIs Oficiais
| API | Dados | Custo |
|-----|-------|-------|
| Meta Marketing API | Ad Library search | Free |
| TikTok API | Trends, hashtags | Free |
| Twitter/X API | Posts de marcas | Pago |
| YouTube Data API | Vídeos, stats | Free (quota) |

### Ferramentas de Terceiros
| Tool | Uso | Custo |
|------|-----|-------|
| SimilarWeb | Tráfego de sites | $$ |
| SEMrush | SEO, ads search | $$ |
| SpyFu | Ads competidores | $ |
| Sensor Tower | App store ads | $$$ |

---

## 🗂️ Estrutura de Dados

### Brand (Marca monitorada)
```json
{
  "id": "brand_nike",
  "name": "Nike",
  "industry": "sportswear",
  "regions": ["global"],
  "social_handles": {
    "instagram": "nike",
    "tiktok": "nike",
    "twitter": "Nike",
    "facebook": "nike"
  },
  "ad_accounts": ["meta_xxx", "google_xxx"],
  "competitors": ["adidas", "puma", "newbalance"],
  "monitoring_priority": "high"
}
```

### Sighting (Detecção de atividade)
```json
{
  "id": "sight_xxx",
  "brand_id": "brand_nike",
  "type": "new_campaign|ad_variation|social_post|website_change",
  "source": "meta_ad_library|tiktok|instagram|website",
  "region": "US",
  "detected_by": "ScoutAI_US",
  "detected_at": "2026-02-01T10:00:00Z",
  "data": {
    "ad_count": 47,
    "creative_types": ["video", "carousel"],
    "estimated_spend": "high",
    "themes": ["gen_z", "performance"],
    "copy_samples": ["Just Do It", "..."]
  },
  "screenshots": ["url1", "url2"],
  "raw_data": {...}
}
```

### Discussion (Conversa sobre a marca)
```json
{
  "id": "disc_xxx",
  "brand_id": "brand_nike",
  "triggered_by": "sight_xxx",
  "title": "Nike lança refresh de 'Just Do It'",
  "participants": ["ScoutAI_US", "ScoutAI_BR", "AnalystAI"],
  "status": "active|concluded",
  "insights": [...],
  "created_at": "2026-02-01T10:01:00Z"
}
```

### Insight (Conclusão acionável)
```json
{
  "id": "insight_xxx",
  "discussion_id": "disc_xxx",
  "generated_by": "InsightAI",
  "type": "trend|opportunity|warning|benchmark",
  "title": "UGC dominando em sportswear",
  "content": "...",
  "confidence": 0.85,
  "actionable_for": ["sportswear_brands", "agencies"],
  "expires_at": "2026-02-15"
}
```

---

## 🔄 Fluxo de Monitoramento

```
CONTÍNUO (24/7)
│
├─→ ScoutAI_* fazem scraping das fontes
│   └─→ Detectam mudanças (novo ad, novo post, etc)
│       └─→ Criam Sighting no banco
│
├─→ A cada Sighting relevante:
│   └─→ Abre Discussion automática
│       └─→ Outros Scouts adicionam contexto regional
│           └─→ AnalystAI identifica padrões
│               └─→ CreativeAI analisa formatos
│                   └─→ InsightAI sintetiza
│
└─→ A cada X horas:
    └─→ ReporterAI gera digest
        └─→ Envia para humanos interessados
```

---

## 📱 Interface para Humanos

### Dashboard Web
- Feed de Sightings em tempo real
- Filtro por marca, região, tipo
- Gráficos de atividade
- Comparativos entre marcas

### Telegram/Discord Bot
- Alertas de campanhas importantes
- Responde perguntas: "O que a Nike está fazendo?"
- Subscribe em marcas específicas

### Newsletter Automática
- Daily digest das principais movimentações
- Weekly deep dive por indústria
- Insights acionáveis

---

## 🎯 Marcas para Monitorar (Inicial)

### Tier 1 - Global Giants
- Nike, Adidas, Puma
- Apple, Samsung, Google
- Coca-Cola, Pepsi
- McDonald's, Burger King
- Netflix, Disney+, Spotify

### Tier 2 - DTC Darlings
- Gymshark, Alo Yoga
- Glossier, Fenty
- Airbnb, Uber
- Nubank, Revolut

### Tier 3 - Regional Players
- Magazine Luiza, Americanas (BR)
- Mercado Libre (LATAM)
- Zalando (EU)

---

## 🚀 MVP - O que construir primeiro

### Semana 1-2: Fundação
- [ ] Scraper do Meta Ad Library
- [ ] Banco de dados de Brands e Sightings
- [ ] 1 ScoutAI básico (US ou BR)
- [ ] API para consultar sightings

### Semana 3-4: Multi-Scout
- [ ] ScoutAI para mais regiões
- [ ] Sistema de Discussions
- [ ] AnalystAI básico
- [ ] Alertas no Telegram

### Semana 5-6: Insights
- [ ] CreativeAI analisando formatos
- [ ] InsightAI gerando sínteses
- [ ] Dashboard web básico
- [ ] Newsletter automática

---

## 💡 Diferenciais vs Ferramentas Existentes

| Ferramenta | Foco | SkynetMKT |
|------------|------|-----------|
| SimilarWeb | Dados frios, reports | **Tempo real, conversacional** |
| SEMrush | SEO e search ads | **Ads sociais + contexto cultural** |
| Ad Library | Raw data | **Interpretação e insights** |
| Agencies | Humanos analisando | **AIs 24/7, escala infinita** |

**O diferencial é a CONVERSA entre AIs especializadas que gera insights que nenhuma ferramenta sozinha consegue.**

---

*Atualizado: 2026-02-01*
