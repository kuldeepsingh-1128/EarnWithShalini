import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function slugify(input: string): string {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'video'
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ success: false, message: 'Method not allowed.' }, 405);
  }

  try {
    const authHeader = req.headers.get('Authorization') || '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const publishableKey =
      Deno.env.get('SUPABASE_ANON_KEY') ||
      Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ||
      serviceRoleKey;

    const userClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData?.user || userData.user.app_metadata?.role !== 'admin') {
      return jsonResponse({ success: false, message: 'Administrator authorization required.' }, 403);
    }

    const apiKey = Deno.env.get('YOUTUBE_API_KEY') || '';
    const channelId = Deno.env.get('YOUTUBE_CHANNEL_ID') || '';
    if (!apiKey || !channelId) {
      return jsonResponse(
        {
          success: false,
          message:
            'YouTube Data API sync is not configured. Set YOUTUBE_API_KEY and YOUTUBE_CHANNEL_ID as Supabase Edge Function secrets, or add videos manually.',
        },
        400
      );
    }

    const body = await req.json().catch(() => ({}));
    const maxResults = Math.min(Math.max(Number(body?.maxResults) || 15, 1), 25);
    const publishImmediately = Boolean(body?.publishImmediately);

    const channelRes = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${encodeURIComponent(channelId)}&key=${encodeURIComponent(apiKey)}`
    );
    if (!channelRes.ok) {
      return jsonResponse({ success: false, message: 'Failed to fetch YouTube channel details.' }, 502);
    }
    const channelJson = await channelRes.json();
    const uploadsPlaylistId = channelJson?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) {
      return jsonResponse({ success: false, message: 'Could not locate channel uploads playlist.' }, 404);
    }

    const playlistRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${encodeURIComponent(uploadsPlaylistId)}&maxResults=${maxResults}&key=${encodeURIComponent(apiKey)}`
    );
    if (!playlistRes.ok) {
      return jsonResponse({ success: false, message: 'Failed to fetch videos from YouTube Data API.' }, 502);
    }
    const playlistJson = await playlistRes.json();

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    let created = 0;
    let skippedExisting = 0;

    for (const item of playlistJson.items || []) {
      const snippet = item?.snippet;
      const videoId = snippet?.resourceId?.videoId;
      if (!videoId) continue;

      const { data: existing } = await adminClient
        .from('videos')
        .select('id')
        .eq('youtube_video_id', videoId)
        .maybeSingle();

      if (existing) {
        skippedExisting += 1;
        continue;
      }

      const title = snippet?.title || 'Untitled Video';
      const slug = `${slugify(title)}-${videoId.toLowerCase()}`;
      await adminClient.from('videos').insert({
        title,
        slug,
        description: snippet?.description || '',
        youtube_url: `https://www.youtube.com/watch?v=${videoId}`,
        youtube_video_id: videoId,
        embed_url: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        thumbnail_url:
          snippet?.thumbnails?.high?.url ||
          snippet?.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        video_type: 'standard',
        is_published: publishImmediately,
        published_at: publishImmediately ? new Date().toISOString() : null,
        source: 'youtube_api',
        youtube_published_at: snippet?.publishedAt || null,
      });
      created += 1;
    }

    return jsonResponse({
      success: true,
      message: `Synchronized ${created} new video(s) from YouTube.`,
      data: {
        fetched: (playlistJson.items || []).length,
        created,
        skippedExisting,
      },
    });
  } catch {
    return jsonResponse({ success: false, message: 'YouTube sync failed.' }, 500);
  }
});
