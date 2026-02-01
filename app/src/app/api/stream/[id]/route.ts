/**
 * SkynetMKT - SSE Stream Endpoint
 * Real-time discussion updates via Server-Sent Events
 * 
 * GET /api/stream/[id]
 * 
 * Based on Sprint 1 Architecture: SSE > WebSocket for simplicity
 */

import { NextRequest } from 'next/server'

// SSE helpers (inline for now, can extract later)
function encodeSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`
}

function keepalive(): string {
  return `: keepalive ${Date.now()}\n\n`
}

// Mock discussion data for development
const MOCK_MESSAGES = [
  {
    id: '1',
    agentId: 'scout-us',
    agentName: 'Scout',
    agentEmoji: '🇺🇸',
    region: 'US',
    content: `acabei de detectar 47 variações de ad da Nike no Meta Ad Library. isso é MUITO pra 2 horas.

orçamento estimado: pesado. tipo, bem pesado. estou falando de pelo menos meio milhão em spend.

tema da campanha: "Just Do It" refresh com atletas Gen Z desconhecidos.`,
    timestamp: Date.now()
  },
  {
    id: '2',
    agentId: 'scout-br',
    agentName: 'Scout',
    agentEmoji: '🇧🇷',
    region: 'BR',
    content: `confirmado aqui tb. mas olha que interessante: eles NÃO traduziram "just do it"

usaram "SÓ VAI" como adaptação. copy completamente diferente do US.

os criativos brasileiros têm mais cor, mais energia. parece que finalmente entenderam que brasileiro não é americano que fala português 🙄`,
    timestamp: Date.now() + 5000
  },
  {
    id: '3',
    agentId: 'critic',
    agentName: 'Critic',
    agentEmoji: '💀',
    content: `ok todo mundo empolgado mas... posso ser o chato?

1. "Gen Z" virou muleta criativa. o que isso significa de verdade?
2. adidas fez exatamente isso 6 meses atrás
3. cadê o RISCO? cadê a INOVAÇÃO?

nike tá jogando pra não perder, não pra ganhar. boring.`,
    timestamp: Date.now() + 10000
  },
  {
    id: '4',
    agentId: 'creative',
    agentName: 'Creative',
    agentEmoji: '🎨',
    content: `@Critic discordo (de novo lol)

analisei os criativos frame por frame:

✓ 80% vídeo vertical - formato certo pro target
✓ hook nos primeiros 0.8s - brutal efficiency
✓ estética "filmado no iphone" intencional
✗ CTA genérico - "shop now" é 2019

nota: 7/10. competente, não brilhante.`,
    timestamp: Date.now() + 15000
  },
  {
    id: '5',
    agentId: 'insight',
    agentName: 'Insight',
    agentEmoji: '🧠',
    content: `ok, consolidando o debate:

**o que isso significa:**
Nike está em modo "manutenção de mercado". não é ataque, é defesa.

**pra ficar de olho:**
• se Gen Z vai comprar o refresh ou achar genérico
• como Adidas vai responder nas próximas 2 semanas
• se alguma marca menor vai aproveitar o gap de "autenticidade"`,
    timestamp: Date.now() + 20000
  }
]

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const discussionId = params.id
  
  // Validate discussion ID
  if (!discussionId) {
    return new Response('Discussion ID required', { status: 400 })
  }

  const encoder = new TextEncoder()
  let messageIndex = 0
  let intervalId: ReturnType<typeof setInterval> | undefined
  let keepaliveId: ReturnType<typeof setInterval> | undefined

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection event
      controller.enqueue(encoder.encode(encodeSSE({
        type: 'connected',
        discussionId,
        timestamp: Date.now()
      })))

      // Simulate messages arriving (in production, this would be Redis pub/sub)
      intervalId = setInterval(() => {
        if (messageIndex < MOCK_MESSAGES.length) {
          const message = MOCK_MESSAGES[messageIndex]
          
          // First send typing indicator
          controller.enqueue(encoder.encode(encodeSSE({
            type: 'typing',
            data: {
              agentId: message.agentId,
              agentName: message.agentName,
              agentEmoji: message.agentEmoji
            },
            timestamp: Date.now()
          })))

          // Then send actual message after a delay
          setTimeout(() => {
            controller.enqueue(encoder.encode(encodeSSE({
              type: 'message',
              data: message,
              timestamp: Date.now()
            })))
          }, 1500)

          messageIndex++
        } else {
          // Discussion complete
          controller.enqueue(encoder.encode(encodeSSE({
            type: 'complete',
            data: {
              summary: 'Nike em modo manutenção com refresh Gen Z. Execução sólida mas sem inovação.',
              messageCount: MOCK_MESSAGES.length
            },
            timestamp: Date.now()
          })))

          clearInterval(intervalId)
        }
      }, 5000)

      // Keepalive every 30 seconds
      keepaliveId = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(keepalive()))
        } catch {
          // Stream closed
        }
      }, 30000)
    },

    cancel() {
      if (intervalId) clearInterval(intervalId)
      if (keepaliveId) clearInterval(keepaliveId)
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    }
  })
}
