// Hardened & Resilient Supabase Edge Function: generate-tarot-card (v2)
// - Verifies authenticated Supabase user JWT & profile ownership
// - Enforces per-user daily quota
// - Tries OpenAI `gpt-image-1` (1024x1536) first; if org is not yet verified for gpt-image-1 (403/400),
//   automatically falls back to `dall-e-3` (1024x1792 portrait tarot) so real bespoke art ALWAYS generates!
// - Uses validated current-chart pillars from request so changing birth info immediately generates that person's card.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const allowedOrigin = Deno.env.get('APP_ALLOWED_ORIGIN') ?? '*';
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_DAILY_GENERATIONS = 10;

interface GenerateCardRequest {
  profileId: string;
  targetYear: number;
  basePrompt: string;
  sajuSummary: {
    dayMaster: string;
    zodiac: string;
    dominantTenGod: string;
    isTimeUnknown: boolean;
    pillars: { year: string; month: string; day: string; hour: string | null };
    elementsPct: Record<string, number>;
  };
  generateImage?: boolean;
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function decodeBase64ToBytes(b64: string): Promise<Uint8Array> {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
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
  const trimmedOpenAiKey = openAiKey.trim();
  if (!/^[\x21-\x7E]+$/.test(trimmedOpenAiKey) || !trimmedOpenAiKey.startsWith('sk-')) {
    return jsonResponse(
      {
        error:
          'OPENAI_API_KEY 시크릿이 올바른 영문 OpenAI 키(sk-...)가 아닙니다. supabase secrets set OPENAI_API_KEY="sk-..." 로 실제 키를 등록해 주세요.',
      },
      500
    );
  }

  // 1. Authenticate caller
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return jsonResponse({ error: 'Missing Authorization header' }, 401);

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !userData?.user) {
    return jsonResponse({ error: 'Unauthorized: valid user session required' }, 401);
  }
  const userId = userData.user.id;

