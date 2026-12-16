import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderKanban,
  GraduationCap,
  PlaySquare,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { useHomeData, usePublicSettings } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DEFAULT_SITE_SETTINGS, YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';
import { getSafeExternalUrl } from '@/utils/formatters';
import Button from '@/components/ui/Button';
import PortraitFrame from '@/components/ui/PortraitFrame';
import SectionHeader from '@/components/ui/SectionHeader';
import EmptyState from '@/components/ui/EmptyState';
import { CardSkeletonGrid } from '@/components/ui/Skeleton';
import CourseCard from '@/components/cards/CourseCard';
import VideoCard from '@/components/cards/VideoCard';
import NoteCard from '@/components/cards/NoteCard';
import VideoPlayerModal from '@/components/media/VideoPlayerModal';

export default function HomePage() {
  usePageMeta({
    title: 'Learn, Grow & Build Your Knowledge',
    description:
      'Welcome to Earn With Shalini. Explore educational YouTube videos, structured courses, and downloadable study notes by Shalini Shekhawat.',
  });

  const { data: settingsData } = usePublicSettings();
  const { data: homeData, isLoading: homeLoading } = useHomeData();

  const [selectedCourseCategory, setSelectedCourseCategory] = useState('all');
  const [activeVideo, setActiveVideo] = useState(null);

  const settings = homeData?.settings || settingsData || DEFAULT_SITE_SETTINGS;
  const hero = { ...DEFAULT_SITE_SETTINGS.hero, ...(settings.hero || {}) };
  const about = { ...DEFAULT_SITE_SETTINGS.about, ...(settings.about || {}) };
  const youtubeUrl =
    getSafeExternalUrl(settings.socialLinks?.youtube) || YOUTUBE_CHANNEL_URL;

  const featuredCourses = homeData?.featuredCourses || [];
  const featuredVideos = homeData?.featuredVideos || [];
  const latestNotes = homeData?.latestNotes || [];
  const categories = homeData?.categories || [];
  const counts = homeData?.counts || {
    videos: 0,
    courses: 0,
    notes: 0,
    categories: 0,
  };

  const courseFilterCategories = useMemo(() => {
    return categories.filter((cat) => cat.scope === 'all' || cat.scope === 'course');
  }, [categories]);

  const visibleCourses = useMemo(() => {
    if (selectedCourseCategory === 'all') return featuredCourses;
    return featuredCourses.filter(
      (course) =>
        course.category?._id === selectedCourseCategory ||
        course.category?.slug === selectedCourseCategory
    );
  }, [featuredCourses, selectedCourseCategory]);

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-cream-50 pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-cream-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-bl-[6rem] bg-sage-50/80"
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-forest-800 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              {hero.eyebrow}
            </span>

            <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.12] text-charcoal-900 sm:text-5xl lg:text-[3.25rem]">
              {hero.headline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal-500 sm:text-lg">
              {hero.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button to="/courses" variant="gold" size="lg">
                <span>{hero.primaryCtaText || 'Explore Courses'}</span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Button>

              <Button to="/videos" variant="forest" size="lg">
                <PlaySquare className="h-4 w-4" />
                <span>{hero.secondaryCtaText || 'Watch Videos'}</span>
              </Button>

              <Button href={youtubeUrl} external variant="outline" size="lg">
                <Youtube className="h-4 w-4 text-red-600" />
                <span>Subscribe on YouTube</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PortraitFrame
              imageUrl={hero.portraitUrl}
              alt="Shalini Shekhawat — Earn With Shalini"
              badgeText="@EarnWithShalini"
            />
          </div>
        </div>
      </section>

      {/* 3-Column Feature Highlight Strip (matching reference rhythm) */}
      <section className="relative z-10 mx-auto -mt-4 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-cream-200 bg-white p-5 shadow-card md:grid-cols-3 md:gap-6 md:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-800">
              <PlaySquare className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-charcoal-900">
                Educational Videos
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-charcoal-500">
                Curated tutorials and Shorts from Shalini&apos;s YouTube library, organized by topic.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 border-t border-cream-100 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-charcoal-900">
                Structured Courses
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-charcoal-500">
                Step-by-step lessons with clear learning objectives and attached materials.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 border-t border-cream-100 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage-50 text-sage-600">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-charcoal-900">
                Downloadable Notes
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-charcoal-500">
                Organized PDF guides and study notes you can save and revise anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <PortraitFrame
              imageUrl={about.portraitUrl || hero.portraitUrl}
              alt="About Shalini Shekhawat"
              aspect="aspect-[4/3.6]"
              showYoutubePill={false}
            />
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
              About Shalini
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-charcoal-900 sm:text-3xl lg:text-4xl">
              {about.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-500">
              {about.shortBio}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-500">
              {about.mission}
            </p>

            {about.pullQuote && (
              <blockquote className="mt-5 rounded-2xl border-l-4 border-gold-500 bg-cream-100/70 px-5 py-3.5 text-sm font-medium italic text-charcoal-700">
                &ldquo;{about.pullQuote}&rdquo;
              </blockquote>
            )}

            <div className="mt-7">
              <Button to="/about" variant="sage" size="lg">
                <span>Read More</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section (with category tabs matching reference) */}
      <section className="border-y border-cream-200/80 bg-white/70 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Courses"
            title="Featured Courses"
            description="Follow structured lessons and topic-based learning modules designed for steady skill building."
            rightSlot={
              courseFilterCategories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCourseCategory('all')}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      selectedCourseCategory === 'all'
                        ? 'bg-forest-800 text-white'
                        : 'border border-cream-200 bg-white text-charcoal-700 hover:border-forest-700'
                    }`}
                  >
                    All
                  </button>
                  {courseFilterCategories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => setSelectedCourseCategory(cat._id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        selectedCourseCategory === cat._id
                          ? 'bg-forest-800 text-white'
                          : 'border border-cream-200 bg-white text-charcoal-700 hover:border-forest-700'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )
            }
          />

          <div className="mt-10">
            {homeLoading ? (
              <CardSkeletonGrid count={3} />
            ) : visibleCourses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visibleCourses.map((course) => (
                  <CourseCard key={course._id} course={course} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={GraduationCap}
                title="Courses are being prepared"
                description="Published courses added through the admin dashboard will appear here automatically."
                action={
                  <Button to="/courses" variant="outline" size="sm">
                    Go to Courses Page
                  </Button>
                }
              />
            )}
          </div>

          <div className="mt-10 text-center">
            <Button to="/courses" variant="gold" size="lg">
              <span>View All Courses</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Deep Forest Green Platform Overview Strip (live DB counts only) */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-forest-800 px-6 py-9 text-white shadow-card sm:px-10">
          <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
            <div className="flex flex-col items-center">
              <PlaySquare className="h-6 w-6 text-gold-400" />
              <span className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                {counts.videos ?? 0}
              </span>
              <span className="mt-1 text-xs font-medium uppercase tracking-wider text-forest-200">
                Educational Videos
              </span>
            </div>

            <div className="flex flex-col items-center">
              <GraduationCap className="h-6 w-6 text-gold-400" />
              <span className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                {counts.courses ?? 0}
              </span>
              <span className="mt-1 text-xs font-medium uppercase tracking-wider text-forest-200">
                Published Courses
              </span>
            </div>

            <div className="flex flex-col items-center">
              <FileText className="h-6 w-6 text-gold-400" />
              <span className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                {counts.notes ?? 0}
              </span>
              <span className="mt-1 text-xs font-medium uppercase tracking-wider text-forest-200">
                Study Notes &amp; PDFs
              </span>
            </div>

            <div className="flex flex-col items-center">
              <FolderKanban className="h-6 w-6 text-gold-400" />
              <span className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                {counts.categories ?? 0}
              </span>
              <span className="mt-1 text-xs font-medium uppercase tracking-wider text-forest-200">
                Topic Categories
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured YouTube Videos */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="YouTube Library"
            title="Featured Educational Videos"
            description="Watch official embedded lessons from @EarnWithShalini or open them directly on YouTube."
            rightSlot={
              <Button to="/videos" variant="outline" size="md">
                <span>All Videos</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />

          <div className="mt-10">
            {homeLoading ? (
              <CardSkeletonGrid count={3} />
            ) : featuredVideos.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredVideos.map((video) => (
                  <VideoCard key={video._id} video={video} onPlay={setActiveVideo} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Youtube}
                title="Featured videos coming soon"
                description="Add YouTube videos in the admin dashboard to showcase them right here."
                action={
                  <Button href={youtubeUrl} external variant="forest" size="sm">
                    Visit @EarnWithShalini on YouTube
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </section>

      {/* Latest Notes & Resources */}
      <section className="border-t border-cream-200/80 bg-white/70 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Learning Materials"
            title="Latest Notes &amp; Study Guides"
            description="Download organized PDF materials created to complement video lessons and courses."
            rightSlot={
              <Button to="/notes" variant="outline" size="md">
                <span>Browse All Notes</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />

          <div className="mt-10">
            {homeLoading ? (
              <CardSkeletonGrid count={3} />
            ) : latestNotes.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {latestNotes.map((note) => (
                  <NoteCard key={note._id} note={note} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title="Study notes will appear here"
                description="PDF notes uploaded and published from the admin dashboard will be available for instant download."
                action={
                  <Button to="/notes" variant="outline" size="sm">
                    Open Notes Library
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </section>

      {/* Bottom Split CTA Banner */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-cream-200 bg-white p-7 shadow-card sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                Keep Learning
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-charcoal-900 sm:text-3xl">
                Explore Courses &amp; Stay Connected on YouTube
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-500 sm:text-base">
                Browse structured modules, download organized study notes, and subscribe to
                Shalini&apos;s YouTube channel for regular educational uploads.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-cream-50 p-4">
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-forest-800" />
                  <div>
                    <p className="text-sm font-bold text-charcoal-900">Guided Curriculum</p>
                    <p className="text-xs text-charcoal-500">
                      Topic-by-topic lessons with PDF attachments
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-cream-50 p-4">
                  <Youtube className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  <div>
                    <p className="text-sm font-bold text-charcoal-900">@EarnWithShalini</p>
                    <p className="text-xs text-charcoal-500">
                      Educational videos &amp; Shorts on YouTube
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button to="/courses" variant="gold" size="lg">
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button href={youtubeUrl} external variant="forest" size="lg">
                  <Youtube className="h-4 w-4" />
                  <span>Subscribe Now</span>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-forest-800 p-8 text-cream-50">
                <span className="inline-block rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-400">
                  Independent Learning Platform
                </span>
                <p className="mt-4 font-display text-2xl font-bold leading-snug text-white">
                  Learn at your own pace with clarity and structured resources.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-forest-200">
                  Have a topic suggestion or learning enquiry? Send a message directly to Shalini
                  through the contact page.
                </p>
                <Button to="/contact" variant="outline-light" size="md" className="mt-6">
                  <span>Contact Shalini</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
