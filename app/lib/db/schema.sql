-- SkynetMKT - Database Schema (Optimized)
-- Based on Sprint 1 Architecture recommendations
-- Host: Neon.tech PostgreSQL

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- BRANDS TABLE - Simple lookup
-- =============================================================================
CREATE TABLE IF NOT EXISTS brands (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT,
  industry TEXT,
  tier INTEGER DEFAULT 1 CHECK (tier BETWEEN 1 AND 3),
  twitter_handle TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Initial brands (Tier 1 = free, Tier 2-3 = paid)
INSERT INTO brands (slug, name, industry, tier, twitter_handle) VALUES
  ('nike', 'Nike', 'Sportswear', 1, 'Nike'),
  ('adidas', 'Adidas', 'Sportswear', 1, 'adidas'),
  ('apple', 'Apple', 'Tech', 1, 'Apple'),
  ('samsung', 'Samsung', 'Tech', 1, 'Samsung'),
  ('coca-cola', 'Coca-Cola', 'Beverages', 1, 'CocaCola'),
  ('pepsi', 'Pepsi', 'Beverages', 1, 'pepsi'),
  ('mcdonalds', 'McDonald''s', 'Fast Food', 1, 'McDonalds'),
  ('netflix', 'Netflix', 'Entertainment', 1, 'netflix'),
  -- Tier 2 (Pro)
  ('nubank', 'Nubank', 'Fintech', 2, 'nubank'),
  ('itau', 'Itaú', 'Banking', 2, 'itau'),
  ('mercado-libre', 'Mercado Libre', 'E-commerce', 2, 'mercaborar'),
  ('magazine-luiza', 'Magazine Luiza', 'Retail', 2, 'magazineluiza'),
  ('gymshark', 'Gymshark', 'Sportswear', 2, 'Gymshark'),
  ('glossier', 'Glossier', 'Beauty', 2, 'glossier'),
  -- Tier 3 (Team/Enterprise)
  ('on-running', 'On Running', 'Sportswear', 3, 'on_running'),
  ('hoka', 'Hoka', 'Sportswear', 3, 'haborar')
ON CONFLICT (slug) DO NOTHING;

-- =============================================================================
-- DISCUSSIONS TABLE - Main content with JSONB optimization
-- =============================================================================
CREATE TABLE IF NOT EXISTS discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_slug TEXT NOT NULL REFERENCES brands(slug),
  
  -- Trigger data (what sparked this discussion)
  trigger JSONB NOT NULL,
  -- Structure: {
  --   type: 'campaign_spike' | 'viral_moment' | 'competitor_move' | 'manual',
  --   source: 'meta_ads' | 'twitter' | 'tiktok' | 'news' | 'manual',
  --   significance: 0.0-1.0,
  --   data: { ... source-specific data }
  -- }
  
  -- Messages array - DENORMALIZED for performance
  -- Each message: {id, agentId, agentName, emoji, region?, content, timestamp, isTyping?}
  messages JSONB[] DEFAULT '{}',
  
  -- Running summary (updated every 4 messages)
  running_summary TEXT DEFAULT '',
  
  -- Final synthesis
  summary TEXT,
  insights JSONB, -- {opportunities: [], threats: [], watchlist: []}
  
  -- Status
  status TEXT DEFAULT 'live' CHECK (status IN ('live', 'completed', 'failed')),
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  
  -- Full-text search vector (auto-generated)
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', COALESCE(summary, '')), 'A') ||
    setweight(to_tsvector('english', brand_slug), 'B') ||
    setweight(to_tsvector('english', COALESCE(running_summary, '')), 'C')
  ) STORED
);

-- Optimized indexes
CREATE INDEX IF NOT EXISTS idx_discussions_status ON discussions(status) WHERE status = 'live';
CREATE INDEX IF NOT EXISTS idx_discussions_brand ON discussions(brand_slug);
CREATE INDEX IF NOT EXISTS idx_discussions_created ON discussions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_discussions_search ON discussions USING GIN(search_vector);

-- =============================================================================
-- USERS TABLE - Simple auth
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  
  -- Subscription
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'team', 'enterprise')),
  stripe_customer_id TEXT,
  subscription_ends_at TIMESTAMPTZ,
  
  -- Usage tracking
  discussions_today INTEGER DEFAULT 0,
  discussions_reset_at DATE DEFAULT CURRENT_DATE,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- =============================================================================
-- ALERTS TABLE - User notification preferences
-- =============================================================================
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- What to watch
  brand_slug TEXT REFERENCES brands(slug),
  keywords TEXT[],
  min_significance NUMERIC DEFAULT 0.5,
  
  -- Where to notify
  telegram_chat_id TEXT,
  email_enabled BOOLEAN DEFAULT true,
  slack_webhook TEXT,
  
  -- Status
  enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_brand ON alerts(brand_slug);

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Append message to discussion (O(1) operation)
CREATE OR REPLACE FUNCTION append_message(
  discussion_id UUID,
  new_message JSONB
) RETURNS VOID AS $$
BEGIN
  UPDATE discussions 
  SET messages = messages || new_message
  WHERE id = discussion_id;
END;
$$ LANGUAGE plpgsql;

-- Get recent messages (last N)
CREATE OR REPLACE FUNCTION get_recent_messages(
  discussion_id UUID,
  limit_count INTEGER DEFAULT 5
) RETURNS JSONB[] AS $$
DECLARE
  msg_array JSONB[];
  arr_length INTEGER;
BEGIN
  SELECT messages INTO msg_array FROM discussions WHERE id = discussion_id;
  arr_length := array_length(msg_array, 1);
  
  IF arr_length IS NULL THEN
    RETURN '{}';
  END IF;
  
  IF arr_length <= limit_count THEN
    RETURN msg_array;
  END IF;
  
  RETURN msg_array[(arr_length - limit_count + 1):arr_length];
END;
$$ LANGUAGE plpgsql;

-- Reset daily discussion count (run at midnight via cron)
CREATE OR REPLACE FUNCTION reset_daily_discussions() RETURNS VOID AS $$
BEGIN
  UPDATE users 
  SET discussions_today = 0, discussions_reset_at = CURRENT_DATE
  WHERE discussions_reset_at < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- VIEWS
-- =============================================================================

-- Live discussions feed
CREATE OR REPLACE VIEW live_discussions AS
SELECT 
  d.id,
  d.brand_slug,
  b.name as brand_name,
  b.logo_url as brand_logo,
  d.trigger,
  d.messages[array_length(d.messages, 1)] as last_message,
  array_length(d.messages, 1) as message_count,
  d.created_at,
  EXTRACT(EPOCH FROM (NOW() - d.created_at)) / 60 as minutes_ago
FROM discussions d
JOIN brands b ON d.brand_slug = b.slug
WHERE d.status = 'live'
ORDER BY d.created_at DESC;

-- Completed discussions with insights
CREATE OR REPLACE VIEW discussion_archive AS
SELECT 
  d.id,
  d.brand_slug,
  b.name as brand_name,
  d.summary,
  d.insights,
  array_length(d.messages, 1) as message_count,
  d.created_at,
  d.completed_at,
  EXTRACT(EPOCH FROM (d.completed_at - d.created_at)) / 60 as duration_minutes
FROM discussions d
JOIN brands b ON d.brand_slug = b.slug
WHERE d.status = 'completed'
ORDER BY d.completed_at DESC;
