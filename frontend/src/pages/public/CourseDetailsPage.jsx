import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Play,
  User,
} from 'lucide-react';
import { useCourseDetails } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import YouTubeEmbed from '@/components/media/YouTubeEmbed';
import VideoCard from '@/components/cards/VideoCard';
import VideoPlayerModal from '@/components/media/VideoPlayerModal';
import { formatFileSize, getSafeExternalUrl } from '@/utils/formatters';

export default function CourseDetailsPage() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useCourseDetails(slug);
  const curriculumRef = useRef(null);

  const course = data?.course || null;
  const lessons = data?.lessons || [];
  const relatedVideos = data?.relatedVideos || [];

  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [modalVideo, setModalVideo] = useState(null);

  useEffect(() => {
    setSelectedLessonId(null);
  }, [slug]);

  useEffect(() => {
    if (lessons.length > 0 && !selectedLessonId) {
      setSelectedLessonId(lessons[0]._id);
    }
  }, [lessons, selectedLessonId]);

  usePageMeta({
    title: course?.title || 'Course Details',
    description: course?.shortDescription || course?.description,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded-full bg-cream-200" />
        <div className="mt-6 h-64 animate-pulse rounded-3xl bg-white p-6 shadow-card" />
      </div>
    );
  }

  if (isError || !course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={GraduationCap}
          title="Course not available"
          description="This course could not be found or has not been published yet."
          action={
            <Button to="/courses" variant="forest">
              <ArrowLeft className="h-4 w-4" />
              Back to Courses
            </Button>
          }
        />
      </div>
    );
  }

  const activeLesson =
    lessons.find((item) => item._id === selectedLessonId) || lessons[0] || null;

  const handleStartLearning = () => {
    if (lessons.length > 0) {
      setSelectedLessonId(lessons[0]._id);
    }
    curriculumRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section className="border-b border-cream-200 bg-cream-100/70 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Courses
          </Link>

          <div className="mt-5 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                {course.category?.name && <Badge tone="forest">{course.category.name}</Badge>}
                <Badge tone="gold">{course.level || 'All Levels'}</Badge>
                {course.accessType === 'free' && <Badge tone="sage">Free Access</Badge>}
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold text-charcoal-900 sm:text-4xl">
                {course.title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-charcoal-500">
                {course.description || course.shortDescription}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-medium text-charcoal-700">
                <span className="inline-flex items-center gap-2">
                  <User className="h-4 w-4 text-forest-700" />
                  {course.instructor || 'Shalini Shekhawat'}
                </span>
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-forest-700" />
                  {lessons.length} {lessons.length === 1 ? 'Lesson' : 'Lessons'}
                </span>
                {course.duration && (
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-forest-700" />
                    {course.duration}
                  </span>
                )}
              </div>

              <div className="mt-7">
                <Button onClick={handleStartLearning} variant="gold" size="lg">
                  <Play className="h-4 w-4" />
                  <span>Start Learning</span>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white p-2.5 shadow-card">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-forest-800">
                  {course.thumbnailUrl ? (
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gold-400">
                      <GraduationCap className="h-14 w-14" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Objectives */}
      {course.learningObjectives?.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-display text-xl font-bold text-charcoal-900">
              What You&apos;ll Learn
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {course.learningObjectives.map((objective, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Interactive Curriculum & Lesson Player */}
      <section ref={curriculumRef} className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-charcoal-900">
            Course Curriculum
          </h2>

          {lessons.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={BookOpen}
                title="Lessons are being added"
                description="Lessons and attached learning materials for this course will appear here once published."
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Lesson Player & Notes */}
              <div className="lg:col-span-8">
                {activeLesson && (
                  <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-card sm:p-7">
                    {(activeLesson.youtubeVideoId || activeLesson.youtubeUrl) && (
                      <YouTubeEmbed
                        youtubeVideoId={activeLesson.youtubeVideoId}
                        youtubeUrl={activeLesson.youtubeUrl}
                        title={activeLesson.title}
                      />
                    )}

                    <div className="mt-6">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                        Lesson {activeLesson.order}
                        {activeLesson.duration ? ` • ${activeLesson.duration}` : ''}
                      </span>
                      <h3 className="mt-1.5 font-display text-2xl font-bold text-charcoal-900">
                        {activeLesson.title}
                      </h3>

                      {activeLesson.summary && (
                        <p className="mt-3 text-sm leading-relaxed text-charcoal-500 sm:text-base">
                          {activeLesson.summary}
                        </p>
                      )}

                      {activeLesson.content && (
                        <div className="mt-5 whitespace-pre-line rounded-2xl bg-cream-50 p-5 text-sm leading-relaxed text-charcoal-700">
                          {activeLesson.content}
                        </div>
                      )}

                      {activeLesson.resources?.length > 0 && (
                        <div className="mt-6 border-t border-cream-200 pt-5">
                          <h4 className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-900">
                            Attached Learning Materials
                          </h4>
                          <div className="mt-3 space-y-2.5">
                            {activeLesson.resources.map((res, idx) => {
                              const safeUrl = getSafeExternalUrl(res.fileUrl);
                              return (
                                <a
                                  key={res._id || idx}
                                  href={safeUrl || '#'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50/70 px-4 py-3 text-sm transition hover:border-forest-700 hover:bg-forest-50/50"
                                >
                                  <span className="flex items-center gap-2.5 font-medium text-charcoal-900">
                                    <FileText className="h-4 w-4 text-forest-800" />
                                    {res.title || 'Lesson Resource'}
                                    {res.fileSizeBytes > 0 && (
                                      <span className="text-xs text-charcoal-500">
                                        ({formatFileSize(res.fileSizeBytes)})
                                      </span>
                                    )}
                                  </span>
                                  <Download className="h-4 w-4 shrink-0 text-forest-800" />
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Ordered Lessons List */}
              <div className="lg:col-span-4">
                <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-card">
                  <h3 className="font-display text-base font-bold text-charcoal-900">
                    Lessons ({lessons.length})
                  </h3>
                  <div className="mt-4 space-y-2">
                    {lessons.map((lesson) => {
                      const isSelected = activeLesson?._id === lesson._id;
                      return (
                        <button
                          key={lesson._id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson._id)}
                          className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                            isSelected
                              ? 'border-forest-700 bg-forest-50 text-forest-900'
                              : 'border-cream-200 bg-white text-charcoal-700 hover:border-sage-400'
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              isSelected
                                ? 'bg-forest-800 text-white'
                                : 'bg-cream-100 text-charcoal-700'
                            }`}
                          >
                            {lesson.order}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold leading-snug">
                              {lesson.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-xs text-charcoal-500">
                              {lesson.duration && <span>{lesson.duration}</span>}
                              {lesson.resources?.length > 0 && (
                                <span>• {lesson.resources.length} file(s)</span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {relatedVideos.length > 0 && (
        <section className="border-t border-cream-200 bg-white/70 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Related Videos
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedVideos.map((video) => (
                <VideoCard key={video._id} video={video} onPlay={setModalVideo} />
              ))}
            </div>
          </div>
        </section>
      )}

      <VideoPlayerModal video={modalVideo} onClose={() => setModalVideo(null)} />
    </>
  );
}
