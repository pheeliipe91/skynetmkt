// SkynetMKT - Kimi 2.5 Client (Moonshot AI)

import { MODELS } from '../config/models'

interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface ChatCompletionOptions {
  messages: Message[]
  temperature?: number
  maxTokens?: number
  stream?: boolean
}

export class KimiClient {
  private apiKey: string
  private baseUrl: string
  private model: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
    this.baseUrl = MODELS.primary.baseUrl
    this.model = MODELS.primary.model
  }

  async chat(options: ChatCompletionOptions): Promise<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: options.messages,
        temperature: options.temperature ?? MODELS.primary.temperature,
        max_tokens: options.maxTokens ?? MODELS.primary.maxTokens,
        stream: false,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Kimi API error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    return data.choices[0].message.content
  }

  async *chatStream(options: ChatCompletionOptions): AsyncGenerator<string> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: options.messages,
        temperature: options.temperature ?? MODELS.primary.temperature,
        max_tokens: options.maxTokens ?? MODELS.primary.maxTokens,
        stream: true,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Kimi API error: ${response.status} - ${error}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') return
          
          try {
            const json = JSON.parse(data)
            const content = json.choices?.[0]?.delta?.content
            if (content) yield content
          } catch {
            // Skip malformed JSON
          }
        }
      }
    }
  }
}

// Singleton instance
let kimiClient: KimiClient | null = null

export function getKimiClient(): KimiClient {
  if (!kimiClient) {
    const apiKey = process.env.MOONSHOT_API_KEY
    if (!apiKey) {
      throw new Error('MOONSHOT_API_KEY not set')
    }
    kimiClient = new KimiClient(apiKey)
  }
  return kimiClient
}
