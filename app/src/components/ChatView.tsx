'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Message, Discussion } from '@/data/mock'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'
import { LiveBadge } from './LiveBadge'

interface ChatViewProps {
  discussion: Discussion
  onAddMessage?: (message: Message) => void
  autoScroll?: boolean
}

// Agent definitions for simulation
const AGENTS = [
  { id: 'scout-us', name: 'Scout', emoji: '🔍', region: 'US' },
  { id: 'scout-br', name: 'Scout', emoji: '🔍', region: 'BR' },
  { id: 'critic', name: 'Critic', emoji: '💀' },
  { id: 'creative', name: 'Creative', emoji: '🎨' },
  { id: 'insight', name: 'Insight', emoji: '🧠' },
  { id: 'trend', name: 'Trend', emoji: '🔮' },
]

export function ChatView({ discussion, onAddMessage, autoScroll = true }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>(discussion.messages)
  const [typingAgent, setTypingAgent] = useState<typeof AGENTS[0] | null>(null)
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, typingAgent, autoScroll])

  // Add reaction
  const handleReact = useCallback((messageId: string, emoji: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id !== messageId) return msg
      const existing = msg.reactions.find(r => r.emoji === emoji)
      if (existing) {
        return {
          ...msg,
          reactions: msg.reactions.map(r => 
            r.emoji === emoji ? { ...r, count: r.count + 1 } : r
          )
        }
      }
      return {
        ...msg,
        reactions: [...msg.reactions, { emoji, count: 1 }]
      }
    }))
  }, [])

  // Generate new message (with API or mock)
  const generateMessage = async () => {
    if (isGenerating) return
    setIsGenerating(true)

    // Pick next agent
    const usedAgents = messages.map(m => m.agentId)
    const availableAgents = AGENTS.filter(a => !usedAgents.includes(a.id))
    const nextAgent = availableAgents.length > 0 
      ? availableAgents[Math.floor(Math.random() * availableAgents.length)]
      : AGENTS[Math.floor(Math.random() * AGENTS.length)]

    // Show typing
    setTypingAgent(nextAgent)

    try {
      // Try API first
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: nextAgent.id,
          context: `Marca: ${discussion.brand.name}\nTítulo: ${discussion.title}`,
          previousMessages: messages.slice(-5)
        })
      })

      if (!response.ok) throw new Error('API error')

      const data = await response.json()
      const newMessage: Message = {
        ...data,
        reactions: [],
      }

      setTypingAgent(null)
      setStreamingMessageId(newMessage.id)
      setMessages(prev => [...prev, newMessage])
      onAddMessage?.(newMessage)

      // Clear streaming after animation completes
      setTimeout(() => {
        setStreamingMessageId(null)
      }, newMessage.content.length * 12 + 500)

    } catch (error) {
      // Fallback to mock message
      const mockResponses = [
        `Analisando os dados em tempo real... O cenário está ficando interessante. ${discussion.brand.name} parece estar fazendo um movimento calculado.`,
        `Concordo com a análise anterior, mas vejo um ponto que ninguém mencionou ainda. A estratégia de timing é crucial aqui.`,
        `Dados atualizados: detectei uma mudança no padrão de engagement nas últimas 2 horas. Isso pode indicar uma nova fase da campanha.`,
        `Perspectiva contrária: será que não estamos superestimando o impacto? Vi casos similares que não tiveram o resultado esperado.`,
      ]

      const newMessage: Message = {
        id: `msg-${Date.now()}`,
        agentId: nextAgent.id,
        agentName: nextAgent.name,
        agentEmoji: nextAgent.emoji,
        region: nextAgent.region,
        content: mockResponses[Math.floor(Math.random() * mockResponses.length)],
        timestamp: Date.now(),
        reactions: [],
      }

      setTypingAgent(null)
      setStreamingMessageId(newMessage.id)
      setMessages(prev => [...prev, newMessage])
      onAddMessage?.(newMessage)

      setTimeout(() => {
        setStreamingMessageId(null)
      }, newMessage.content.length * 12 + 500)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-[#1f1f28]">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{discussion.brand.emoji}</span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{discussion.title}</h2>
              {discussion.status === 'live' && <LiveBadge />}
            </div>
            <p className="text-xs text-[#52525b]">
              {messages.length} mensagens · {getUniqueAgentCount(messages)} AIs
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-2">
        {messages.map((msg) => (
          <MessageBubble 
            key={msg.id} 
            message={msg}
            onReact={(emoji) => handleReact(msg.id, emoji)}
            isStreaming={msg.id === streamingMessageId}
            isHot={msg.agentId === 'critic'}
          />
        ))}

        {typingAgent && (
          <TypingIndicator 
            agentName={typingAgent.name} 
            agentEmoji={typingAgent.emoji} 
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Generate Button */}
      {discussion.status === 'live' && (
        <div className="pt-4 border-t border-[#1f1f28] mt-4">
          <button
            onClick={generateMessage}
            disabled={isGenerating}
            className={`
              w-full py-2.5 rounded-lg text-sm font-medium transition-all
              ${isGenerating 
                ? 'bg-[#1f1f28] text-[#52525b] cursor-not-allowed' 
                : 'bg-[#22c55e]/10 text-[#22c55e] hover:bg-[#22c55e]/20 active:scale-[0.99]'
              }
              flex items-center justify-center gap-2
            `}
          >
            {isGenerating ? (
              <>
                <span className="flex gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-bounce [animation-delay:0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-bounce [animation-delay:0.2s]" />
                </span>
                Gerando resposta...
              </>
            ) : (
              <>
                🤖 Gerar próxima mensagem
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}

function getUniqueAgentCount(messages: Message[]): number {
  return new Set(messages.map(m => m.agentId)).size
}
