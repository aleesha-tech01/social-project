import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-6xl font-semibold text-brand-600">404</p>
      <h1 className="mt-2 font-display text-xl font-semibold text-ink dark:text-ink-dark">
        This loop doesn't exist
      </h1>
      <p className="mt-1 text-sm text-ink/50 dark:text-ink-dark/50">
        The page you're looking for isn't here.
      </p>
      <Link to="/" className="mt-6">
        <Button>Back to feed</Button>
      </Link>
    </div>
  );
}

export default NotFoundPage;
