import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useCategories, useNotes } from '@/hooks/usePublicQueries';
import { usePageMeta } from '@/hooks/usePageMeta';
import PageBanner from '@/components/ui/PageBanner';
import SearchInput from '@/components/ui/SearchInput';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { CardSkeletonGrid } from '@/components/ui/Skeleton';
import NoteCard from '@/components/cards/NoteCard';

export default function NotesPage() {
  usePageMeta({
    title: 'Notes & Learning Resources',
    description:
      'Search and download organized PDF notes and learning resources from Earn With Shalini.',
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [page, setPage] = useState(1);

  const { data: categoriesData } = useCategories('note');
  const categories = categoriesData || [];

  const { data: featuredData } = useNotes({ featured: true, limit: 3 });
  const featuredNotes = featuredData?.items || [];

  const { data, isLoading, isError, refetch } = useNotes({
    q: search.trim() || undefined,
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    page,
    limit: 9,
  });

  const notes = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1 };

  return (
    <>
      <PageBanner
        eyebrow="Study Guides & PDFs"
        title="Notes & Learning Resources"
        description="Browse organized PDF notes, topic summaries, and downloadable learning guides."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {!search && selectedCategory === 'all' && featuredNotes.length > 0 && (
            <div className="mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                Recommended Guides
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-charcoal-900">
                Featured Resources
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredNotes.map((note) => (
                  <NoteCard key={note._id} note={note} />
                ))}
              </div>
            </div>
          )}

          <div className="mb-8 space-y-4 rounded-3xl border border-cream-200 bg-white p-5 shadow-card">
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search notes by title or topic..."
              className="w-full md:max-w-md"
              label="Search notes"
            />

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
              title="Unable to load study notes"
              message="We couldn't reach the server to fetch downloadable notes."
              onRetry={() => refetch()}
            />
          ) : notes.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {notes.map((note) => (
                  <NoteCard key={note._id} note={note} />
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
              icon={FileText}
              title={search ? 'No matching notes found' : 'No study notes published yet'}
              description={
                search
                  ? 'Try adjusting your search keywords or category filters.'
                  : 'PDF notes uploaded and published from the admin dashboard will appear here for download.'
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
