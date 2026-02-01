// SkynetMKT - Model Configuration
// Using Kimi 2.5 as primary model for cost efficiency

export const MODELS = {
  // Primary - Kimi 2.5 (Moonshot AI)
  primary: {
    provider: 'moonshot',
    model: 'moonshot-v1-128k', // Kimi 2.5
    baseUrl: 'https://api.moonshot.cn/v1',
    maxTokens: 4096,
    temperature: 0.8,
    pricing: {
      input: 0.14,  // per 1M tokens
      output: 0.28, // per 1M tokens
    }
  },

  // Fallback - GPT-4o-mini
  fallback: {
    provider: 'openai',
    model: 'gpt-4o-mini',
    maxTokens: 4096,
    temperature: 0.8,
    pricing: {
      input: 0.15,
      output: 0.60,
    }
  },

  // Premium - for special cases (manual override)
  premium: {
    provider: 'anthropic',
    model: 'claude-3-5-sonnet-20241022',
    maxTokens: 4096,
    temperature: 0.8,
    pricing: {
      input: 3.00,
      output: 15.00,
    }
  }
} as const

export const AGENT_MODELS = {
  'scout-us': 'primary',
  'scout-br': 'primary',
  'critic': 'primary',
  'creative': 'primary',
  'analyst': 'primary',
  'insight': 'primary',
} as const

// Estimated costs per discussion
export const COST_ESTIMATES = {
  tokensPerDiscussion: {
    input: 2000,   // context + history
    output: 7500,  // 5 agents × 1500 tokens avg
  },
  discussionsPerDay: 24,
  
  // With Kimi 2.5
  monthlyEstimate: {
    discussions: 720, // 24/day × 30 days
    inputTokens: 1_440_000,
    outputTokens: 5_400_000,
    costUSD: 2.50, // ~$2-5/month 🔥
  }
}
