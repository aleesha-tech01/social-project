export function AISuggestionChips({ suggestions, onPick }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 pl-9">
      {suggestions.map((s, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(s)}
          className="cursor-pointer rounded-full border border-brand-100 bg-white px-3 py-1 text-sm text-brand-600 hover:bg-brand-50 dark:bg-surface-dark dark:border-white/10"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

export default AISuggestionChips;
