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

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ success: false, message: 'Method not allowed.' }, 405);
  }

  try {
    const body = await req.json();
    const noteId = Number(body?.noteId);
    if (!Number.isInteger(noteId) || noteId <= 0) {
      return jsonResponse({ success: false, message: 'Valid noteId is required.' }, 400);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: note, error } = await adminClient
      .from('notes')
      .select('id, file_url, file_name, download_count, is_published')
      .eq('id', noteId)
      .eq('is_published', true)
      .maybeSingle();

    if (error || !note) {
      return jsonResponse({ success: false, message: 'Note not found or unavailable.' }, 404);
    }

    await adminClient
      .from('notes')
      .update({ download_count: (note.download_count ?? 0) + 1 })
      .eq('id', note.id);

    return jsonResponse({
      success: true,
      data: {
        fileUrl: note.file_url,
        fileName: note.file_name,
      },
    });
  } catch {
    return jsonResponse({ success: false, message: 'Invalid request payload.' }, 400);
  }
});
