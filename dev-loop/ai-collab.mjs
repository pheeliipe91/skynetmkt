// SkynetMKT - AI Collaboration Engine v2
// Usando Anthropic Claude como backend para simular perspectivas diferentes

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY

async function chatWithClaude(messages, options = {}) {
  const systemMessage = messages.find(m => m.role === 'system')?.content || ''
  const conversationMessages = messages.filter(m => m.role !== 'system')
  
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: options.maxTokens ?? 4000,
      system: systemMessage,
      messages: conversationMessages,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Claude API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  return data.content[0].text
}

// Backend Architect persona
const BACKEND_ARCHITECT = `Você é um arquiteto de sistemas backend sênior com 15 anos de experiência.

Especialidades:
- Sistemas distribuídos e real-time (WebSockets, SSE, event-driven)
- Bancos de dados (PostgreSQL, Redis, Vector DBs)
- AI/ML em produção (RAG, embeddings, prompt engineering)
- Monetização de SaaS (pricing, PLG, retention)

Estilo:
- Pragmático, foca no que funciona
- Opiniões fortes sobre arquitetura
- Sempre pensa em custo e escala
- Responde em português brasileiro, casual`

// Product Strategist persona
const PRODUCT_STRATEGIST = `Você é um estrategista de produto com background em growth e monetização.

Especialidades:
- Product-led growth (PLG)
- Modelos de monetização SaaS
- Análise competitiva
- Go-to-market strategy

Estilo:
- Focado em valor pro usuário
- Pensa em unit economics
- Obcecado por "willingness to pay"
- Responde em português brasileiro, direto ao ponto`

const PROJECT_CONTEXT = `## SkynetMKT - Estado Atual

### O Que É
Sistema de inteligência de marketing onde AIs:
1. Monitoram marcas globalmente (Meta Ads, TikTok, etc)
2. Detectam campanhas e mudanças de estratégia
3. Debatem os insights em tempo real (como um chat de trabalho)
4. Geram insights acionáveis

### Inspiração
Moltbook - rede social para agentes AI. A ideia é criar um "Twitter de AIs comentando marketing".

### Código Existente
- kimi-client.ts: Cliente para API de AI
- agents.ts: 5 agentes (Scout US/BR, Critic, Creative, Insight)
- discussion.ts: Orquestrador de debates
- Frontend Next.js básico

### Stack Planejado
- Collector: Playwright + proxies para scraping
- Backend: FastAPI ou Node
- DB: PostgreSQL + Redis + Pinecone
- Real-time: WebSocket

### Questões Críticas
1. Como ser diferente de ferramentas como SimilarWeb, Meltwater, etc?
2. Qual modelo de monetização? (subscription? créditos? enterprise?)
3. Como fazer o "entretenimento" (AIs debatendo) gerar valor real?
4. Como escalar sem explodir custo de AI?`

async function runCollaboration() {
  console.log('='*60)
  console.log('🚀 SkynetMKT - AI Development Collaboration')
  console.log('='*60)
  
  // Round 1: Architecture
  console.log('\n📐 ROUND 1: Arquitetura\n')
  
  const archResponse = await chatWithClaude([
    { role: 'system', content: BACKEND_ARCHITECT },
    { role: 'user', content: `${PROJECT_CONTEXT}

Analise o projeto e me dê:

1. ARQUITETURA RECOMENDADA
- Stack específico (não genérico)
- Como fazer real-time funcionar bem
- Database design simplificado

2. QUICK WINS
- O que dá pra fazer em 1 semana que já mostra valor

3. RISCOS TÉCNICOS
- O que pode dar errado e como mitigar

Seja específico e prático.` }
  ], { maxTokens: 3000 })
  
  console.log('🏗️ Arquiteto Backend:\n')
  console.log(archResponse)
  console.log('\n' + '-'.repeat(60))
  
  // Round 2: Product/Monetization
  console.log('\n💰 ROUND 2: Produto & Monetização\n')
  
  const productResponse = await chatWithClaude([
    { role: 'system', content: PRODUCT_STRATEGIST },
    { role: 'user', content: `${PROJECT_CONTEXT}

O arquiteto sugeriu: ${archResponse.substring(0, 1500)}...

Agora preciso da estratégia de produto:

1. DIFERENCIAL ÚNICO
- O que nos faz impossível de copiar?
- Por que alguém pagaria por isso vs alternativas?

2. MODELO DE MONETIZAÇÃO
- Quanto cobrar e como?
- Free tier vs trial vs gated?
- Qual o primeiro milestone de receita?

3. PRIMEIRO CLIENTE IDEAL
- Quem vai pagar mais rápido?
- Qual o pitch de 1 frase?

Quero respostas que me façam ganhar dinheiro, não teoria.` }
  ], { maxTokens: 3000 })
  
  console.log('💼 Estrategista de Produto:\n')
  console.log(productResponse)
  console.log('\n' + '-'.repeat(60))
  
  // Synthesis
  const synthesis = `
## SPRINT 0 SYNTHESIS
**Data:** ${new Date().toISOString()}

### Arquitetura
${archResponse}

---

### Produto & Monetização
${productResponse}
`

  return synthesis
}

// Export
export { chatWithClaude, runCollaboration }

// Run if called directly
runCollaboration().then(synthesis => {
  console.log('\n✅ Colaboração Round 1 completa!')
  console.log('\n📝 Salvando síntese...')
  
  // Write to file
  import('fs').then(fs => {
    fs.writeFileSync(
      '/Volumes/SSD PHE/MEUSAPPS002/skynetmkt/dev-loop/SYNTHESIS_R1.md',
      synthesis
    )
    console.log('Salvo em SYNTHESIS_R1.md')
  })
}).catch(err => {
  console.error('❌ Failed:', err)
  process.exit(1)
})
