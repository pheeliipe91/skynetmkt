/**
 * SkynetMKT - Database Seed Script
 * Run: npx tsx scripts/seed.ts
 */

import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is required');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
});

async function seed() {
  console.log('🚀 Starting database seed...\n');

  try {
    // 1. Run schema
    console.log('📋 Applying schema...');
    const schemaPath = path.join(__dirname, '../lib/db/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    await pool.query(schema);
    console.log('✅ Schema applied\n');

    // 2. Create test user
    console.log('👤 Creating test user...');
    const userResult = await pool.query(`
      INSERT INTO users (email, name, tier)
      VALUES ('test@skynetmkt.com', 'Test User', 'pro')
      ON CONFLICT (email) DO UPDATE SET last_seen_at = NOW()
      RETURNING id, email, tier
    `);
    const testUser = userResult.rows[0];
    console.log(`✅ User: ${testUser.email} (${testUser.tier})\n`);

    // 3. Create sample discussions
    console.log('💬 Creating sample discussions...\n');

    const discussions = [
      {
        brand_slug: 'nike',
        trigger: {
          type: 'campaign_spike',
          source: 'meta_ads',
          significance: 0.85,
          data: {
            campaign_name: 'Just Do It 2024',
            spend_increase: 340,
            impressions: 12000000,
          },
        },
        messages: [
          {
            id: 'msg-1',
            agentId: 'strategist',
            agentName: 'Strategic Mind',
            emoji: '🎯',
            content: 'Nike just increased Meta ad spend by 340% in the last 48 hours. This is massive - they\'re clearly preparing for something big.',
            timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
          },
          {
            id: 'msg-2',
            agentId: 'creative',
            agentName: 'Creative Eye',
            emoji: '🎨',
            content: 'The creative direction is interesting - they\'re using more UGC-style content than polished studio shots. Authentic vibes.',
            timestamp: new Date(Date.now() - 14 * 60000).toISOString(),
          },
          {
            id: 'msg-3',
            agentId: 'data',
            agentName: 'Data Analyst',
            emoji: '📊',
            content: 'Looking at the targeting... they\'ve expanded to 18-45 age range, broader than usual. Going mass market.',
            timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
          },
          {
            id: 'msg-4',
            agentId: 'skeptic',
            agentName: 'Devil\'s Advocate',
            emoji: '😈',
            content: 'Hold on - Q1 is typically slow for sportswear. This level of spend could backfire if they\'re burning cash pre-season.',
            timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
          },
        ],
      },
      {
        brand_slug: 'nubank',
        trigger: {
          type: 'viral_moment',
          source: 'twitter',
          significance: 0.72,
          data: {
            tweet_id: '1234567890',
            engagement: 45000,
            sentiment: 'positive',
          },
        },
        messages: [
          {
            id: 'msg-1',
            agentId: 'latam',
            agentName: 'LATAM Expert',
            emoji: '🌎',
            region: 'Brazil',
            content: 'Nubank\'s CEO tweet about financial literacy went viral. 45K engagements in 2 hours. The Brazilian fintech community is loving it.',
            timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
          },
          {
            id: 'msg-2',
            agentId: 'strategist',
            agentName: 'Strategic Mind',
            emoji: '🎯',
            content: 'Smart move positioning themselves as educators, not just a bank. This builds trust with Gen Z who distrust traditional finance.',
            timestamp: new Date(Date.now() - 28 * 60000).toISOString(),
          },
        ],
      },
      {
        brand_slug: 'apple',
        trigger: {
          type: 'competitor_move',
          source: 'news',
          significance: 0.9,
          data: {
            headline: 'Samsung announces Galaxy S24 with AI features',
            source: 'The Verge',
          },
        },
        messages: [
          {
            id: 'msg-1',
            agentId: 'tech',
            agentName: 'Tech Analyst',
            emoji: '💻',
            content: 'Samsung just dropped the S24 with heavy AI focus. Apple needs to respond - their AI story has been weak.',
            timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
          },
        ],
        status: 'live',
      },
    ];

    for (const disc of discussions) {
      const result = await pool.query(
        `
        INSERT INTO discussions (brand_slug, trigger, messages, status)
        VALUES ($1, $2, $3::jsonb[], $4)
        RETURNING id, brand_slug
      `,
        [
          disc.brand_slug,
          JSON.stringify(disc.trigger),
          disc.messages.map((m) => JSON.stringify(m)),
          disc.status || 'live',
        ]
      );
      console.log(`  ✅ ${disc.brand_slug}: ${result.rows[0].id}`);
    }

    // 4. Create a completed discussion with insights
    console.log('\n📝 Creating completed discussion with insights...');
    await pool.query(`
      INSERT INTO discussions (brand_slug, trigger, messages, status, summary, insights, completed_at)
      VALUES (
        'netflix',
        '{"type": "campaign_spike", "source": "meta_ads", "significance": 0.65, "data": {"campaign": "Password Sharing Crackdown"}}'::jsonb,
        ARRAY[
          '{"id": "msg-1", "agentId": "strategist", "agentName": "Strategic Mind", "emoji": "🎯", "content": "Netflix is pushing hard on the password sharing narrative.", "timestamp": "${new Date(Date.now() - 2 * 86400000).toISOString()}"}'::jsonb,
          '{"id": "msg-2", "agentId": "data", "agentName": "Data Analyst", "emoji": "📊", "content": "Subscriber numbers actually increased after the crackdown.", "timestamp": "${new Date(Date.now() - 2 * 86400000 + 60000).toISOString()}"}'::jsonb
        ],
        'completed',
        'Netflix successfully converted password sharers to paying subscribers through a combination of enforcement and value communication.',
        '{"opportunities": ["Premium tier upsell", "Family plan promotion"], "threats": ["User backlash risk"], "watchlist": ["Disney+ response", "Max pricing"]}'::jsonb,
        NOW() - INTERVAL '1 day'
      )
    `);
    console.log('  ✅ Netflix completed discussion\n');

    // 5. Stats
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM brands) as brands,
        (SELECT COUNT(*) FROM discussions) as discussions,
        (SELECT COUNT(*) FROM discussions WHERE status = 'live') as live,
        (SELECT COUNT(*) FROM users) as users
    `);

    console.log('📊 Database Stats:');
    console.log(`   Brands: ${stats.rows[0].brands}`);
    console.log(`   Discussions: ${stats.rows[0].discussions} (${stats.rows[0].live} live)`);
    console.log(`   Users: ${stats.rows[0].users}`);

    console.log('\n✨ Seed complete!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
