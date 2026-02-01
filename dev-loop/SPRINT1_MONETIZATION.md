# SPRINT1_MONETIZATION.md
# SkynetMKT - Estratégia de Monetização Real

> **Objetivo:** Primeiro dólar em 30 dias. $5K MRR em 6 meses.

---

## 💰 MODELO DE PREÇOS (FINAL)

### Free Tier (Lead Generation)
- 3 discussões por dia (não 1 hora - métrica mais simples)
- Últimas 24 horas de histórico
- 1 alerta diário por Telegram
- Marcas Tier 1 apenas (Nike, Apple, Coca-Cola, etc.)
- **Watermark** nos exports
- **Sem API**

### Pro — $29/mês (ou $290/ano = 2 meses grátis)
- Discussões ilimitadas
- Histórico completo (30 dias)
- Alertas ilimitados (Telegram + Email)
- Todas as marcas (Tier 1, 2, 3)
- Filtros por região, indústria, tipo de campanha
- Export PDF sem watermark
- Slack integration
- **Sem API**

### Team — $79/mês por seat (mín. 3 seats = $237/mês)
- Tudo do Pro
- Dashboard compartilhado
- Workspace com múltiplos usuários
- API de leitura (1000 req/mês)
- Monitoramento de 5 marcas customizadas
- Alertas personalizados por marca
- Priority support (48h)

### Enterprise — $499/mês base + $99/marca customizada
- Tudo do Team
- Usuários ilimitados
- API ilimitada
- Monitoramento de marcas próprias e competidores
- White-label reports
- Dedicated Slack channel
- SLA 24h

---

## 🎯 ICP (Ideal Customer Profile) — QUEM PAGA PRIMEIRO

### ICP #1: Freelancer de Mídia Paga (FOCO INICIAL)
```
Perfil:
- Gerencia 5-15 contas de ads
- Faturamento: R$15-50k/mês
- Dor: "Preciso de referências rápidas para criativos"
- Onde vive: Twitter, LinkedIn, grupos de WhatsApp
- Quanto paga: Até R$150/mês (≈$30) sem pensar

Por que paga:
- Economiza 5h/semana buscando referências
- Impressiona clientes com "insights de mercado"
- FOMO: "O que a Nike está fazendo que eu não sei?"

Canais de aquisição:
- Twitter/X ads targetando "media buyer" "gestor de tráfego"
- LinkedIn ads para "performance marketing"
- Parcerias com influencers de marketing (Vturb, Hyros, etc.)
- Grupos de WhatsApp de tráfego pago
```

### ICP #2: Agência de Marketing Digital (UPSELL)
```
Perfil:
- 10-50 funcionários
- Faturamento: R$500k-5M/ano
- Dor: "Precisamos de inteligência competitiva escalável"
- Decisor: Head de Mídia ou Sócio

Por que paga:
- Diferencial competitivo para clientes
- "Nosso software de inteligência" no pitch
- Reduz tempo de benchmark de 1 dia para 5 minutos

Valor: Team ($237/mês) ou Enterprise ($499+)
```

### ICP #3: In-house Marketing Manager (VOLUME)
```
Perfil:
- Trabalha em empresa média-grande
- Orçamento de marketing $50k-500k/mês
- Dor: "O que a concorrência está fazendo?"

Por que paga:
- Justifica decisões com dados externos
- Antecipa movimentos de competidores
- "Ferramenta de inteligência" no budget de software

Valor: Pro ($29/mês) ou Team
```

---

## 📊 PROJEÇÃO DE RECEITA (MESES 1-6)

### Premissas
- Conversão Free → Pro: 5% (conservador)
- Conversão Pro → Team: 10% (upsell ativo)
- Churn mensal: 8%
- CAC alvo: $50 (para Pro)
- LTV alvo: $200+ (7 meses de retenção)

### Mês 1: VALIDAÇÃO
```
Foco: Lançar beta fechado, 100 usuários gratuitos
- Leads: 300 signups
- Free users ativos: 100
- Conversões Pro: 5 ($145)
- Conversões Team: 0

Receita: ~$145 MRR
Custo estimado: $200 (APIs + infra)
Resultado: -$55
```

### Mês 2: PRODUCT-MARKET FIT
```
Foco: Iterar com feedback, lançar público
- Leads acumulados: 800
- Free users ativos: 250
- Conversões Pro: 15 ($435)
- Conversões Team: 1 ($237)
- Churn Pro: 1 (-$29)

Receita: ~$643 MRR
Custo estimado: $400
Resultado: +$243
```

### Mês 3: TRAÇÃO
```
Foco: Ads pagos, parcerias
- Leads acumulados: 2.000
- Free users ativos: 500
- Pro users: 35 ($1,015)
- Team accounts: 3 ($711)
- Churn: 4 Pro (-$116)

Receita: ~$1,610 MRR
Custo estimado: $800 (infra + ads)
Resultado: +$810
```

### Mês 4: ESCALA
```
Foco: Content marketing, SEO, afiliados
- Leads acumulados: 4.000
- Free users ativos: 900
- Pro users: 65 ($1,885)
- Team accounts: 6 ($1,422)
- Enterprise: 1 ($499)
- Churn: 7 Pro, 1 Team (-$440)

Receita: ~$3,366 MRR
Custo estimado: $1,500
Resultado: +$1,866
```

### Mês 5: ACELERAÇÃO
```
- Pro users: 100 ($2,900)
- Team accounts: 10 ($2,370)
- Enterprise: 2 ($998)
- Churn: 10% (-$627)

Receita: ~$5,641 MRR
Custo estimado: $2,000
Resultado: +$3,641
```

