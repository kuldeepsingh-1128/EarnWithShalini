import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import Badge from '@/components/ui/Badge';

export default function CourseCard({ course }) {
  const categoryName = course.category?.name || 'Learning';
  const lessonCount = course.lessonCount ?? 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <Link to={`/courses/${course.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-forest-50">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-forest-800 to-forest-700 p-6 text-white">
            <BookOpen className="h-10 w-10 text-gold-400" />
            <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-forest-100">
              {categoryName}
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge tone="forest" className="bg-white/95 backdrop-blur-sm">
            {categoryName}
          </Badge>
          {course.accessType === 'free' && (
            <Badge tone="gold" className="bg-white/95 backdrop-blur-sm">
              Free
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-medium text-charcoal-500">
          <span>{course.level || 'All Levels'}</span>
          {course.duration && (
            <>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-forest-700" />
                {course.duration}
              </span>
            </>
          )}
        </div>

        <Link to={`/courses/${course.slug}`} className="mt-2 block">
          <h3 className="line-clamp-2 font-display text-lg font-bold text-charcoal-900 transition-colors group-hover:text-forest-800">
            {course.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-charcoal-500">
          {course.shortDescription || course.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-cream-100 pt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-700">
            <BookOpen className="h-4 w-4 text-forest-700" />
            <span>
              {lessonCount} {lessonCount === 1 ? 'Lesson' : 'Lessons'}
            </span>
          </div>

          <Link
            to={`/courses/${course.slug}`}
            aria-label={`View course: ${course.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sage-50 text-forest-800 transition-all duration-200 group-hover:bg-forest-800 group-hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
