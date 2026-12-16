import { ArrowLeft, Compass } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import Button from '@/components/ui/Button';

export default function NotFoundPage() {
  usePageMeta({ title: 'Page Not Found' });

  return (
    <section className="py-24">
      <div className="mx-auto max-w-lg px-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest-800">
          <Compass className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold text-charcoal-900">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-charcoal-500">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button to="/" variant="forest">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Button>
          <Button to="/courses" variant="outline">
            Explore Courses
          </Button>
        </div>
      </div>
    </section>
  );
}
