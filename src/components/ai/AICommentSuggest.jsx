import { useState } from 'react';
import useAI from '../../hooks/useAI';

export function AICommentSuggest({ postDescription, onSuggestion }) {
  const { suggestComment } = useAI();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    const { comment, error } = await suggestComment(postDescription);
    setLoading(false);
    if (!error && comment) onSuggestion(comment);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="mt-2 flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline disabled:opacity-50"
    >
      {loading ? 'Thinking…' : '✨ Suggest comment'}
    </button>
  );
}

export default AICommentSuggest;
