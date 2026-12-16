import { supabase } from '@/lib/supabaseClient';
import {
  mapCategory,
  mapCourse,
  mapLesson,
  mapNote,
  mapSettings,
  mapVideo,
} from '@/utils/mappers';
import { DEFAULT_SITE_SETTINGS } from '@/utils/siteDefaults';

function sanitizeSearchTerm(q = '') {
  return q.trim().replace(/[%_,()]/g, ' ');
}

export const publicService = {
  async getPublicSettings() {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('key', 'primary')
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapSettings(data) : DEFAULT_SITE_SETTINGS;
  },

  async getHomeData() {
    const [
      settingsRes,
      coursesRes,
      videosRes,
      notesRes,
      categoriesRes,
      videoCountRes,
      courseCountRes,
      noteCountRes,
      categoryCountRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('*').eq('key', 'primary').maybeSingle(),
      supabase
        .from('courses')
        .select('*, category:categories(id, name, slug)')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('videos')
        .select('*, category:categories(id, name, slug)')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('notes')
        .select('*, category:categories(id, name, slug)')
        .eq('is_published', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      supabase.from('videos').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('courses').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('notes').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('categories').select('id', { count: 'exact', head: true }).eq('is_active', true),
    ]);

    if (settingsRes.error) throw new Error(settingsRes.error.message);

    return {
      settings: settingsRes.data ? mapSettings(settingsRes.data) : DEFAULT_SITE_SETTINGS,
      featuredCourses: (coursesRes.data || []).map(mapCourse),
      featuredVideos: (videosRes.data || []).map(mapVideo),
      latestNotes: (notesRes.data || []).map(mapNote),
      categories: (categoriesRes.data || []).map(mapCategory),
      counts: {
        videos: videoCountRes.count ?? 0,
        courses: courseCountRes.count ?? 0,
        notes: noteCountRes.count ?? 0,
        categories: categoryCountRes.count ?? 0,
      },
    };
  },

  async getCategories(scope) {
    let query = supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (scope && ['video', 'course', 'note'].includes(scope)) {
      query = query.in('scope', ['all', scope]);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map(mapCategory);
  },

  async getVideos({ page = 1, limit = 9, q, category, videoType, featured } = {}) {
    let query = supabase
      .from('videos')
      .select('*, category:categories(id, name, slug)', { count: 'exact' })
      .eq('is_published', true);

    if (category) query = query.eq('category_id', Number(category));
    if (videoType) query = query.eq('video_type', videoType);
    if (typeof featured === 'boolean') query = query.eq('is_featured', featured);
    if (q) {
      const term = sanitizeSearchTerm(q);
      if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);
    const total = count ?? 0;

    return {
      items: (data || []).map(mapVideo),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getCourses({ page = 1, limit = 9, q, category, level, featured } = {}) {
    let query = supabase
      .from('courses')
      .select('*, category:categories(id, name, slug)', { count: 'exact' })
      .eq('is_published', true);

    if (category) query = query.eq('category_id', Number(category));
    if (level) query = query.eq('level', level);
    if (typeof featured === 'boolean') query = query.eq('is_featured', featured);
    if (q) {
      const term = sanitizeSearchTerm(q);
      if (term) {
        query = query.or(
          `title.ilike.%${term}%,short_description.ilike.%${term}%,description.ilike.%${term}%`
        );
      }
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);
    const total = count ?? 0;

    return {
      items: (data || []).map(mapCourse),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getCourseBySlug(slug) {
    const { data: courseRow, error } = await supabase
      .from('courses')
      .select('*, category:categories(id, name, slug)')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!courseRow) throw new Error('Course not found.');

    const course = mapCourse(courseRow);

    const [lessonsRes, relatedRes] = await Promise.all([
      supabase
        .from('lessons')
        .select('*, resources:lesson_resources(*)')
        .eq('course_id', courseRow.id)
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      (() => {
        let q = supabase
          .from('videos')
          .select('*, category:categories(id, name, slug)')
          .eq('is_published', true);
        if (courseRow.category_id) q = q.eq('category_id', courseRow.category_id);
        return q
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(3);
      })(),
    ]);

    if (lessonsRes.error) throw new Error(lessonsRes.error.message);

    return {
      course,
      lessons: (lessonsRes.data || []).map(mapLesson),
      relatedVideos: (relatedRes.data || []).map(mapVideo),
    };
  },

  async getNotes({ page = 1, limit = 9, q, category, featured } = {}) {
    let query = supabase
      .from('notes')
      .select('*, category:categories(id, name, slug)', { count: 'exact' })
      .eq('is_published', true);

    if (category) query = query.eq('category_id', Number(category));
    if (typeof featured === 'boolean') query = query.eq('is_featured', featured);
    if (q) {
      const term = sanitizeSearchTerm(q);
      if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);
    const total = count ?? 0;

    return {
      items: (data || []).map(mapNote),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async recordNoteDownload(noteId) {
    const { data, error } = await supabase.functions.invoke('track-note-download', {
      body: { noteId: Number(noteId) },
    });
    if (error) throw new Error(error.message);
    return data?.data;
  },

  async submitEnquiry(payload) {
    const { data, error } = await supabase.functions.invoke('submit-enquiry', {
      body: payload,
    });
    if (error) {
      throw new Error(error.message || 'Unable to send message.');
    }
    if (data && data.success === false) {
      throw new Error(data.message || 'Unable to send message.');
    }
    return data;
  },
};
