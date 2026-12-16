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

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ success: false, message: 'Method not allowed.' }, 405);
  }

  try {
    const payload = await req.json();
    const name = String(payload?.name ?? '').trim();
    const email = String(payload?.email ?? '').trim().toLowerCase();
    const phone = String(payload?.phone ?? '').trim().slice(0, 25);
    const subject = String(payload?.subject ?? '').trim();
    const message = String(payload?.message ?? '').trim();
    const website = String(payload?.website ?? '').trim();

    // Honeypot trap for bots
    if (website.length > 0) {
      return jsonResponse({
        success: true,
        message: 'Thank you for your enquiry. Your message has been received.',
      }, 201);
    }

    if (name.length < 2 || name.length > 100) {
      return jsonResponse({ success: false, message: 'Please provide your name (2-100 characters).' }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ success: false, message: 'Please provide a valid email address.' }, 400);
    }
    if (subject.length < 3 || subject.length > 160) {
      return jsonResponse({ success: false, message: 'Subject must be between 3 and 160 characters.' }, 400);
    }
    if (message.length < 10 || message.length > 2500) {
      return jsonResponse({ success: false, message: 'Message must be between 10 and 2500 characters.' }, 400);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const ipHash = await sha256Hex(clientIp);

    const windowStart = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count, error: countError } = await adminClient
      .from('enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', windowStart);

    if (!countError && (count ?? 0) >= 6) {
      return jsonResponse(
        { success: false, message: 'Too many messages submitted. Please wait 15 minutes and try again.' },
        429
      );
    }

    const { error: insertError } = await adminClient.from('enquiries').insert({
      name,
      email,
      phone,
      subject,
      message,
      ip_hash: ipHash,
    });

    if (insertError) {
      return jsonResponse({ success: false, message: 'Unable to save enquiry. Please try again.' }, 500);
    }

    return jsonResponse(
      {
        success: true,
        message: 'Thank you for your enquiry. Your message has been received.',
      },
      201
    );
  } catch {
    return jsonResponse({ success: false, message: 'Invalid request payload.' }, 400);
  }
});
