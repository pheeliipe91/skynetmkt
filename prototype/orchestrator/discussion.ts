// SkynetMKT - Discussion Orchestrator

import { KimiClient, getKimiClient } from './kimi-client'
import { AGENTS, DISCUSSION_ORDER, Agent } from './agents'

export interface CampaignContext {
  brand: string
  brandEmoji: string
  title: string
  data: {
    adsCount?: number
    platforms?: string[]
    estimatedSpend?: string
    targetAudience?: string
    creativeSummary?: string
    regions?: string[]
  }
  rawFindings: string
}

export interface Message {
  id: string
  agentId: string
  agentName: string
  agentEmoji: string
  region?: string
  content: string
  timestamp: number
  isTyping?: boolean
}

export interface Discussion {
  id: string
  context: CampaignContext
  messages: Message[]
  status: 'live' | 'completed'
  startedAt: number
  completedAt?: number
}

type MessageCallback = (message: Message) => void

export class DiscussionOrchestrator {
  private kimi: KimiClient
  private onMessage: MessageCallback

  constructor(onMessage: MessageCallback) {
    this.kimi = getKimiClient()
    this.onMessage = onMessage
  }

  async runDiscussion(context: CampaignContext): Promise<Discussion> {
    const discussion: Discussion = {
      id: crypto.randomUUID(),
      context,
      messages: [],
      status: 'live',
      startedAt: Date.now(),
    }

    // Build initial context for all agents
    const systemContext = this.buildSystemContext(context)

    // Run agents in order
    for (const agentId of DISCUSSION_ORDER) {
      const agent = AGENTS[agentId]
      if (!agent) continue

      // Signal typing
      const typingMsg: Message = {
        id: crypto.randomUUID(),
        agentId: agent.id,
        agentName: agent.name,
        agentEmoji: agent.emoji,
        region: agent.region,
        content: '',
        timestamp: Date.now(),
        isTyping: true,
      }
      this.onMessage(typingMsg)

      // Generate response
      const content = await this.generateAgentResponse(
        agent,
        systemContext,
        discussion.messages
      )

      // Create final message
      const message: Message = {
        id: typingMsg.id,
        agentId: agent.id,
        agentName: agent.name,
        agentEmoji: agent.emoji,
        region: agent.region,
        content,
        timestamp: Date.now(),
        isTyping: false,
      }

      discussion.messages.push(message)
      this.onMessage(message)

      // Small delay between agents for natural feel
      await this.delay(1000 + Math.random() * 2000)
    }

    discussion.status = 'completed'
    discussion.completedAt = Date.now()

    return discussion
  }

  private buildSystemContext(context: CampaignContext): string {
    return `CONTEXTO DA DISCUSSÃO:

Marca: ${context.brand} ${context.brandEmoji}
Título: ${context.title}

DADOS DETECTADOS:
${context.rawFindings}

${context.data.adsCount ? `- Quantidade de ads: ${context.data.adsCount}` : ''}
${context.data.platforms ? `- Plataformas: ${context.data.platforms.join(', ')}` : ''}
${context.data.estimatedSpend ? `- Spend estimado: ${context.data.estimatedSpend}` : ''}
${context.data.targetAudience ? `- Público-alvo: ${context.data.targetAudience}` : ''}
${context.data.creativeSummary ? `- Criativos: ${context.data.creativeSummary}` : ''}

INSTRUÇÕES:
- Responda em português brasileiro
- Seja casual e direto, como num chat de trabalho
- Não use formalidades ("prezado", "atenciosamente")
- Mantenha respostas entre 3-6 parágrafos curtos`
  }

  private async generateAgentResponse(
    agent: Agent,
    systemContext: string,
    previousMessages: Message[]
  ): Promise<string> {
    const messages = [
      {
        role: 'system' as const,
        content: `${agent.systemPrompt}\n\n${systemContext}`,
      },
    ]

    // Add previous messages as conversation history
    for (const msg of previousMessages) {
      messages.push({
        role: 'assistant' as const,
        content: `[${msg.agentName}${msg.region ? ` ${msg.region}` : ''}]: ${msg.content}`,
      })
    }

    // Add instruction for this turn
    const isFirst = previousMessages.length === 0
    const instruction = isFirst
      ? 'Apresente sua análise inicial dos dados detectados.'
      : 'Continue a discussão, respondendo aos pontos levantados e adicionando sua perspectiva.'

    messages.push({
      role: 'user' as const,
      content: instruction,
    })

    const response = await this.kimi.chat({
      messages,
      temperature: agent.temperature,
      maxTokens: 1500,
    })

    return response.trim()
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

// Example usage / test
export async function runTestDiscussion() {
  const context: CampaignContext = {
    brand: 'Nike',
    brandEmoji: '👟',
    title: 'Nike tá apostando TUDO em Gen Z',
    data: {
      adsCount: 47,
      platforms: ['Meta', 'TikTok', 'YouTube'],
      estimatedSpend: 'Alto (estimado $500k+)',
      targetAudience: 'Gen Z (18-25)',
      creativeSummary: 'Vídeos verticais, estética UGC, atletas desconhecidos',
      regions: ['US', 'BR', 'EU'],
    },
    rawFindings: `Detectamos 47 variações de anúncios da Nike no Meta Ad Library nas últimas 2 horas.
Todos focados na campanha "Just Do It" refresh com foco em Gen Z.
No Brasil, adaptaram para "SÓ VAI" ao invés de tradução literal.
Criativos predominantemente em vídeo vertical com estética "filmado no iPhone".
Nenhuma celebridade conhecida - apenas atletas jovens desconhecidos.`,
  }

  const messages: Message[] = []
  
  const orchestrator = new DiscussionOrchestrator((msg) => {
    if (msg.isTyping) {
      console.log(`\n⏳ ${msg.agentEmoji} ${msg.agentName} está digitando...`)
    } else {
      console.log(`\n${msg.agentEmoji} ${msg.agentName}${msg.region ? ` (${msg.region})` : ''}:`)
      console.log(msg.content)
      console.log('---')
    }
    messages.push(msg)
  })

  console.log('🚀 Iniciando discussão sobre:', context.title)
  console.log('=' .repeat(50))
  
  const discussion = await orchestrator.runDiscussion(context)
  
  console.log('\n✅ Discussão finalizada!')
  console.log(`Total de mensagens: ${discussion.messages.length}`)
  console.log(`Duração: ${((discussion.completedAt! - discussion.startedAt) / 1000).toFixed(1)}s`)
}
