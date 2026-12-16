import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Development seed script cannot run in production.');
  }
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in supabase/.env');
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { count } = await supabase
    .from('categories')
    .select('id', { count: 'exact', head: true });

  if ((count ?? 0) === 0) {
    const { error } = await supabase.from('categories').insert([
      {
        name: 'Business Fundamentals',
        slug: 'business-fundamentals',
        description: 'Core concepts, communication, and foundational business education.',
        scope: 'all',
        sort_order: 1,
      },
      {
        name: 'Skill Development',
        slug: 'skill-development',
        description: 'Practical study guides and learning sessions for personal growth.',
        scope: 'all',
        sort_order: 2,
      },
      {
        name: 'Study Guides',
        slug: 'study-guides',
        description: 'Downloadable PDF summaries and structured reference notes.',
        scope: 'note',
        sort_order: 3,
      },
    ]);
    if (error) throw error;
    console.log('Inserted 3 starter development categories.');
  } else {
    console.log(`Skipped category seed; ${count} categories already exist.`);
  }
}

main().catch((err) => {
  console.error('Dev seed failed:', err.message);
  process.exit(1);
});