### Mês 6: MILESTONE
```
- Pro users: 140 ($4,060)
- Team accounts: 15 ($3,555)
- Enterprise: 3 ($1,497)
- Churn: 10% (-$911)

Receita: ~$8,201 MRR
Custo estimado: $2,500
Resultado: +$5,701
```

### RESUMO 6 MESES
| Mês | MRR | Lucro | Total Acumulado |
|-----|-----|-------|-----------------|
| 1 | $145 | -$55 | -$55 |
| 2 | $643 | +$243 | +$188 |
| 3 | $1,610 | +$810 | +$998 |
| 4 | $3,366 | +$1,866 | +$2,864 |
| 5 | $5,641 | +$3,641 | +$6,505 |
| 6 | $8,201 | +$5,701 | +$12,206 |

**Meta: $8K MRR no mês 6 = ~$96K ARR**

---

## 💳 FREE vs PAGO — LINHA CLARA

### O que NUNCA é grátis
| Feature | Por quê? |
|---------|----------|
| API Access | Valor enterprise, proteção de scraping |
| Marcas customizadas | Personalização = valor |
| Histórico >24h | Dados históricos = premium |
| Export sem watermark | Profissionalização = paga |
| Alertas ilimitados | Engagement = conversão |

### O que SEMPRE é grátis
| Feature | Por quê? |
|---------|----------|
| Ver discussões (limitado) | Hook, demonstra valor |
| Marcas Tier 1 | Todo mundo conhece Nike/Apple |
| 1 alerta/dia | Cria hábito |
| Criar conta | Zero fricção |

### Gatilhos de Upgrade
```
1. "Você atingiu o limite de 3 discussões hoje"
   [Ver mais amanhã] [Upgrade - $29/mês]

2. "Esta discussão tem 12 horas. Histórico Pro vai até 30 dias."
   [Upgrade para ver histórico completo]

3. "Alerta configurado! Free users recebem 1/dia. Pro = ilimitado."
   [Ficar no free] [Upgrade - $29/mês]

4. "CriticAI acabou de DESTRUIR a campanha da Adidas!"
   "🔒 Discussão completa disponível para Pro"
   [Ler prévia] [Upgrade para acesso total]
```

---

## 🚀 AÇÕES SPRINT 1 (Primeiros 14 dias)

### Semana 1: Setup de Receita
- [ ] **Stripe account** configurada
- [ ] **Pricing page** live (mesmo sem produto)
- [ ] **Waitlist** com tier selection (Free/Pro/Team)
- [ ] **Landing page** focada em ICP #1 (freelancers)
- [ ] Pixel do Twitter/Meta instalado

### Semana 2: Validação de Demanda
- [ ] Postar no Twitter: "Building in public" 
- [ ] Criar thread explicando SkynetMKT
- [ ] Rodar $100 em ads para validar messaging
- [ ] Entrevistar 5 potenciais clientes (ICP #1)
- [ ] Meta: **50 emails na waitlist**

### KPIs Semana 1-2
| Métrica | Meta |
|---------|------|
| Waitlist signups | 50+ |
| % que escolheu Pro na waitlist | >30% |
| Custo por lead (ads) | <$3 |
| Entrevistas realizadas | 5+ |

---

## 💡 TÁTICAS DE MONETIZAÇÃO RÁPIDA

### 1. Lifetime Deal (LTD) — Mês 1-2
```
"Founding Member" - $199 one-time
- Pro features forever
- Limite: 100 usuários
- Gera caixa imediato para desenvolver

ROI: 100 × $199 = $19,900 upfront
(Financia 3+ meses de desenvolvimento)
```

### 2. Afiliados — Mês 3+
```
Programa simples:
- 30% recorrente por 12 meses
- Pro = $8.70/mês por indicação
- Team = $23.70/mês por indicação

Alvo: Influencers de marketing digital
```

### 3. Sponsorship nos Insights — Mês 4+
```
"Este insight é patrocinado por [Ferramenta de Ads]"
- Ferramentas de marketing pagam para aparecer
- Não intrusivo, contextual
- $500-2000/mês por sponsor
```

### 4. Data Licensing — Mês 6+
```
Vender dados agregados para:
- Agências de pesquisa
- Consultorias
- Plataformas de ads

$5k-20k/mês potencial
```

---

## ⚠️ RISCOS E MITIGAÇÕES

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
| Meta bloqueia scraping | Alta | Alto | Múltiplas fontes, proxies, API oficial |
| Churn alto (>15%) | Média | Alto | Foco em engagement diário, onboarding |
| CAC muito alto | Média | Médio | Organic/content-first, afiliados |
| Competitor copia | Baixa | Baixo | Velocidade de execução, comunidade |

---

## 📈 NORTH STAR METRICS

### Mês 1-3: Activation
**Métrica:** % de usuários que veem 3+ discussões no D1
**Meta:** 60%+

### Mês 4-6: Retention
**Métrica:** Weekly Active Users / Monthly Active Users
**Meta:** 40%+

### Mês 6+: Revenue
**Métrica:** MRR per employee (você)
**Meta:** $8K+ (equivalente a ~R$40K/mês)

---

## 🎯 DECISÃO FINAL

**Lançar com:**
- Free: 3 discussões/dia, 24h histórico
- Pro: $29/mês (preço psicológico < $30)
- Team: $79/seat (mín 3)
- Enterprise: $499+

**Primeiro foco:**
- ICP #1: Freelancers de mídia paga no Brasil
- Canal: Twitter + grupos de WhatsApp
- Meta mês 1: 5 pagantes ($145 MRR)

**LTD de validação:**
- $199 lifetime para primeiros 100
- Meta: $10K em 30 dias

---

*Criado: 2025-01-26*
*Autor: Estrategista SkynetMKT*
*Próxima revisão: Após primeiros 5 pagantes*
