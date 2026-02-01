/**
 * SkynetMKT - Database Layer
 * PostgreSQL client with typed helpers for Neon
 */

import { Pool, PoolClient } from 'pg';

// =============================================================================
// TYPES
// =============================================================================

export interface Brand {
  slug: string;
  name: string;
  logo_url: string | null;
  industry: string | null;
  tier: number;
  twitter_handle: string | null;
  metadata: Record<string, unknown>;
  created_at: Date;
}

export interface DiscussionTrigger {
  type: 'campaign_spike' | 'viral_moment' | 'competitor_move' | 'manual';
  source: 'meta_ads' | 'twitter' | 'tiktok' | 'news' | 'manual';
  significance: number;
  data: Record<string, unknown>;
}

export interface DiscussionMessage {
  id: string;
  agentId: string;
  agentName: string;
  emoji: string;
  region?: string;
  content: string;
  timestamp: string;
  isTyping?: boolean;
}

export interface DiscussionInsights {
  opportunities: string[];
  threats: string[];
  watchlist: string[];
}

export interface Discussion {
  id: string;
  brand_slug: string;
  trigger: DiscussionTrigger;
  messages: DiscussionMessage[];
  running_summary: string;
  summary: string | null;
  insights: DiscussionInsights | null;
  status: 'live' | 'completed' | 'failed';
  created_at: Date;
  completed_at: Date | null;
}

export interface DiscussionListItem {
  id: string;
  brand_slug: string;
  brand_name: string;
  brand_logo: string | null;
  trigger: DiscussionTrigger;
  last_message: DiscussionMessage | null;
  message_count: number;
  created_at: Date;
  minutes_ago: number;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  tier: 'free' | 'pro' | 'team' | 'enterprise';
  stripe_customer_id: string | null;
  subscription_ends_at: Date | null;
  discussions_today: number;
  discussions_reset_at: Date;
  created_at: Date;
  last_seen_at: Date;
}

export interface CreateDiscussionInput {
  brand_slug: string;
  trigger: DiscussionTrigger;
}

// =============================================================================
// DATABASE CLIENT
// =============================================================================

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.warn('⚠️ DATABASE_URL not set - database functions will fail');
}

