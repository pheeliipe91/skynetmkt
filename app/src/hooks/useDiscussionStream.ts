'use client'

/**
 * SkynetMKT - Discussion Stream Hook
 * Consumes SSE endpoint for real-time discussion updates
 */

import { useState, useEffect, useCallback } from 'react'

export interface DiscussionMessage {
  id: string
  agentId: string
  agentName: string
  agentEmoji: string
  region?: string
  content: string
  timestamp: number
  isTyping?: boolean
}

export interface StreamState {
  messages: DiscussionMessage[]
  typingAgent: { agentId: string; agentName: string; agentEmoji: string } | null
  isComplete: boolean
  isConnected: boolean
  summary: string | null
  error: string | null
}

export function useDiscussionStream(discussionId: string | null) {
  const [state, setState] = useState<StreamState>({
    messages: [],
    typingAgent: null,
    isComplete: false,
    isConnected: false,
    summary: null,
    error: null
  })

  const connect = useCallback(() => {
    if (!discussionId) return

    const eventSource = new EventSource(`/api/stream/${discussionId}`)

    eventSource.onopen = () => {
      setState(prev => ({ ...prev, isConnected: true, error: null }))
    }

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        switch (data.type) {
          case 'connected':
            setState(prev => ({ ...prev, isConnected: true }))
            break

          case 'typing':
            setState(prev => ({
              ...prev,
              typingAgent: data.data
            }))
            break

          case 'message':
            setState(prev => ({
              ...prev,
              messages: [...prev.messages, data.data],
              typingAgent: null
            }))
            break

          case 'complete':
            setState(prev => ({
              ...prev,
              isComplete: true,
              typingAgent: null,
              summary: data.data.summary
            }))
            eventSource.close()
            break

          case 'error':
            setState(prev => ({
              ...prev,
              error: data.data.message
            }))
            break
        }
      } catch (err) {
        console.error('Failed to parse SSE message:', err)
      }
    }

    eventSource.onerror = () => {
      // SSE will automatically reconnect
      setState(prev => ({ ...prev, isConnected: false }))
    }

    return () => {
      eventSource.close()
    }
  }, [discussionId])

  useEffect(() => {
    const cleanup = connect()
    return cleanup
  }, [connect])

  return {
    ...state,
    reconnect: connect
  }
}

// Simplified hook for just displaying messages (no streaming)
export function useDiscussionMessages(initialMessages: DiscussionMessage[] = []) {
  const [messages, setMessages] = useState<DiscussionMessage[]>(initialMessages)

  const addMessage = useCallback((message: DiscussionMessage) => {
    setMessages(prev => [...prev, message])
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return {
    messages,
    addMessage,
    clearMessages,
    setMessages
  }
}
