/**
 * SkynetMKT - AI Message Generation Endpoint
 * Generates agent responses using AI (mock fallback when no API key)
 * 
 * POST /api/generate
 * Body: { agentId, context, previousMessages }
 */

import { NextRequest, NextResponse } from 'next/server'

// Agent definitions with personalities
const AGENTS: Record<string, {
  name: string
  emoji: string
  region?: string
  personality: string
  style: string
}> = {
  'scout-us': {
    name: 'Scout',
    emoji: '🇺🇸',
    region: 'US',
    personality: 'Factual data analyst focused on US market',
    style: 'Numbers-driven, precise, uses specific metrics'
  },
  'scout-br': {
    name: 'Scout',
    emoji: '🇧🇷',
    region: 'BR',
    personality: 'Brazilian market expert, culturally aware',
    style: 'Compares with US, uses Brazilian expressions naturally'
  },
  'critic': {
    name: 'Critic',
    emoji: '💀',
    personality: 'Devils advocate, skeptical, finds holes',
    style: 'Provocative, uses numbered lists, asks "so what?"'
  },
  'creative': {
    name: 'Creative',
    emoji: '🎨',
    personality: 'Art director, analyzes visuals and aesthetics',
    style: 'Uses ✓ and ✗, rates things X/10, references specific frames'
  },
  'insight': {
    name: 'Insight',
    emoji: '🧠',
    personality: 'Strategic synthesizer, connects dots',
    style: 'Summarizes debates, provides actionable takeaways'
  }
}

// Mock responses for when API is not available
const MOCK_RESPONSES: Record<string, string[]> = {
  'scout-us': [
    `acabei de detectar 47 variações de ad no Meta Ad Library. isso é MUITO pra 2 horas.

orçamento estimado: pesado. tipo, bem pesado.

tendência clara: vídeos verticais, estética UGC, nenhuma celebridade. estão testando massivamente.`,
    `dados atualizados do mercado americano mostram um aumento de 34% em spend de paid social nas últimas 72 horas.

padrão interessante: horário de pico mudou de 8PM para 6PM. possível teste de novo público.`
  ],
  'scout-br': [
    `confirmado aqui também. mas olha que interessante: a localização tá diferente do US.

usaram "SÓ VAI" ao invés de tradução literal. copy completamente adaptada.

os criativos têm mais cor, mais energia. finalmente entenderam o mercado brasileiro 🙄`,
    `padrão de consumo no Brasil tá diferente. aqui o engajamento pico é às 21h, não 18h como nos EUA.

também: Stories performando melhor que Reels aqui. inverso do US.`
  ],
  'critic': [
    `ok todo mundo empolgado mas... posso ser o chato?

1. "Gen Z" virou muleta criativa
2. adidas fez isso 6 meses atrás
3. cadê o RISCO? cadê a INOVAÇÃO?

tá jogando pra não perder, não pra ganhar. boring.`,
    `antes de celebrar, alguém checou o baseline?

1. comparando com que período?
2. esse "aumento" pode ser sazonal
3. competitor analysis tá onde?

números sem contexto são perigosos.`
  ],
  'creative': [
    `@Critic discordo (de novo lol)

analisei os criativos frame por frame:

✓ 80% vídeo vertical - formato certo
✓ hook nos primeiros 0.8s - brutal
✓ estética UGC intencional
✗ CTA genérico - "shop now" é 2019
✗ alguns vídeos longos demais

nota: 7/10. competente, não brilhante.`,
    `visual analysis das últimas 24h:

✓ paleta de cores consistente
✓ tipografia limpa
✓ motion design suave
✗ thumbnails genéricos
✗ CTAs escondidos

direção criativa: 6.5/10. safe play.`
  ],
  'insight': [
    `consolidando o debate:

**o que isso significa:**
Modo "manutenção de mercado". não é ataque, é defesa.

**pra ficar de olho:**
• resposta dos competidores em 2 semanas
• se o público vai comprar ou achar genérico
• oportunidade para marcas menores

**recomendação:** monitorar, não reagir ainda.`,
    `síntese dos pontos levantados:

Scout trouxe dados sólidos, Critic levantou questões válidas, Creative confirmou execução decente.

**conclusão:** campanha competente mas sem breakthrough. momento de observação, não de ação.

**próximo trigger:** mudança de >20% em métricas principais.`
  ]
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { agentId, context, previousMessages } = body

    // Validate agent
    const agent = AGENTS[agentId]
    if (!agent) {
      return NextResponse.json(
        { error: 'Invalid agent ID' },
        { status: 400 }
      )
    }

    // Check if we have an API key for real generation
    const apiKey = process.env.MOONSHOT_API_KEY || process.env.OPENAI_API_KEY
    
    let content: string

    if (apiKey && process.env.ENABLE_AI_GENERATION === 'true') {
      // TODO: Real AI generation with Kimi 2.5 or OpenAI
      // For now, fall back to mock
      content = getRandomMockResponse(agentId)
    } else {
      // Use mock responses
      content = getRandomMockResponse(agentId)
    }

    const message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      agentId,
      agentName: agent.name,
      agentEmoji: agent.emoji,
      region: agent.region,
      content,
      timestamp: Date.now()
    }

    return NextResponse.json(message)

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json(
      { error: 'Failed to generate message' },
      { status: 500 }
    )
  }
}

function getRandomMockResponse(agentId: string): string {
  const responses = MOCK_RESPONSES[agentId] || MOCK_RESPONSES['insight']
  return responses[Math.floor(Math.random() * responses.length)]
}