// Neon-optimized pool configuration
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Error handler
pool.on('error', (err) => {
  console.error('Unexpected pool error:', err);
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get database connection for transactions
 */
export async function getClient(): Promise<PoolClient> {
  return pool.connect();
}

/**
 * Execute a query with automatic connection management
 */
export async function query<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}

/**
 * Execute a query and return single row or null
 */
export async function queryOne<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

// =============================================================================
// DISCUSSIONS
// =============================================================================

/**
 * Get all live discussions (for feed)
 */
export async function getDiscussions(
  status: 'live' | 'completed' | 'all' = 'live',
  limit = 20
): Promise<DiscussionListItem[]> {
  const statusFilter = status === 'all' ? '' : `WHERE d.status = $2`;
  const params: unknown[] = [limit];
  if (status !== 'all') params.push(status);

  const sql = `
    SELECT 
      d.id,
      d.brand_slug,
      b.name as brand_name,
      b.logo_url as brand_logo,
      d.trigger,
      d.messages[array_length(d.messages, 1)] as last_message,
      COALESCE(array_length(d.messages, 1), 0) as message_count,
      d.created_at,
      EXTRACT(EPOCH FROM (NOW() - d.created_at)) / 60 as minutes_ago
    FROM discussions d
    JOIN brands b ON d.brand_slug = b.slug
    ${statusFilter}
    ORDER BY d.created_at DESC
    LIMIT $1
  `;

  return query<DiscussionListItem>(sql, params);
}

/**
 * Get a single discussion with all messages
 */
export async function getDiscussion(id: string): Promise<Discussion | null> {
  const sql = `
    SELECT 
      id,
      brand_slug,
      trigger,
      messages,
      running_summary,
      summary,
      insights,
      status,
      created_at,
      completed_at
    FROM discussions
    WHERE id = $1
  `;

  return queryOne<Discussion>(sql, [id]);
}

/**
 * Create a new discussion
 */
export async function createDiscussion(
  input: CreateDiscussionInput
): Promise<Discussion> {
  const sql = `
    INSERT INTO discussions (brand_slug, trigger, messages, status)
    VALUES ($1, $2, '{}', 'live')
    RETURNING 
      id,
      brand_slug,
      trigger,
      messages,
      running_summary,
      summary,
      insights,
      status,
      created_at,
      completed_at
  `;

  const result = await queryOne<Discussion>(sql, [
    input.brand_slug,
    JSON.stringify(input.trigger),
  ]);

  if (!result) {
    throw new Error('Failed to create discussion');
  }

  return result;
}

/**
 * Append a message to a discussion
 */
export async function appendMessage(
  discussionId: string,
  message: DiscussionMessage
): Promise<void> {
  const sql = `
    UPDATE discussions 
    SET messages = messages || $2::jsonb
    WHERE id = $1
  `;

  await query(sql, [discussionId, JSON.stringify(message)]);
}

/**
 * Update running summary (called every ~4 messages)
 */
export async function updateRunningSummary(
  discussionId: string,
  summary: string
): Promise<void> {
  const sql = `
    UPDATE discussions 
    SET running_summary = $2
    WHERE id = $1
  `;

  await query(sql, [discussionId, summary]);
}

/**
 * Complete a discussion with final summary and insights
 */
export async function completeDiscussion(
  discussionId: string,
  summary: string,
  insights: DiscussionInsights
): Promise<void> {
  const sql = `
    UPDATE discussions 
    SET 
      status = 'completed',
      summary = $2,
      insights = $3,
      completed_at = NOW()
    WHERE id = $1
  `;

  await query(sql, [discussionId, summary, JSON.stringify(insights)]);
}

/**
 * Get recent messages from a discussion
 */
export async function getRecentMessages(
  discussionId: string,
  limit = 5
): Promise<DiscussionMessage[]> {
  const sql = `SELECT get_recent_messages($1, $2) as messages`;
  const result = await queryOne<{ messages: DiscussionMessage[] }>(sql, [
    discussionId,
    limit,
  ]);
  return result?.messages ?? [];
}

// =============================================================================
// BRANDS
// =============================================================================

/**
 * Get all brands (optionally filtered by tier)
 */
export async function getBrands(maxTier?: number): Promise<Brand[]> {
  const sql = maxTier
    ? `SELECT * FROM brands WHERE tier <= $1 ORDER BY name`
    : `SELECT * FROM brands ORDER BY name`;

  return query<Brand>(sql, maxTier ? [maxTier] : []);
}

/**
 * Get a single brand by slug
 */
export async function getBrand(slug: string): Promise<Brand | null> {
  const sql = `SELECT * FROM brands WHERE slug = $1`;
  return queryOne<Brand>(sql, [slug]);
}

// =============================================================================
// USERS
// =============================================================================

/**
 * Get or create user by email
 */
export async function getOrCreateUser(email: string, name?: string): Promise<User> {
  const sql = `
    INSERT INTO users (email, name)
    VALUES ($1, $2)
    ON CONFLICT (email) DO UPDATE 
    SET last_seen_at = NOW()
    RETURNING *
  `;

  const result = await queryOne<User>(sql, [email, name ?? null]);
  if (!result) throw new Error('Failed to get/create user');
  return result;
}

/**
 * Check if user can create discussion (rate limiting)
 */
export async function canUserCreateDiscussion(userId: string): Promise<boolean> {
  const sql = `
    SELECT 
      tier,
      discussions_today,
      discussions_reset_at
    FROM users 
    WHERE id = $1
  `;

  const user = await queryOne<Pick<User, 'tier' | 'discussions_today' | 'discussions_reset_at'>>(
    sql,
    [userId]
  );

  if (!user) return false;

  // Reset counter if new day
  const today = new Date().toISOString().split('T')[0];
  const resetDate = new Date(user.discussions_reset_at).toISOString().split('T')[0];

  if (today !== resetDate) {
    await query(
      `UPDATE users SET discussions_today = 0, discussions_reset_at = CURRENT_DATE WHERE id = $1`,
      [userId]
    );
    return true;
  }

  // Check limits by tier
  const limits: Record<string, number> = {
    free: 5,
    pro: 50,
    team: 200,
    enterprise: 1000,
  };

  return user.discussions_today < (limits[user.tier] ?? 5);
}

/**
 * Increment user's daily discussion count
 */
export async function incrementUserDiscussions(userId: string): Promise<void> {
  const sql = `
    UPDATE users 
    SET discussions_today = discussions_today + 1
    WHERE id = $1
  `;
  await query(sql, [userId]);
}

// =============================================================================
// HEALTH CHECK
// =============================================================================

/**
 * Check database connectivity
 */
export async function healthCheck(): Promise<{ ok: boolean; latencyMs: number }> {
  const start = Date.now();
  try {
    await query('SELECT 1');
    return { ok: true, latencyMs: Date.now() - start };
  } catch {
    return { ok: false, latencyMs: Date.now() - start };
  }
}

/**
 * Close pool (for graceful shutdown)
 */
export async function closePool(): Promise<void> {
  await pool.end();
}

// =============================================================================
// EXPORTS
// =============================================================================

export const db = {
  // Core
  query,
  queryOne,
  getClient,
  healthCheck,
  closePool,

  // Discussions
  getDiscussions,
  getDiscussion,
  createDiscussion,
  appendMessage,
  updateRunningSummary,
  completeDiscussion,
  getRecentMessages,

  // Brands
  getBrands,
  getBrand,

  // Users
  getOrCreateUser,
  canUserCreateDiscussion,
  incrementUserDiscussions,
};

export default db;
