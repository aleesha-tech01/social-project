import { useState } from 'react';
import useAI from '../../hooks/useAI';
import Button from '../ui/Button';

export function AIProfileOptimize({ name, bio, location, onUseSuggestion }) {
  const { optimizeBio } = useAI();
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState('');

  async function handleClick() {
    setLoading(true);
    setError('');
    setSuggestion('');
    const { bio: improved, error: err } = await optimizeBio({ name, bio, location });
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    setSuggestion(improved);
  }

  return (
    <div>
      <Button type="button" variant="secondary" size="sm" isLoading={loading} onClick={handleClick}>
        ✨ Optimise with AI
      </Button>

      {error && <p className="mt-1 text-xs text-coral">{error}</p>}

      {suggestion && (
        <div className="mt-2 rounded-xl border border-ink/10 bg-paper p-3 dark:bg-white/5 dark:border-white/10">
          <p className="text-xs font-medium text-ink/50 dark:text-ink-dark/50">Suggested bio</p>
          <p className="mt-1 text-sm text-ink/80 dark:text-ink-dark/80">{suggestion}</p>
          <Button size="sm" className="mt-2" onClick={() => onUseSuggestion(suggestion)}>
            Use suggestion
          </Button>
        </div>
      )}
    </div>
  );
}

export default AIProfileOptimize;
