import { useState } from 'react';
import useAI from '../../hooks/useAI';
import Button from '../ui/Button';

export function AIPostAssistant({ onUseContent }) {
  const { generatePostContent } = useAI();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    setResult('');
    const { description, error: err } = await generatePostContent(prompt.trim());
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    setResult(description);
  }

  return (
    <div className="rounded-xl border border-brand-100 bg-brand-50 dark:bg-white/5 dark:border-white/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-brand-600"
      >
        <span>✨ AI Writing Assistant</span>
        <span>{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="space-y-3 px-4 pb-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. I just completed a React project"
            rows={2}
            className="w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 dark:bg-surface-dark dark:border-white/10 dark:text-ink-dark"
          />
          <Button size="sm" isLoading={loading} onClick={handleGenerate}>
            Generate post content
          </Button>

          {error && <p className="text-xs text-coral">{error}</p>}

          {result && (
            <div className="rounded-xl border border-ink/10 bg-white p-3 dark:bg-surface-dark dark:border-white/10">
              <p className="text-sm text-ink/80 dark:text-ink-dark/80">{result}</p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-2"
                onClick={() => onUseContent(result)}
              >
                Use this content
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AIPostAssistant;
