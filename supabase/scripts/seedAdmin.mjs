import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminName = process.env.ADMIN_SEED_NAME || 'Shalini Shekhawat';
const adminEmail = (process.env.ADMIN_SEED_EMAIL || '').trim().toLowerCase();
const adminPassword = process.env.ADMIN_SEED_PASSWORD || '';
const resetPassword = process.argv.includes('--reset-password');

async function main() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in supabase/.env');
  }
  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD are required in supabase/.env');
  }
  if (adminPassword.length < 8 || adminPassword.includes('ChangeMe')) {
    throw new Error(
      'Choose a strong ADMIN_SEED_PASSWORD (minimum 8 characters, not the example placeholder).'
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listError) throw listError;

  const existing = (listData?.users || []).find(
    (u) => u.email?.toLowerCase() === adminEmail
  );

  let adminUserId;

  if (existing) {
    adminUserId = existing.id;
    const updatePayload = {
      app_metadata: { ...(existing.app_metadata || {}), role: 'admin' },
      user_metadata: { ...(existing.user_metadata || {}), name: adminName },
      email_confirm: true,
    };
    if (resetPassword) {
      updatePayload.password = adminPassword;
    }

    const { error: updateErr } = await supabase.auth.admin.updateUserById(
      existing.id,
      updatePayload
    );
    if (updateErr) throw updateErr;
    console.log(
      resetPassword
        ? `Updated admin role and password for ${adminEmail}`
        : `Verified existing admin account ${adminEmail} (pass --reset-password to rotate password)`
    );
  } else {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      app_metadata: { role: 'admin' },
      user_metadata: { name: adminName },
    });
    if (createErr) throw createErr;
    adminUserId = created.user.id;
    console.log(`Created initial admin user: ${adminEmail}`);
  }

  const { error: profileErr } = await supabase.from('profiles').upsert({
    id: adminUserId,
    name: adminName,
    email: adminEmail,
  });
  if (profileErr) throw profileErr;

  console.log('Admin profile synced cleanly.');
}

main().catch((err) => {
  console.error('Admin seed failed:', err.message);
  process.exit(1);
});
