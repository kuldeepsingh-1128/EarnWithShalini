import { useState } from 'react';
import { Youtube } from 'lucide-react';
import { useCategories, usePublicSettings, useVideos } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DEFAULT_SITE_SETTINGS, YOUTUBE_CHANNEL_URL } from '@/utils/siteDefaults';
import { getSafeExternalUrl } from '@/utils/formatters';
import PageBanner from '@/components/ui/PageBanner';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { CardSkeletonGrid } from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import VideoCard from '@/components/cards/VideoCard';
import VideoPlayerModal from '@/components/media/VideoPlayerModal';

const TYPE_FILTERS = [
  { value: 'all', label: 'All Formats' },
  { value: 'standard', label: 'Full Videos' },
  { value: 'short', label: 'Shorts' },
];

export default function VideosPage() {
  usePageMeta({
    title: 'Educational Videos',
    description:
      'Watch educational YouTube videos and Shorts curated by Shalini Shekhawat on Earn With Shalini.',
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [videoType, setVideoType] = useState('all');
  const [page, setPage] = useState(1);
  const [activeVideo, setActiveVideo] = useState(null);

  const { data: settingsData } = usePublicSettings();
  const youtubeUrl =
    getSafeExternalUrl(settingsData?.socialLinks?.youtube) || YOUTUBE_CHANNEL_URL;

  const { data: categoriesData } = useCategories('video');
  const categories = categoriesData || [];

  const { data: featuredData } = useVideos({ featured: true, limit: 3 });
  const featuredVideos = featuredData?.items || [];

  const { data, isLoading, isError, refetch } = useVideos({
    q: search.trim() || undefined,
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    videoType: videoType !== 'all' ? videoType : undefined,
    page,
    limit: 9,
  });

  const videos = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setPage(1);
  };

  const handleTypeChange = (type) => {
    setVideoType(type);
    setPage(1);
  };

  return (
    <>
      <PageBanner
        eyebrow="YouTube Video Library"
        title="Educational Videos & Shorts"
        description="Explore video lessons, walkthroughs, and concise Shorts embedded cleanly from @EarnWithShalini."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Featured Strip (shown when unfiltered and featured videos exist) */}
          {!search && selectedCategory === 'all' && videoType === 'all' && featuredVideos.length > 0 && (
            <div className="mb-14">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                    Highlighted Lessons
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-charcoal-900">
                    Featured Videos
                  </h2>
                </div>
                <Button href={youtubeUrl} external variant="outline" size="sm">
                  <Youtube className="h-4 w-4 text-red-600" />
                  <span>@EarnWithShalini</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredVideos.map((video) => (
                  <VideoCard key={video._id} video={video} onPlay={setActiveVideo} />
                ))}
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="mb-8 space-y-4 rounded-3xl border border-cream-200 bg-white p-5 shadow-card">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search videos by title or topic..."
                className="w-full md:max-w-sm"
                label="Search videos"
              />

              <div className="flex flex-wrap gap-2">
                {TYPE_FILTERS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleTypeChange(item.value)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      videoType === item.value
                        ? 'bg-gold-500 text-white'
                        : 'border border-cream-200 bg-cream-50 text-charcoal-700 hover:border-forest-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-cream-100 pt-4">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Category:
                </span>
                <button
                  type="button"
                  onClick={() => handleCategoryChange('all')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === 'all'
                      ? 'bg-forest-800 text-white'
                      : 'border border-cream-200 bg-white text-charcoal-700 hover:border-forest-700'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => handleCategoryChange(cat._id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === cat._id
                        ? 'bg-forest-800 text-white'
                        : 'border border-cream-200 bg-white text-charcoal-700 hover:border-forest-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Videos Grid */}
          {isLoading ? (
            <CardSkeletonGrid count={6} />
          ) : isError ? (
            <ErrorState
              title="Unable to load videos"
              message="We couldn't reach the server to fetch the video library."
              onRetry={() => refetch()}
            />
          ) : videos.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video) => (
                  <VideoCard key={video._id} video={video} onPlay={setActiveVideo} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          ) : (
            <EmptyState
              icon={Youtube}
              title={search ? 'No matching videos found' : 'No videos published yet'}
              description={
                search
                  ? 'Try clearing your search or switching category/format filters.'
                  : 'Videos added and published through the admin dashboard will appear here with official YouTube playback.'
              }
              action={
                <Button href={youtubeUrl} external variant="forest" size="md">
                  <Youtube className="h-4 w-4" />
                  <span>Open @EarnWithShalini on YouTube</span>
                </Button>
              }
            />
          )}
        </div>
      </section>

      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
