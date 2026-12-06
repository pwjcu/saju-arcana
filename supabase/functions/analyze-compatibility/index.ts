// Hardened Supabase Edge Function: analyze-compatibility
// - Requires authenticated Supabase user JWT
// - Enforces daily per-user quota
// - Whitelists ONLY derived pillars/elements/relationship/MBTI (NEVER forwards raw partner birth dates/times to OpenAI)
// - Validates res.ok, finish_reason, and required JSON keys

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const allowedOrigin = Deno.env.get('APP_ALLOWED_ORIGIN') ?? '*';
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const VALID_RELS = new Set(['lover', 'spouse', 'friend', 'coworker', 'family', 'partner']);
const MAX_DAILY_COMPAT = 15;

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const openAiKey = Deno.env.get('OPENAI_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!openAiKey || !supabaseUrl || !supabaseAnonKey || !serviceKey) {
    return jsonResponse({ error: 'Server environment secrets are incomplete.' }, 500);
  }

  // 1. Authenticate caller
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return jsonResponse({ error: 'Missing Authorization header' }, 401);

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !userData?.user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }
  const userId = userData.user.id;

  // 2. Parse & whitelist strictly derived features (zero raw birth dates/times!)
  let raw: Record<string, unknown>;
  try {
    raw = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const relationshipType = String(raw.relationshipType ?? '');
  if (!VALID_RELS.has(relationshipType)) {
    return jsonResponse({ error: 'Invalid relationshipType' }, 400);
  }

  const safePayload = {
    relationshipType,
    selfPillars: raw.selfPillars,
    partnerPillars: raw.partnerPillars,
    selfMbti: typeof raw.selfMbti === 'string' ? raw.selfMbti.slice(0, 4) : null,
    partnerMbti: typeof raw.partnerMbti === 'string' ? raw.partnerMbti.slice(0, 4) : null,
    sajuScore: Number(raw.sajuScore ?? 70),
    mbtiHybridScore: raw.mbtiHybridScore !== null && raw.mbtiHybridScore !== undefined ? Number(raw.mbtiHybridScore) : null,
  };

  // 3. Enforce daily quota
  const admin = createClient(supabaseUrl, serviceKey);
  const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from('generation_quota_logs')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('action_type', 'compatibility_ai')
    .gte('created_at', sinceIso);

  if ((count ?? 0) >= MAX_DAILY_COMPAT) {
    return jsonResponse({ error: 'Daily compatibility AI quota reached' }, 429);
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_tokens: 700,
        response_format: { type: 'json_object' },
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content:
              'You are a balanced Korean Saju compatibility interpreter. Never invent missing birth hours, never make fatalistic predictions, respect the chosen relationship type, and only analyze MBTI compatibility when BOTH people supplied MBTI. Output JSON: {synergyTitle: string, summary: string, strengths: string[], cautions: string[], conversationTip: string}.',
          },
          { role: 'user', content: JSON.stringify(safePayload) },
        ],
      }),
    });
    clearTimeout(timer);

    if (!res.ok) {
      return jsonResponse({ error: `Upstream compatibility AI failed (${res.status})` }, 502);
    }

    const data = await res.json();
    const choice = data.choices?.[0];
    if (!choice?.message?.content || choice.finish_reason !== 'stop') {
      return jsonResponse({ error: 'Incomplete AI compatibility response' }, 502);
    }

    const result = JSON.parse(choice.message.content);
    if (typeof result.synergyTitle !== 'string' || typeof result.summary !== 'string') {
      return jsonResponse({ error: 'Malformed AI compatibility schema' }, 502);
    }

    await admin.from('generation_quota_logs').insert({
      user_id: userId,
      action_type: 'compatibility_ai',
    });

    return jsonResponse(result);
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return jsonResponse({ error: isAbort ? 'Upstream request timed out' : 'Internal error' }, isAbort ? 504 : 500);
  }
});
