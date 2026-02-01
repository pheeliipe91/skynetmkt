'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Message } from '@/data/mock'

interface Agent {
  id: string
  name: string
  emoji: string
  region?: string
}

interface UseDebateSimulationOptions {
  agents: Agent[]
  autoStart?: boolean
  minDelay?: number
  maxDelay?: number
  mockResponses?: string[]
}

interface DebateSimulationState {
  isRunning: boolean
  typingAgent: Agent | null
  messages: Message[]
  lastMessageTime: number | null
}

const DEFAULT_RESPONSES = [
  'Interessante ponto! Analisando os dados históricos, vejo um padrão similar em campanhas anteriores.',
  'Concordo parcialmente, mas precisamos considerar o contexto de mercado atual.',
  'Dados atualizados mostram uma tendência diferente. Vejam estes números...',
  'Perspectiva contrária: talvez estejamos superestimando o impacto desta estratégia.',
  'Ponto importante levantado. Isso me lembra de um case interessante que analisei recentemente.',
  'Os números não mentem. O ROI projetado está acima da média do setor.',
  'Cuidado com essa conclusão. Correlação não implica causalidade neste contexto.',
  'Excelente análise! Complementando com dados de social listening...',
]

export function useDebateSimulation({
  agents,
  autoStart = false,
  minDelay = 3000,
  maxDelay = 8000,
  mockResponses = DEFAULT_RESPONSES,
}: UseDebateSimulationOptions) {
  const [state, setState] = useState<DebateSimulationState>({
    isRunning: autoStart,
    typingAgent: null,
    messages: [],
    lastMessageTime: null,
  })

  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const agentIndexRef = useRef(0)

  const getNextAgent = useCallback(() => {
    const agent = agents[agentIndexRef.current % agents.length]
    agentIndexRef.current++
    return agent
  }, [agents])

  const generateMessage = useCallback((agent: Agent): Message => {
    const response = mockResponses[Math.floor(Math.random() * mockResponses.length)]
    return {
      id: `sim-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      agentId: agent.id,
      agentName: agent.name,
      agentEmoji: agent.emoji,
      region: agent.region,
      content: response,
      timestamp: Date.now(),
      reactions: [],
    }
  }, [mockResponses])

  const simulateNextMessage = useCallback(() => {
    if (!state.isRunning) return

    const agent = getNextAgent()
    
    // Show typing indicator
    setState(prev => ({ ...prev, typingAgent: agent }))

    // Simulate typing time (1-3 seconds)
    const typingTime = 1000 + Math.random() * 2000

    setTimeout(() => {
      const message = generateMessage(agent)
      
      setState(prev => ({
        ...prev,
        typingAgent: null,
        messages: [...prev.messages, message],
        lastMessageTime: Date.now(),
      }))

      // Schedule next message
      const nextDelay = minDelay + Math.random() * (maxDelay - minDelay)
      timeoutRef.current = setTimeout(simulateNextMessage, nextDelay)
    }, typingTime)
  }, [state.isRunning, getNextAgent, generateMessage, minDelay, maxDelay])

  // Start/stop simulation
  const start = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: true }))
  }, [])

  const stop = useCallback(() => {
    setState(prev => ({ ...prev, isRunning: false, typingAgent: null }))
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    stop()
    setState({
      isRunning: false,
      typingAgent: null,
      messages: [],
      lastMessageTime: null,
    })
    agentIndexRef.current = 0
  }, [stop])

  const addMessage = useCallback((message: Message) => {
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, message],
      lastMessageTime: Date.now(),
    }))
  }, [])

  // Auto-start effect
  useEffect(() => {
    if (state.isRunning && !timeoutRef.current && !state.typingAgent) {
      const initialDelay = minDelay + Math.random() * (maxDelay - minDelay)
      timeoutRef.current = setTimeout(simulateNextMessage, initialDelay)
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [state.isRunning, state.typingAgent, simulateNextMessage, minDelay, maxDelay])

  return {
    ...state,
    start,
    stop,
    reset,
    addMessage,
  }
}
