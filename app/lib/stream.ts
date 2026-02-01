/**
 * SkynetMKT - SSE Stream Utilities
 * Server-Sent Events helpers for real-time discussion updates
 */

// SSE Event types
export interface SSEMessage {
  type: 'message' | 'typing' | 'complete' | 'error' | 'keepalive'
  data: any
  timestamp: number
}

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

/**
 * Encode data for SSE transmission
 */
export function encodeSSE(event: SSEMessage): string {
  const data = JSON.stringify(event)
  return `data: ${data}\n\n`
}

/**
 * Create a keepalive message (prevents connection timeout)
 */
export function keepaliveSSE(): string {
  return `: keepalive ${Date.now()}\n\n`
}

/**
 * Create SSE response headers
 */
export function sseHeaders(): HeadersInit {
  return {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no', // Disable nginx buffering
  }
}

/**
 * Create a ReadableStream for SSE
 * @param onStart - Called when stream starts, return cleanup function
 */
export function createSSEStream(
  onStart: (controller: ReadableStreamDefaultController) => Promise<() => void> | (() => void)
): ReadableStream {
  const encoder = new TextEncoder()
  let cleanup: (() => void) | undefined
  let keepaliveInterval: ReturnType<typeof setInterval> | undefined

  return new ReadableStream({
    async start(controller) {
      // Setup keepalive (every 30 seconds)
      keepaliveInterval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(keepaliveSSE()))
        } catch {
          // Stream closed
          clearInterval(keepaliveInterval)
        }
      }, 30000)

      // Run user setup
      try {
        cleanup = await onStart(controller)
      } catch (error) {
        const errorEvent: SSEMessage = {
          type: 'error',
          data: { message: 'Failed to start stream' },
          timestamp: Date.now()
        }
        controller.enqueue(encoder.encode(encodeSSE(errorEvent)))
        controller.close()
      }
    },

    cancel() {
      if (keepaliveInterval) clearInterval(keepaliveInterval)
      if (cleanup) cleanup()
    }
  })
}

/**
 * Helper to enqueue an SSE message
 */
export function enqueueSSE(
  controller: ReadableStreamDefaultController,
  event: SSEMessage
): void {
  const encoder = new TextEncoder()
  controller.enqueue(encoder.encode(encodeSSE(event)))
}

/**
 * Send a new message event
 */
export function sendMessage(
  controller: ReadableStreamDefaultController,
  message: DiscussionMessage
): void {
  enqueueSSE(controller, {
    type: 'message',
    data: message,
    timestamp: Date.now()
  })
}

/**
 * Send typing indicator
 */
export function sendTyping(
  controller: ReadableStreamDefaultController,
  agentId: string,
  agentName: string,
  agentEmoji: string
): void {
  enqueueSSE(controller, {
    type: 'typing',
    data: { agentId, agentName, agentEmoji },
    timestamp: Date.now()
  })
}

/**
 * Send discussion complete event
 */
export function sendComplete(
  controller: ReadableStreamDefaultController,
  summary: string,
  insights: any
): void {
  enqueueSSE(controller, {
    type: 'complete',
    data: { summary, insights },
    timestamp: Date.now()
  })
}
