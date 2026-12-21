import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section className="py-24 px-4 text-center bg-slate-50">
      <div className="max-w-lg mx-auto">
        <span className="font-display text-7xl font-extrabold text-saffron-500">404</span>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-900">Page Not Found</h1>
        <p className="mt-3 text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </section>
  );
}
