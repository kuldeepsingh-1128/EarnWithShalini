import { supabase } from '@/lib/supabaseClient';
import {
  mapCategory,
  mapCourse,
  mapEnquiry,
  mapLesson,
  mapNote,
  mapSettings,
  mapVideo,
} from '@/utils/mappers';
import { parseYouTubeUrl } from '@/utils/youtube';
import { makeUniqueSlug, slugifyText } from '@/utils/slugify';
import { assertValidImageFile, assertValidPdfFile } from '@/utils/fileValidation';

function sanitizeSearchTerm(q = '') {
  return q.trim().replace(/[%_,()]/g, ' ');
}

async function uploadToBucket(bucket, folder, file) {
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
  const path = `${folder}/${Date.now()}-${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

async function removeFromBucket(bucket, path) {
  if (!path) return;
  await supabase.storage.from(bucket).remove([path]);
}

export const adminService = {
  // Auth & Profile
  async login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);

    if (data.user?.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('This account does not have administrator privileges.');
    }

    const admin = await adminService.getMe();
    return { admin };
  },

  async logout() {
    await supabase.auth.signOut();
  },

  async getMe() {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) throw new Error('Not authenticated');
    if (user.app_metadata?.role !== 'admin') {
      throw new Error('Administrator privileges required.');
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    return {
      _id: user.id,
      id: user.id,
      name: profile?.name || user.user_metadata?.name || 'Shalini Shekhawat',
      email: profile?.email || user.email,
      role: 'admin',
      avatarUrl: profile?.avatar_url || '',
      avatarPath: profile?.avatar_path || '',
    };
  },

  async updateProfile(formData) {
    const current = await adminService.getMe();
    const name = String(formData.get('name') || current.name).trim();
    const email = String(formData.get('email') || current.email).trim().toLowerCase();
    const avatarFile = formData.get('avatar');

    let avatarUrl = current.avatarUrl;
    let avatarPath = current.avatarPath;

    if (avatarFile && avatarFile instanceof File && avatarFile.size > 0) {
      await assertValidImageFile(avatarFile);
      const uploaded = await uploadToBucket('brand-assets', 'avatars', avatarFile);
      if (avatarPath) await removeFromBucket('brand-assets', avatarPath);
      avatarUrl = uploaded.url;
      avatarPath = uploaded.path;
    }

    if (email && email !== current.email) {
      const { error: emailErr } = await supabase.auth.updateUser({ email });
      if (emailErr) throw new Error(emailErr.message);
    }

    const { error: profileErr } = await supabase.from('profiles').upsert({
      id: current.id,
      name,
      email,
      avatar_url: avatarUrl,
      avatar_path: avatarPath,
    });
    if (profileErr) throw new Error(profileErr.message);

    return { ...current, name, email, avatarUrl, avatarPath };
  },

  async updatePassword({ currentPassword, newPassword }) {
    const current = await adminService.getMe();
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: current.email,
      password: currentPassword,
    });
    if (verifyError) {
      throw new Error('Current password is incorrect.');
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (updateError) throw new Error(updateError.message);
  },

  // Dashboard
  async getDashboard() {
    const [
      videosAll,
      videosPub,
      coursesAll,
      coursesPub,
      lessonsAll,
      notesAll,
      notesPub,
      categoriesAll,
      enquiriesAll,
      enquiriesUnread,
      recentVideos,
      recentCourses,
      recentNotes,
      recentEnquiries,
    ] = await Promise.all([
      supabase.from('videos').select('id', { count: 'exact', head: true }),
      supabase.from('videos').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('courses').select('id', { count: 'exact', head: true }),
      supabase.from('courses').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('lessons').select('id', { count: 'exact', head: true }),
      supabase.from('notes').select('id', { count: 'exact', head: true }),
      supabase.from('notes').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('categories').select('id', { count: 'exact', head: true }),
      supabase.from('enquiries').select('id', { count: 'exact', head: true }),
      supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('videos').select('id, title, is_published, is_featured, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('courses').select('id, title, is_published, lesson_count, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('notes').select('id, title, is_published, download_count, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('enquiries').select('id, name, subject, status, created_at').order('created_at', { ascending: false }).limit(5),
    ]);

    return {
      totals: {
        videos: videosAll.count ?? 0,
        publishedVideos: videosPub.count ?? 0,
        courses: coursesAll.count ?? 0,
        publishedCourses: coursesPub.count ?? 0,
        lessons: lessonsAll.count ?? 0,
        notes: notesAll.count ?? 0,
        publishedNotes: notesPub.count ?? 0,
        categories: categoriesAll.count ?? 0,
        enquiries: enquiriesAll.count ?? 0,
        unreadEnquiries: enquiriesUnread.count ?? 0,
      },
      recent: {
        videos: (recentVideos.data || []).map((v) => ({
          _id: String(v.id),
          title: v.title,
          isPublished: v.is_published,
          isFeatured: v.is_featured,
          createdAt: v.created_at,
        })),
        courses: (recentCourses.data || []).map((c) => ({
          _id: String(c.id),
          title: c.title,
          isPublished: c.is_published,
          lessonCount: c.lesson_count,
          createdAt: c.created_at,
        })),
        notes: (recentNotes.data || []).map((n) => ({
          _id: String(n.id),
          title: n.title,
          isPublished: n.is_published,
          downloadCount: n.download_count,
          createdAt: n.created_at,
        })),
        enquiries: (recentEnquiries.data || []).map((e) => ({
          _id: String(e.id),
          name: e.name,
          subject: e.subject,
          status: e.status,
          createdAt: e.created_at,
        })),
      },
    };
  },

  // Categories
  async getCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map(mapCategory);
  },

  async createCategory(payload) {
    const { data, error } = await supabase
      .from('categories')
      .insert({
        name: payload.name,
        slug: makeUniqueSlug(payload.name),
        description: payload.description || '',
        scope: payload.scope || 'all',
        sort_order: Number(payload.order || 0),
        is_active: payload.isActive ?? true,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return mapCategory(data);
  },

  async updateCategory(id, payload) {
    const updates = {};
    if (payload.name !== undefined) updates.name = payload.name;
    if (payload.description !== undefined) updates.description = payload.description;
    if (payload.scope !== undefined) updates.scope = payload.scope;
    if (payload.order !== undefined) updates.sort_order = Number(payload.order);
    if (payload.isActive !== undefined) updates.is_active = Boolean(payload.isActive);

    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', Number(id))
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return mapCategory(data);
  },

  async deleteCategory(id) {
    const { error } = await supabase.from('categories').delete().eq('id', Number(id));
    if (error) {
      if (error.code === '23503') {
        throw new Error('Cannot delete category while it is assigned to existing content. Reassign items first.');
      }
      throw new Error(error.message);
    }
  },

  // Videos
  async getVideos({ page = 1, limit = 10, q } = {}) {
    let query = supabase
      .from('videos')
      .select('*, category:categories(id, name, slug)', { count: 'exact' });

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
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  },

  async createVideo(payload) {
    const parsed = parseYouTubeUrl(payload.youtubeUrl);
    if (!parsed.videoId) throw new Error('Please enter a valid YouTube video or Shorts URL.');

    const { data, error } = await supabase
      .from('videos')
      .insert({
        title: payload.title,
        slug: makeUniqueSlug(payload.title),
        description: payload.description || '',
        youtube_url: payload.youtubeUrl,
        youtube_video_id: parsed.videoId,
        embed_url: parsed.embedUrl,
        thumbnail_url: parsed.thumbnailUrl,
        video_type: payload.videoType || (parsed.isShort ? 'short' : 'standard'),
        category_id: payload.category ? Number(payload.category) : null,
        tags: payload.tags || [],
        duration: payload.duration || '',
        is_featured: Boolean(payload.isFeatured),
        is_published: Boolean(payload.isPublished),
        published_at: payload.isPublished ? new Date().toISOString() : null,
      })
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapVideo(data);
  },

  async updateVideo(id, payload) {
    const updates = {};
    if (payload.title !== undefined) updates.title = payload.title;
    if (payload.description !== undefined) updates.description = payload.description;
    if (payload.category !== undefined) {
      updates.category_id = payload.category ? Number(payload.category) : null;
    }
    if (payload.duration !== undefined) updates.duration = payload.duration;
    if (payload.tags !== undefined) updates.tags = payload.tags;
    if (payload.videoType !== undefined) updates.video_type = payload.videoType;
    if (payload.isFeatured !== undefined) updates.is_featured = Boolean(payload.isFeatured);
    if (payload.isPublished !== undefined) {
      updates.is_published = Boolean(payload.isPublished);
      if (payload.isPublished) updates.published_at = new Date().toISOString();
    }
    if (payload.youtubeUrl) {
      const parsed = parseYouTubeUrl(payload.youtubeUrl);
      if (!parsed.videoId) throw new Error('Please enter a valid YouTube video or Shorts URL.');
      updates.youtube_url = payload.youtubeUrl;
      updates.youtube_video_id = parsed.videoId;
      updates.embed_url = parsed.embedUrl;
      updates.thumbnail_url = parsed.thumbnailUrl;
      if (!payload.videoType) updates.video_type = parsed.isShort ? 'short' : 'standard';
    }

    const { data, error } = await supabase
      .from('videos')
      .update(updates)
      .eq('id', Number(id))
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapVideo(data);
  },

  async toggleVideoPublish(id, isPublished) {
    return adminService.updateVideo(id, { isPublished });
  },

  async toggleVideoFeature(id, isFeatured) {
    return adminService.updateVideo(id, { isFeatured });
  },

  async deleteVideo(id) {
    const { error } = await supabase.from('videos').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
  },

  async syncYouTube(payload = {}) {
    const { data, error } = await supabase.functions.invoke('sync-youtube', {
      body: payload,
    });
    if (error) throw new Error(error.message);
    if (data && data.success === false) throw new Error(data.message);
    return data;
  },

  // Courses
  async getCourses({ page = 1, limit = 10, q } = {}) {
    let query = supabase
      .from('courses')
      .select('*, category:categories(id, name, slug)', { count: 'exact' });

    if (q) {
      const term = sanitizeSearchTerm(q);
      if (term) query = query.or(`title.ilike.%${term}%,short_description.ilike.%${term}%`);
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
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  },

  async createCourse(formData) {
    const title = String(formData.get('title') || '').trim();
    const categoryRaw = formData.get('category');
    const objectivesRaw = formData.get('learningObjectives');
    const objectives = objectivesRaw ? JSON.parse(String(objectivesRaw)) : [];
    const thumbFile = formData.get('thumbnail');

    let thumbnailUrl = '';
    let thumbnailPath = '';
    if (thumbFile && thumbFile instanceof File && thumbFile.size > 0) {
      await assertValidImageFile(thumbFile);
      const uploaded = await uploadToBucket('brand-assets', 'courses', thumbFile);
      thumbnailUrl = uploaded.url;
      thumbnailPath = uploaded.path;
    }

    const isPublished = formData.get('isPublished') === 'true';

    const { data, error } = await supabase
      .from('courses')
      .insert({
        title,
        slug: makeUniqueSlug(title),
        short_description: String(formData.get('shortDescription') || ''),
        description: String(formData.get('description') || ''),
        thumbnail_url: thumbnailUrl,
        thumbnail_path: thumbnailPath,
        category_id: categoryRaw ? Number(categoryRaw) : null,
        instructor: String(formData.get('instructor') || 'Shalini Shekhawat'),
        level: String(formData.get('level') || 'Beginner'),
        duration: String(formData.get('duration') || ''),
        learning_objectives: objectives,
        access_type: 'free',
        price: 0,
        is_featured: formData.get('isFeatured') === 'true',
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
      })
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapCourse(data);
  },

  async updateCourse(id, formData) {
    const { data: existing, error: findErr } = await supabase
      .from('courses')
      .select('thumbnail_path, published_at')
      .eq('id', Number(id))
      .single();
    if (findErr) throw new Error(findErr.message);

    const updates = {};
    if (formData.has('title')) updates.title = String(formData.get('title')).trim();
    if (formData.has('shortDescription')) updates.short_description = String(formData.get('shortDescription'));
    if (formData.has('description')) updates.description = String(formData.get('description'));
    if (formData.has('category')) {
      const catVal = formData.get('category');
      updates.category_id = catVal ? Number(catVal) : null;
    }
    if (formData.has('instructor')) updates.instructor = String(formData.get('instructor'));
    if (formData.has('level')) updates.level = String(formData.get('level'));
    if (formData.has('duration')) updates.duration = String(formData.get('duration'));
    if (formData.has('learningObjectives')) {
      updates.learning_objectives = JSON.parse(String(formData.get('learningObjectives')));
    }
    if (formData.has('isFeatured')) updates.is_featured = formData.get('isFeatured') === 'true';
    if (formData.has('isPublished')) {
      const pub = formData.get('isPublished') === 'true';
      updates.is_published = pub;
      if (pub && !existing.published_at) updates.published_at = new Date().toISOString();
    }

    const thumbFile = formData.get('thumbnail');
    if (thumbFile && thumbFile instanceof File && thumbFile.size > 0) {
      await assertValidImageFile(thumbFile);
      const uploaded = await uploadToBucket('brand-assets', 'courses', thumbFile);
      if (existing.thumbnail_path) await removeFromBucket('brand-assets', existing.thumbnail_path);
      updates.thumbnail_url = uploaded.url;
      updates.thumbnail_path = uploaded.path;
    }

    const { data, error } = await supabase
      .from('courses')
      .update(updates)
      .eq('id', Number(id))
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapCourse(data);
  },

  async toggleCoursePublish(id, isPublished) {
    const { data, error } = await supabase
      .from('courses')
      .update({
        is_published: Boolean(isPublished),
        ...(isPublished ? { published_at: new Date().toISOString() } : {}),
      })
      .eq('id', Number(id))
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapCourse(data);
  },

  async deleteCourse(id) {
    const { data: existing } = await supabase
      .from('courses')
      .select('thumbnail_path')
      .eq('id', Number(id))
      .maybeSingle();

    const { data: lessons } = await supabase
      .from('lessons')
      .select('id, resources:lesson_resources(storage_path)')
      .eq('course_id', Number(id));

    for (const lesson of lessons || []) {
      for (const res of lesson.resources || []) {
        if (res.storage_path) await removeFromBucket('learning-materials', res.storage_path);
      }
    }

    if (existing?.thumbnail_path) {
      await removeFromBucket('brand-assets', existing.thumbnail_path);
    }

    const { error } = await supabase.from('courses').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
  },

  // Lessons
  async getLessons(courseId) {
    let query = supabase
      .from('lessons')
      .select('*, course:courses(id, title, slug), resources:lesson_resources(*)')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (courseId) query = query.eq('course_id', Number(courseId));

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map(mapLesson);
  },

  async createLesson(payload) {
    const courseId = Number(payload.course);
    const { data: lastLesson } = await supabase
      .from('lessons')
      .select('sort_order')
      .eq('course_id', courseId)
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    const parsed = payload.youtubeUrl ? parseYouTubeUrl(payload.youtubeUrl) : { videoId: null, embedUrl: '' };

    const { data, error } = await supabase
      .from('lessons')
      .insert({
        course_id: courseId,
        title: payload.title,
        slug: `${slugifyText(payload.title)}-${Date.now().toString(36)}`,
        summary: payload.summary || '',
        content: payload.content || '',
        sort_order: payload.order || (lastLesson?.sort_order || 0) + 1,
        youtube_url: payload.youtubeUrl || '',
        youtube_video_id: parsed.videoId || '',
        embed_url: parsed.embedUrl || '',
        video_id: payload.videoRef ? Number(payload.videoRef) : null,
        duration: payload.duration || '',
        is_preview: payload.isPreview ?? true,
        is_published: payload.isPublished ?? true,
      })
      .select('*, course:courses(id, title, slug), resources:lesson_resources(*)')
      .single();

    if (error) throw new Error(error.message);
    return mapLesson(data);
  },

  async updateLesson(id, payload) {
    const updates = {};
    if (payload.title !== undefined) updates.title = payload.title;
    if (payload.summary !== undefined) updates.summary = payload.summary;
    if (payload.content !== undefined) updates.content = payload.content;
    if (payload.duration !== undefined) updates.duration = payload.duration;
    if (payload.isPreview !== undefined) updates.is_preview = Boolean(payload.isPreview);
    if (payload.isPublished !== undefined) updates.is_published = Boolean(payload.isPublished);
    if (payload.videoRef !== undefined) {
      updates.video_id = payload.videoRef ? Number(payload.videoRef) : null;
    }
    if (payload.youtubeUrl !== undefined) {
      const parsed = payload.youtubeUrl ? parseYouTubeUrl(payload.youtubeUrl) : { videoId: null, embedUrl: '' };
      updates.youtube_url = payload.youtubeUrl || '';
      updates.youtube_video_id = parsed.videoId || '';
      updates.embed_url = parsed.embedUrl || '';
    }

    const { data, error } = await supabase
      .from('lessons')
      .update(updates)
      .eq('id', Number(id))
      .select('*, course:courses(id, title, slug), resources:lesson_resources(*)')
      .single();

    if (error) throw new Error(error.message);
    return mapLesson(data);
  },

  async reorderLessons({ courseId, orderedIds }) {
    await Promise.all(
      orderedIds.map((lessonId, index) =>
        supabase
          .from('lessons')
          .update({ sort_order: index + 1 })
          .eq('id', Number(lessonId))
          .eq('course_id', Number(courseId))
      )
    );
    return adminService.getLessons(courseId);
  },

  async addLessonResource(lessonId, formData) {
    const file = formData.get('resource');
    const title = String(formData.get('title') || file?.name || 'Lesson Resource').trim();
    await assertValidPdfFile(file);

    const uploaded = await uploadToBucket('learning-materials', `lessons/${lessonId}`, file);

    const { error } = await supabase.from('lesson_resources').insert({
      lesson_id: Number(lessonId),
      title,
      file_url: uploaded.url,
      storage_path: uploaded.path,
      file_type: file.type || 'application/pdf',
      file_size_bytes: file.size || 0,
    });

    if (error) throw new Error(error.message);

    const { data, error: fetchErr } = await supabase
      .from('lessons')
      .select('*, course:courses(id, title, slug), resources:lesson_resources(*)')
      .eq('id', Number(lessonId))
      .single();
    if (fetchErr) throw new Error(fetchErr.message);
    return mapLesson(data);
  },

  async removeLessonResource(lessonId, resourceId) {
    const { data: resRow } = await supabase
      .from('lesson_resources')
      .select('storage_path')
      .eq('id', Number(resourceId))
      .maybeSingle();

    if (resRow?.storage_path) {
      await removeFromBucket('learning-materials', resRow.storage_path);
    }

    const { error } = await supabase
      .from('lesson_resources')
      .delete()
      .eq('id', Number(resourceId));
    if (error) throw new Error(error.message);

    const { data, error: fetchErr } = await supabase
      .from('lessons')
      .select('*, course:courses(id, title, slug), resources:lesson_resources(*)')
      .eq('id', Number(lessonId))
      .single();
    if (fetchErr) throw new Error(fetchErr.message);
    return mapLesson(data);
  },

  async deleteLesson(id) {
    const { data: resources } = await supabase
      .from('lesson_resources')
      .select('storage_path')
      .eq('lesson_id', Number(id));

    for (const res of resources || []) {
      if (res.storage_path) await removeFromBucket('learning-materials', res.storage_path);
    }

    const { error } = await supabase.from('lessons').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
  },

  // Notes
  async getNotes({ page = 1, limit = 10, q } = {}) {
    let query = supabase
      .from('notes')
      .select('*, category:categories(id, name, slug)', { count: 'exact' });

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
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  },

  async createNote(formData) {
    const title = String(formData.get('title') || '').trim();
    const pdfFile = formData.get('pdf');
    const thumbFile = formData.get('thumbnail');
    const categoryRaw = formData.get('category');

    await assertValidPdfFile(pdfFile);
    const pdfUpload = await uploadToBucket('learning-materials', 'notes', pdfFile);

    let thumbUrl = '';
    let thumbPath = '';
    if (thumbFile && thumbFile instanceof File && thumbFile.size > 0) {
      await assertValidImageFile(thumbFile);
      const thumbUpload = await uploadToBucket('brand-assets', 'note-thumbnails', thumbFile);
      thumbUrl = thumbUpload.url;
      thumbPath = thumbUpload.path;
    }

    const isPublished = formData.get('isPublished') === 'true';

    const { data, error } = await supabase
      .from('notes')
      .insert({
        title,
        slug: makeUniqueSlug(title),
        description: String(formData.get('description') || ''),
        category_id: categoryRaw ? Number(categoryRaw) : null,
        file_url: pdfUpload.url,
        file_path: pdfUpload.path,
        file_name: pdfFile.name,
        file_size_bytes: pdfFile.size || 0,
        mime_type: 'application/pdf',
        thumbnail_url: thumbUrl,
        thumbnail_path: thumbPath,
        is_featured: formData.get('isFeatured') === 'true',
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
      })
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapNote(data);
  },

  async updateNote(id, formData) {
    const { data: existing, error: findErr } = await supabase
      .from('notes')
      .select('file_path, thumbnail_path, published_at')
      .eq('id', Number(id))
      .single();
    if (findErr) throw new Error(findErr.message);

    const updates = {};
    if (formData.has('title')) updates.title = String(formData.get('title')).trim();
    if (formData.has('description')) updates.description = String(formData.get('description'));
    if (formData.has('category')) {
      const catVal = formData.get('category');
      updates.category_id = catVal ? Number(catVal) : null;
    }
    if (formData.has('isFeatured')) updates.is_featured = formData.get('isFeatured') === 'true';
    if (formData.has('isPublished')) {
      const pub = formData.get('isPublished') === 'true';
      updates.is_published = pub;
      if (pub && !existing.published_at) updates.published_at = new Date().toISOString();
    }

    const pdfFile = formData.get('pdf');
    if (pdfFile && pdfFile instanceof File && pdfFile.size > 0) {
      await assertValidPdfFile(pdfFile);
      const pdfUpload = await uploadToBucket('learning-materials', 'notes', pdfFile);
      if (existing.file_path) await removeFromBucket('learning-materials', existing.file_path);
      updates.file_url = pdfUpload.url;
      updates.file_path = pdfUpload.path;
      updates.file_name = pdfFile.name;
      updates.file_size_bytes = pdfFile.size || 0;
    }

    const thumbFile = formData.get('thumbnail');
    if (thumbFile && thumbFile instanceof File && thumbFile.size > 0) {
      await assertValidImageFile(thumbFile);
      const thumbUpload = await uploadToBucket('brand-assets', 'note-thumbnails', thumbFile);
      if (existing.thumbnail_path) await removeFromBucket('brand-assets', existing.thumbnail_path);
      updates.thumbnail_url = thumbUpload.url;
      updates.thumbnail_path = thumbUpload.path;
    }

    const { data, error } = await supabase
      .from('notes')
      .update(updates)
      .eq('id', Number(id))
      .select('*, category:categories(id, name, slug)')
      .single();

    if (error) throw new Error(error.message);
    return mapNote(data);
  },

  async toggleNotePublish(id, isPublished) {
    const { data, error } = await supabase
      .from('notes')
      .update({
        is_published: Boolean(isPublished),
        ...(isPublished ? { published_at: new Date().toISOString() } : {}),
      })
      .eq('id', Number(id))
      .select('*, category:categories(id, name, slug)')
      .single();
    if (error) throw new Error(error.message);
    return mapNote(data);
  },

  async toggleNoteFeature(id, isFeatured) {
    const { data, error } = await supabase
      .from('notes')
      .update({ is_featured: Boolean(isFeatured) })
      .eq('id', Number(id))
      .select('*, category:categories(id, name, slug)')
      .single();
    if (error) throw new Error(error.message);
    return mapNote(data);
  },

  async deleteNote(id) {
    const { data: existing } = await supabase
      .from('notes')
      .select('file_path, thumbnail_path')
      .eq('id', Number(id))
      .maybeSingle();

    if (existing?.file_path) await removeFromBucket('learning-materials', existing.file_path);
    if (existing?.thumbnail_path) await removeFromBucket('brand-assets', existing.thumbnail_path);

    const { error } = await supabase.from('notes').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
  },

  // Enquiries
  async getEnquiries({ page = 1, limit = 12, status, q } = {}) {
    let query = supabase.from('enquiries').select('*', { count: 'exact' });
    if (status) query = query.eq('status', status);
    if (q) {
      const term = sanitizeSearchTerm(q);
      if (term) query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,subject.ilike.%${term}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);
    const total = count ?? 0;

    return {
      items: (data || []).map(mapEnquiry),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  },

  async updateEnquiry(id, payload) {
    const updates = {};
    if (payload.status !== undefined) updates.status = payload.status;
    if (payload.adminNotes !== undefined) updates.admin_notes = payload.adminNotes;

    const { data, error } = await supabase
      .from('enquiries')
      .update(updates)
      .eq('id', Number(id))
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapEnquiry(data);
  },

  async deleteEnquiry(id) {
    const { error } = await supabase.from('enquiries').delete().eq('id', Number(id));
    if (error) throw new Error(error.message);
  },

  // Website Settings
  async getSettings() {
    const [siteRes, privateContactRes] = await Promise.all([
      supabase.from('site_settings').select('*').eq('key', 'primary').single(),
      supabase.from('admin_contact_settings').select('*').eq('key', 'primary').maybeSingle(),
    ]);

    if (siteRes.error) throw new Error(siteRes.error.message);
    return mapSettings(siteRes.data, privateContactRes.data);
  },

  async updateSettings(formData) {
    const current = await adminService.getSettings();
    const hero = formData.has('hero') ? JSON.parse(String(formData.get('hero'))) : current.hero;
    const about = formData.has('about') ? JSON.parse(String(formData.get('about'))) : current.about;
    const socialLinks = formData.has('socialLinks')
      ? JSON.parse(String(formData.get('socialLinks')))
      : current.socialLinks;
    const contact = formData.has('contact')
      ? JSON.parse(String(formData.get('contact')))
      : current.contact;
    const compliance = formData.has('compliance')
      ? JSON.parse(String(formData.get('compliance')))
      : current.compliance;
    const brandName = String(formData.get('brandName') || current.brandName);

    const heroPortrait = formData.get('heroPortrait');
    if (heroPortrait && heroPortrait instanceof File && heroPortrait.size > 0) {
      await assertValidImageFile(heroPortrait);
      const uploaded = await uploadToBucket('brand-assets', 'brand', heroPortrait);
      if (hero.portraitPath) await removeFromBucket('brand-assets', hero.portraitPath);
      hero.portraitUrl = uploaded.url;
      hero.portraitPath = uploaded.path;
    }

    const aboutPortrait = formData.get('aboutPortrait');
    if (aboutPortrait && aboutPortrait instanceof File && aboutPortrait.size > 0) {
      await assertValidImageFile(aboutPortrait);
      const uploaded = await uploadToBucket('brand-assets', 'brand', aboutPortrait);
      if (about.portraitPath) await removeFromBucket('brand-assets', about.portraitPath);
      about.portraitUrl = uploaded.url;
      about.portraitPath = uploaded.path;
    }

    const showPublic = Boolean(contact.showPublicContactInfo);
    const publicContact = showPublic
      ? {
          showPublicContactInfo: true,
          publicEmail: contact.publicEmail || '',
          publicPhone: contact.publicPhone || '',
          location: contact.location || '',
        }
      : {
          showPublicContactInfo: false,
          publicEmail: '',
          publicPhone: '',
          location: '',
        };

    const [siteRes, privRes] = await Promise.all([
      supabase
        .from('site_settings')
        .update({
          brand_name: brandName,
          hero,
          about,
          social_links: socialLinks,
          public_contact: publicContact,
          compliance,
        })
        .eq('key', 'primary')
        .select('*')
        .single(),
      supabase
        .from('admin_contact_settings')
        .upsert(
          {
            key: 'primary',
            show_public_contact_info: showPublic,
            public_email: contact.publicEmail || '',
            public_phone: contact.publicPhone || '',
            location: contact.location || '',
          },
          { onConflict: 'key' }
        )
        .select('*')
        .single(),
    ]);

    if (siteRes.error) throw new Error(siteRes.error.message);
    if (privRes.error) throw new Error(privRes.error.message);
    return mapSettings(siteRes.data, privRes.data);
  },
};