  // 2. Parse & validate input
  let body: GenerateCardRequest;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400);
  }

  if (
    !body.profileId ||
    !UUID_REGEX.test(body.profileId) ||
    !Number.isInteger(body.targetYear) ||
    body.targetYear < 2024 ||
    body.targetYear > 2100 ||
    typeof body.basePrompt !== 'string' ||
    body.basePrompt.length > 3800 ||
    !body.sajuSummary?.dayMaster
  ) {
    return jsonResponse({ error: 'Invalid or out-of-range request parameters' }, 400);
  }

  // 3. Verify ownership & daily quota
  const admin = createClient(supabaseUrl, serviceKey);
  const { data: ownedProfile, error: profErr } = await admin
    .from('saju_profiles')
    .select('id, user_id')
    .eq('id', body.profileId)
    .eq('user_id', userId)
    .maybeSingle();

  if (profErr || !ownedProfile) {
    return jsonResponse({ error: 'Forbidden: profile does not belong to authenticated user' }, 403);
  }

  const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count: recentCount } = await admin
    .from('generation_quota_logs')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('action_type', 'tarot_image')
    .gte('created_at', sinceIso);

  if ((recentCount ?? 0) >= MAX_DAILY_GENERATIONS) {
    return jsonResponse({ error: '일일 AI 타로카드 생성 한도(10회)에 도달했습니다.' }, 429);
  }

  try {
    // 4. Narrative enrichment via GPT-4o-mini (fast & reliable JSON)
    const chatRes = await fetchWithTimeout(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          max_tokens: 900,
          response_format: { type: 'json_object' },
          temperature: 0.7,
          messages: [
            {
              role: 'system',
              content:
                'You are a Studio Ghibli-inspired Korean Saju Fairy-Tale Tarot Art Director. Use ONLY the pillars provided. NEVER alter pillars or invent missing birth hours. Output valid JSON: {"titleKo": "cute warm Korean guardian name", "titleEn": "2-4 UPPERCASE ENGLISH WORDS", "oneLiner": "warm friendly Korean sentence for women & 40-60+ readers", "refinedImagePrompt": string}. Keep refinedImagePrompt under 2200 characters in a cozy pastel watercolor storybook style (soft milk-tea cream & honey-gold tarot border, cute chibi elemental spirit with rosy cheeks + tiny zodiac animal companion, single Day Master Hanja crest at top, 4 cute corner charms, English bottom title, zero horror or dark imagery).',
            },
            {
              role: 'user',
              content: JSON.stringify({
                targetYear: body.targetYear,
                sajuSummary: body.sajuSummary,
                basePrompt: body.basePrompt,
              }),
            },
          ],
        }),
      },
      30000
    );

    if (!chatRes.ok) {
      const errText = await chatRes.text();
      return jsonResponse(
        { error: `OpenAI chat error (${chatRes.status}): ${errText.slice(0, 200)}` },
        502
      );
    }

    const chatJson = await chatRes.json();
    const content = chatJson.choices?.[0]?.message?.content;
    if (!content) {
      return jsonResponse({ error: 'Empty narrative response from OpenAI' }, 502);
    }

    const parsed = JSON.parse(content);
    const finalPrompt =
      typeof parsed.refinedImagePrompt === 'string' && parsed.refinedImagePrompt.length <= 3500
        ? parsed.refinedImagePrompt
        : body.basePrompt;

    let frontImageUrl: string | null = null;
    let imageModelUsed = 'gpt-image-1';

    // 5. Generate Tarot Front Illustration (`gpt-image-1` primary -> `dall-e-3` fallback)
    if (body.generateImage !== false) {
      let imageBytes: Uint8Array | null = null;

      const gptImgRes = await fetchWithTimeout(
        'https://api.openai.com/v1/images/generations',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openAiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-image-1',
            prompt: finalPrompt,
            size: '1024x1536',
            quality: 'medium',
          }),
        },
        90000
      );

      if (gptImgRes.ok) {
        const imgJson = await gptImgRes.json();
        const b64: string | undefined = imgJson.data?.[0]?.b64_json;
        const imgUrl: string | undefined = imgJson.data?.[0]?.url;
        if (b64) {
          imageBytes = await decodeBase64ToBytes(b64);
        } else if (imgUrl) {
          const dl = await fetchWithTimeout(imgUrl, {}, 30000);
          if (dl.ok) imageBytes = new Uint8Array(await dl.arrayBuffer());
        }
      } else {
        const primaryErr = await gptImgRes.text();
        // Automatic fallback to dall-e-3 if org lacks gpt-image-1 verification
        imageModelUsed = 'dall-e-3';
        const dalleRes = await fetchWithTimeout(
          'https://api.openai.com/v1/images/generations',
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${openAiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'dall-e-3',
              prompt: finalPrompt.slice(0, 3800),
              size: '1024x1792',
              quality: 'standard',
              response_format: 'b64_json',
            }),
          },
          90000
        );

        if (!dalleRes.ok) {
          const fallbackErr = await dalleRes.text();
          return jsonResponse(
            {
              error: `Image generation failed — gpt-image-1 (${gptImgRes.status}): ${primaryErr.slice(0, 140)} | dall-e-3 (${dalleRes.status}): ${fallbackErr.slice(0, 140)}`,
            },
            502
          );
        }

        const dalleJson = await dalleRes.json();
        const b64: string | undefined = dalleJson.data?.[0]?.b64_json;
        if (b64) {
          imageBytes = await decodeBase64ToBytes(b64);
        }
      }

      if (!imageBytes) {
        return jsonResponse({ error: 'Image provider returned empty artwork payload' }, 502);
      }

      const filePath = `${ownedProfile.id}/${body.targetYear}-${crypto.randomUUID()}.png`;
      const { error: uploadErr } = await admin.storage
        .from('tarot-cards')
        .upload(filePath, imageBytes, { contentType: 'image/png', upsert: false });

      if (uploadErr) {
        return jsonResponse({ error: `Storage upload failed: ${uploadErr.message}` }, 502);
      }

      const { data: pub } = admin.storage.from('tarot-cards').getPublicUrl(filePath);
      frontImageUrl = pub.publicUrl;
    }

    // 6. Log quota & sync latest pillars on server via service_role
    await admin.from('generation_quota_logs').insert({
      user_id: userId,
      action_type: 'tarot_image',
      target_year: body.targetYear,
    });

    await admin
      .from('saju_profiles')
      .update({
        year_pillar: body.sajuSummary.pillars.year,
        month_pillar: body.sajuSummary.pillars.month,
        day_pillar: body.sajuSummary.pillars.day,
        hour_pillar: body.sajuSummary.pillars.hour,
        day_master: body.sajuSummary.dayMaster,
        zodiac_animal: body.sajuSummary.zodiac,
        elements_pct: body.sajuSummary.elementsPct,
      })
      .eq('id', ownedProfile.id);

    return jsonResponse({
      narrative: {
        titleKo: parsed.titleKo,
        titleEn: parsed.titleEn,
        oneLiner: parsed.oneLiner,
      },
      frontImageUrl,
      imageModelUsed,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const msg = err instanceof Error ? err.message : String(err);
    return jsonResponse(
      { error: isAbort ? 'Upstream OpenAI request timed out' : `Internal generation error: ${msg}` },
      isAbort ? 504 : 500
    );
  }
});
