import { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { useCategories, useCourses } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import PageBanner from '@/components/ui/PageBanner';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { CardSkeletonGrid } from '@/components/ui/Skeleton';
import CourseCard from '@/components/cards/CourseCard';

const LEVEL_OPTIONS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

export default function CoursesPage() {
  usePageMeta({
    title: 'Courses',
    description:
      'Explore structured educational courses with ordered video lessons and downloadable notes on Earn With Shalini.',
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('All Levels');
  const [page, setPage] = useState(1);

  const { data: categoriesData } = useCategories('course');
  const categories = categoriesData || [];

  const { data, isLoading, isError, refetch } = useCourses({
    q: search.trim() || undefined,
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    level: selectedLevel !== 'All Levels' ? selectedLevel : undefined,
    page,
    limit: 9,
  });

  const courses = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  return (
    <>
      <PageBanner
        eyebrow="Structured Curriculum"
        title="Educational Courses"
        description="Step-by-step courses organized into lessons, video explanations, and downloadable PDF materials."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-4 rounded-3xl border border-cream-200 bg-white p-5 shadow-card">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
                placeholder="Search courses by title or topic..."
                className="w-full md:max-w-sm"
                label="Search courses"
              />

              <div className="flex items-center gap-2">
                <label
                  htmlFor="course-level-filter"
                  className="text-xs font-semibold uppercase tracking-wider text-charcoal-500"
                >
                  Level:
                </label>
                <select
                  id="course-level-filter"
                  value={selectedLevel}
                  onChange={(e) => {
                    setSelectedLevel(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-full border border-cream-200 bg-cream-50 px-4 py-2 text-xs font-semibold text-charcoal-900 focus:border-forest-700 focus:outline-none"
                >
                  {LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-cream-100 pt-4">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                  Category:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setPage(1);
                  }}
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
                    onClick={() => {
                      setSelectedCategory(cat._id);
                      setPage(1);
                    }}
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

          {isLoading ? (
            <CardSkeletonGrid count={6} />
          ) : isError ? (
            <ErrorState
              title="Unable to load courses"
              message="We couldn't reach the server to fetch published courses."
              onRetry={() => refetch()}
            />
          ) : courses.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <CourseCard key={course._id} course={course} />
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
              icon={GraduationCap}
              title={search ? 'No matching courses found' : 'No published courses yet'}
              description={
                search
                  ? 'Try adjusting your search keywords or filters.'
                  : 'Courses created and published in the admin dashboard will appear here automatically.'
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
