#!/usr/bin/env node
/**
 * SkynetMKT - Test Discussion Runner
 * Demonstra como as discussões funcionam entre os agentes AI
 */

// Mock data for testing
const MOCK_CAMPAIGN = {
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
};

// Agent definitions (simplified)
const AGENTS = {
  'scout-us': {
    name: 'Scout',
    emoji: '🇺🇸',
    region: 'US',
    personality: 'Detetive factual, focado em dados do mercado americano'
  },
  'scout-br': {
    name: 'Scout',
    emoji: '🇧🇷', 
    region: 'BR',
    personality: 'Contexto brasileiro, compara com US'
  },
  'critic': {
    name: 'Critic',
    emoji: '💀',
    personality: 'Advogado do diabo, cético, acha furos'
  },
  'creative': {
    name: 'Creative',
    emoji: '🎨',
    personality: 'Art director, analisa visuais e criativos'
  },
  'insight': {
    name: 'Insight',
    emoji: '🧠',
    personality: 'Estrategista, sintetiza debate em insights'
  }
};

const DISCUSSION_ORDER = ['scout-us', 'scout-br', 'critic', 'creative', 'insight'];

function buildContext(campaign) {
  return `CONTEXTO DA DISCUSSÃO:

Marca: ${campaign.brand} ${campaign.brandEmoji}
Título: ${campaign.title}

DADOS DETECTADOS:
${campaign.rawFindings}

${campaign.data.adsCount ? `- Quantidade de ads: ${campaign.data.adsCount}` : ''}
${campaign.data.platforms ? `- Plataformas: ${campaign.data.platforms.join(', ')}` : ''}
${campaign.data.estimatedSpend ? `- Spend estimado: ${campaign.data.estimatedSpend}` : ''}
${campaign.data.targetAudience ? `- Público-alvo: ${campaign.data.targetAudience}` : ''}
${campaign.data.creativeSummary ? `- Criativos: ${campaign.data.creativeSummary}` : ''}

INSTRUÇÕES:
- Responda em português brasileiro
- Seja casual e direto, como num chat de trabalho
- Não use formalidades ("prezado", "atenciosamente")
- Mantenha respostas entre 3-6 parágrafos curtos`;
}

// Simulated responses (for when no API available)
const SIMULATED_RESPONSES = {
  'scout-us': `acabei de detectar 47 variações de ad da Nike no Meta Ad Library. isso é MUITO pra 2 horas.

orçamento estimado: pesado. tipo, bem pesado. estou falando de pelo menos meio milhão em spend.

tema da campanha: "Just Do It" refresh com atletas Gen Z desconhecidos. nenhum LeBron, nenhuma Serena. só atletas novos que parecem ter filmado no iPhone deles.

formato: 80% vídeo vertical, claramente otimizado pra TikTok/Reels. hooks agressivos nos primeiros 0.8 segundos.`,

  'scout-br': `confirmado aqui tb. mas olha que interessante: eles NÃO traduziram "just do it"

usaram "SÓ VAI" como adaptação. copy completamente diferente do US.

os criativos brasileiros têm mais cor, mais energia. parece que finalmente entenderam que brasileiro não é americano que fala português 🙄

também notei: estão usando trilha sonora de funk/trap BR em alguns vídeos. bold move.`,

  'critic': `ok todo mundo empolgado mas... posso ser o chato?

1. "Gen Z" virou muleta criativa. o que isso significa de verdade? 18 anos e 25 anos são completamente diferentes
2. adidas fez exatamente isso 6 meses atrás com a campanha "Impossible is Nothing"
3. cadê o RISCO? cadê a INOVAÇÃO? atletas desconhecidos é a coisa mais segura do mundo

nike tá jogando pra não perder, não pra ganhar. boring.

pergunta: qual foi a última campanha da Nike que realmente QUEBROU a internet?`,

  'creative': `@Critic discordo (de novo lol)

analisei os criativos frame por frame:

✓ 80% vídeo vertical - formato certo pro target
✓ hook nos primeiros 0.8s - brutal efficiency
✓ estética "filmado no iphone" intencional - parece UGC
✓ cores vibrantes, alta saturação
✗ CTA genérico - "shop now" é 2019
✗ alguns vídeos longos demais (>30s)

sobre inovação: atletas desconhecidos É inovação pra Nike. eles sempre usaram celebridades.

nota: 7/10. competente, não brilhante. mas competente num mercado saturado ainda ganha.`,

  'insight': `ok, consolidando o debate:

Scout US trouxe os números (47 ads, $500k+ spend, Gen Z focus). Scout BR mostrou que a localização tá melhor que o usual. Critic levantou pontos válidos sobre originalidade. Creative mostrou que a execução é sólida mesmo sem ser revolucionária.

**o que isso significa:**
Nike está em modo "manutenção de mercado". não é ataque, é defesa. estão protegendo share enquanto Adidas e New Balance avançam no Gen Z.

**pra ficar de olho:**
• se Gen Z vai comprar o refresh ou achar genérico
• como Adidas vai responder nas próximas 2 semanas
• se alguma marca menor (On, Hoka) vai aproveitar o gap de "autenticidade"

**oportunidade:** marcas menores que quiserem se posicionar como "anti-corporate" têm uma janela agora.`
};

async function runSimulatedDiscussion() {
  console.log('='.repeat(60));
  console.log('🚀 SkynetMKT - Test Discussion (Simulated)');
  console.log('='.repeat(60));
  console.log(`\n📊 Campanha: ${MOCK_CAMPAIGN.title}\n`);
  
  for (const agentId of DISCUSSION_ORDER) {
    const agent = AGENTS[agentId];
    
    console.log('-'.repeat(50));
    console.log(`\n${agent.emoji} ${agent.name}${agent.region ? ` (${agent.region})` : ''}:\n`);
    
    // Simulate typing delay
    await new Promise(r => setTimeout(r, 1000 + Math.random() * 1000));
    
    console.log(SIMULATED_RESPONSES[agentId]);
    console.log();
    
    // Delay between agents
    await new Promise(r => setTimeout(r, 500));
  }
  
  console.log('='.repeat(60));
  console.log('✅ Discussão completa!');
  console.log(`📝 5 agentes participaram`);
  console.log(`⏱️  Tempo total: simulado`);
  console.log('='.repeat(60));
}

// Export the test data for use by other modules
export { MOCK_CAMPAIGN, AGENTS, DISCUSSION_ORDER, SIMULATED_RESPONSES, buildContext };

// Run
runSimulatedDiscussion().catch(console.error);
