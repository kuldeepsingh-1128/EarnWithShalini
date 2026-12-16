export function mapCategory(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    scope: row.scope,
    order: row.sort_order ?? 0,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

export function mapVideo(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || '',
    youtubeUrl: row.youtube_url,
    youtubeVideoId: row.youtube_video_id,
    embedUrl: row.embed_url,
    thumbnailUrl: row.thumbnail_url || '',
    videoType: row.video_type || 'standard',
    category: row.category ? mapCategory(row.category) : null,
    tags: row.tags || [],
    duration: row.duration || '',
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at,
    source: row.source || 'manual',
    createdAt: row.created_at,
  };
}

export function mapCourse(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.short_description || '',
    description: row.description || '',
    thumbnailUrl: row.thumbnail_url || '',
    thumbnailPath: row.thumbnail_path || '',
    category: row.category ? mapCategory(row.category) : null,
    instructor: row.instructor || 'Shalini Shekhawat',
    level: row.level || 'Beginner',
    duration: row.duration || '',
    learningObjectives: row.learning_objectives || [],
    lessonCount: row.lesson_count ?? 0,
    accessType: row.access_type || 'free',
    price: Number(row.price || 0),
    currency: row.currency || 'INR',
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at,
    createdAt: row.created_at,
  };
}

export function mapLessonResource(row) {
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    fileUrl: row.file_url,
    storagePath: row.storage_path || '',
    fileType: row.file_type || 'application/pdf',
    fileSizeBytes: Number(row.file_size_bytes || 0),
  };
}

export function mapLesson(row) {
  if (!row) return null;
  const resources = Array.isArray(row.resources)
    ? row.resources.map(mapLessonResource)
    : [];

  return {
    _id: String(row.id),
    id: row.id,
    course: row.course
      ? { _id: String(row.course.id), id: row.course.id, title: row.course.title, slug: row.course.slug }
      : String(row.course_id),
    courseId: String(row.course_id),
    title: row.title,
    slug: row.slug,
    summary: row.summary || '',
    content: row.content || '',
    order: row.sort_order ?? 1,
    youtubeUrl: row.youtube_url || '',
    youtubeVideoId: row.youtube_video_id || '',
    embedUrl: row.embed_url || '',
    videoRef: row.video_id ? String(row.video_id) : '',
    duration: row.duration || '',
    isPreview: Boolean(row.is_preview),
    isPublished: Boolean(row.is_published),
    resources,
    createdAt: row.created_at,
  };
}

export function mapNote(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || '',
    category: row.category ? mapCategory(row.category) : null,
    fileUrl: row.file_url,
    filePath: row.file_path || '',
    fileName: row.file_name,
    fileSizeBytes: Number(row.file_size_bytes || 0),
    mimeType: row.mime_type || 'application/pdf',
    thumbnailUrl: row.thumbnail_url || '',
    thumbnailPath: row.thumbnail_path || '',
    downloadCount: Number(row.download_count || 0),
    isFeatured: Boolean(row.is_featured),
    isPublished: Boolean(row.is_published),
    publishedAt: row.published_at,
    createdAt: row.created_at,
  };
}

export function mapEnquiry(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    subject: row.subject,
    message: row.message,
    status: row.status,
    adminNotes: row.admin_notes || '',
    createdAt: row.created_at,
  };
}

export function mapSettings(row, privateContact = null) {
  if (!row) return null;
  const contact = privateContact
    ? {
        showPublicContactInfo: Boolean(privateContact.show_public_contact_info),
        publicEmail: privateContact.public_email || '',
        publicPhone: privateContact.public_phone || '',
        location: privateContact.location || '',
      }
    : row.public_contact || {
        showPublicContactInfo: false,
        publicEmail: '',
        publicPhone: '',
        location: '',
      };

  return {
    brandName: row.brand_name || 'Earn With Shalini',
    hero: row.hero || {},
    about: row.about || {},
    socialLinks: row.social_links || {},
    contact,
    compliance: row.compliance || {},
    seo: row.seo || {},
  };
}
